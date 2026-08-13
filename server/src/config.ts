import dotenv from 'dotenv'

dotenv.config()

const port = Number(process.env.PORT) || 3001
const aiApiKey = process.env.AI_API_KEY ?? ''
const aiBaseUrl =
  process.env.AI_BASE_URL ?? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
const aiModel = process.env.AI_MODEL ?? 'qwen3.7-max'
const aiRequestTimeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS) || 30000

const isAiConfigured = aiApiKey.length > 0

if (!isAiConfigured) {
  console.warn(
    '[config] 警告：未配置 AI_API_KEY。菜谱生成接口将不可用，仅健康检查可正常使用。请在 server/.env 中设置 AI_API_KEY。'
  )
}

export const config = {
  port,
  aiApiKey,
  aiBaseUrl,
  aiModel,
  aiRequestTimeoutMs,
  isAiConfigured
}

export type AppConfig = typeof config
