import OpenAI from 'openai'
import { config } from '../config.js'

/**
 * AI 聊天消息（system / user / assistant）
 */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

/**
 * chat() 调用选项
 */
export interface ChatOptions {
  /** 是否强制 JSON 输出（response_format: json_object） */
  jsonMode?: boolean
  /** 采样温度，默认 0.8 */
  temperature?: number
}

/** AI 调用错误，附带可读中文 message 供路由层直接返回 */
export class AiClientError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AiClientError'
  }
}

// 单例客户端：仅在已配置 API Key 时创建
let client: OpenAI | null = null
function getClient(): OpenAI {
  if (client) return client
  client = new OpenAI({
    apiKey: config.aiApiKey,
    baseURL: config.aiBaseUrl
  })
  return client
}

/**
 * 调用 OpenAI 兼容的 chat completion 接口，返回第一条消息的文本内容。
 *
 * - 当 `options.jsonMode` 为 true 时，设置 `response_format: { type: 'json_object' }`
 * - 通过 AbortController 实现 `config.aiRequestTimeoutMs` 超时控制
 * - 未配置 API Key 时抛出 'AI 服务未配置'
 * - 超时、API 报错、空响应统一抛出 AiClientError
 */
export async function chat(
  messages: ChatMessage[],
  options: ChatOptions = {}
): Promise<string> {
  if (!config.isAiConfigured) {
    throw new AiClientError('AI 服务未配置')
  }

  const { jsonMode = false, temperature = 0.8 } = options
  const instance = getClient()

  const controller = new AbortController()
  const timeoutId = setTimeout(
    () => controller.abort(),
    config.aiRequestTimeoutMs
  )

  const callStart = Date.now()
  console.log(`[aiClient] 开始调用大模型 | model=${config.aiModel} | baseURL=${config.aiBaseUrl} | messages=${messages.length}条 | jsonMode=${jsonMode} | temperature=${temperature} | timeout=${config.aiRequestTimeoutMs}ms`)
  console.log(`[aiClient] system prompt 长度=${messages[0]?.content?.length ?? 0}字符 | user prompt 长度=${messages[1]?.content?.length ?? 0}字符`)

  try {
    const completion = await instance.chat.completions.create(
      {
        model: config.aiModel,
        messages: messages as OpenAI.ChatCompletionMessageParam[],
        temperature,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        // qwen3.x 系列默认开启思考模式，会导致响应极慢（>30s）；
        // 菜谱生成场景不需要深度推理，显式关闭以加速响应
        enable_thinking: false
      } as OpenAI.ChatCompletionCreateParamsNonStreaming,
      { signal: controller.signal }
    )

    const elapsed = Date.now() - callStart
    const content = completion.choices?.[0]?.message?.content
    const finishReason = completion.choices?.[0]?.finish_reason
    const promptTokens = completion.usage?.prompt_tokens
    const completionTokens = completion.usage?.completion_tokens

    console.log(`[aiClient] 调用成功 | 耗时=${elapsed}ms | finish_reason=${finishReason} | 内容长度=${content?.length ?? 0}字符 | prompt_tokens=${promptTokens ?? 'N/A'} | completion_tokens=${completionTokens ?? 'N/A'}`)

    if (!content || content.trim().length === 0) {
      console.warn(`[aiClient] AI 返回内容为空 | finish_reason=${finishReason} | 耗时=${elapsed}ms`)
      throw new AiClientError('AI 返回内容为空')
    }

    // 打印原始响应前 500 字符，便于排查解析问题
    const preview = content.length > 500 ? content.slice(0, 500) + `...(共${content.length}字符)` : content
    console.log(`[aiClient] 原始响应预览: ${preview}`)
    return content
  } catch (err) {
    const elapsed = Date.now() - callStart
    if (err instanceof AiClientError) {
      console.error(`[aiClient] 调用失败(已知错误) | 耗时=${elapsed}ms | ${err.message}`)
      throw err
    }
    // OpenAI SDK / undici fetch 中止时抛出的错误 name 可能是 'Error' 而非 'AbortError'，
    // 需同时匹配 name 和 message 内容
    const isAbort =
      (err instanceof Error && err.name === 'AbortError') ||
      (err instanceof Error && /aborted/i.test(err.message))
    if (isAbort) {
      console.error(`[aiClient] 调用超时 | 耗时=${elapsed}ms | timeout=${config.aiRequestTimeoutMs}ms`)
      throw new AiClientError('AI 请求超时，请稍后重试')
    }
    const message =
      err instanceof Error ? err.message : 'AI 调用失败，请稍后重试'
    console.error(`[aiClient] 调用失败(未知错误) | 耗时=${elapsed}ms | name=${err instanceof Error ? err.name : 'Unknown'} | ${message}`)
    throw new AiClientError(message)
  } finally {
    clearTimeout(timeoutId)
  }
}
