import crypto from 'node:crypto'
import { chat } from '../services/aiClient.js'
import { buildSystemPrompt, buildUserPrompt } from '../prompts/recipePrompt.js'
import type {
  GenerateRequest,
  RecipeCandidate,
  RecipeIngredient,
  RecipeStep,
  Nutrition
} from '../types/recipe.js'

/** AI 原始返回中单个候选菜谱的松散结构（用于解析） */
interface RawCandidate {
  name?: unknown
  emoji?: unknown
  description?: unknown
  totalTime?: unknown
  difficulty?: unknown
  funScore?: unknown
  calories?: unknown
  tags?: unknown
  ingredients?: unknown
  steps?: unknown
  nutrition?: unknown
}

/** AI 原始返回的整体结构 */
interface RawRecipeResponse {
  candidates?: unknown
}

/**
 * 生成菜谱：调用 AI、解析 JSON、归一化字段并补全默认值。
 *
 * 失败时抛出带中文信息的 Error，路由层可据此返回 500。
 */
export async function generateRecipes(
  request: GenerateRequest
): Promise<RecipeCandidate[]> {
  const serviceStart = Date.now()
  console.log(`[recipeService] 开始生成菜谱 | 食材=${request.ingredients.join('、')} (${request.ingredients.length}种) | 偏好=${JSON.stringify(request.preferences)}`)

  const messages = [
    { role: 'system' as const, content: buildSystemPrompt() },
    {
      role: 'user' as const,
      content: buildUserPrompt(request.ingredients, request.preferences)
    }
  ]

  const raw = await chat(messages, { jsonMode: true, temperature: 0.8 })
  console.log(`[recipeService] AI 返回原始内容 | 长度=${raw.length}字符`)

  const parsed = parseRecipeJson(raw)
  const rawCandidates = extractCandidates(parsed)
  console.log(`[recipeService] JSON 解析成功 | 提取到候选菜谱数=${rawCandidates.length}`)

  const candidates = rawCandidates.map(normalizeCandidate)
  console.log(`[recipeService] 字段归一化完成 | 菜谱列表: ${candidates.map(c => `${c.emoji}${c.name}`).join(', ')}`)

  const result = trimCandidates(candidates)
  const elapsed = Date.now() - serviceStart
  console.log(`[recipeService] 生成完成 | 最终返回${result.length}个候选 | 总耗时=${elapsed}ms`)
  return result
}

/**
 * 解析 AI 返回的 JSON 字符串。
 * 若直接解析失败，尝试剥离 ```json ... ``` 代码块后再解析。
 */
function parseRecipeJson(raw: string): unknown {
  const trimmed = raw.trim()
  try {
    console.log('[recipeService] JSON 解析策略: 直接 JSON.parse')
    return JSON.parse(trimmed)
  } catch {
    // 尝试剥离 markdown 代码块
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
    if (fenceMatch && fenceMatch[1]) {
      console.warn('[recipeService] JSON 解析策略: 剥离 markdown 代码块后重试（直接解析失败）')
      const inner = fenceMatch[1].trim()
      return JSON.parse(inner)
    }
    // 兜底：尝试截取首个 { 到最后一个 } 之间的内容
    const firstBrace = trimmed.indexOf('{')
    const lastBrace = trimmed.lastIndexOf('}')
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      console.warn('[recipeService] JSON 解析策略: 截取花括号内容重试（直接解析与代码块剥离均失败）')
      const slice = trimmed.slice(firstBrace, lastBrace + 1)
      return JSON.parse(slice)
    }
    console.error('[recipeService] JSON 解析失败 | 所有策略均不适用 | 原始内容前300字符: ' + trimmed.slice(0, 300))
    throw new Error('AI 返回内容无法解析为 JSON')
  }
}

/** 从解析后的对象中提取候选菜谱数组 */
function extractCandidates(parsed: unknown): RawCandidate[] {
  const obj = parsed as RawRecipeResponse
  const list = obj?.candidates
  if (!Array.isArray(list)) {
    throw new Error('AI 返回的 JSON 中缺少 candidates 数组')
  }
  return list as RawCandidate[]
}

/** 将数值限制在 [min, max] 之间 */
function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.trunc(n)))
}

/** 解析为非负数字，失败返回 fallback */
function toNumber(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n) || n < 0) return fallback
  return n
}

/** 归一化食材数组 */
function normalizeIngredients(raw: unknown): RecipeIngredient[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item): item is Record<string, unknown> => item !== null && typeof item === 'object')
    .map((item) => ({
      name: typeof item.name === 'string' ? item.name : '',
      amount: typeof item.amount === 'string' ? item.amount : ''
    }))
}

/** 归一化步骤数组，缺 index 时按序号补全 */
function normalizeSteps(raw: unknown): RecipeStep[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item): item is Record<string, unknown> => item !== null && typeof item === 'object')
    .map((item, idx) => ({
      index: typeof item.index === 'number' && Number.isFinite(item.index)
        ? Math.trunc(item.index)
        : idx + 1,
      description: typeof item.description === 'string' ? item.description : '',
      duration: toNumber(item.duration, 0)
    }))
}

/** 归一化营养信息 */
function normalizeNutrition(raw: unknown): Nutrition {
  const fallback: Nutrition = { protein: '0g', carbs: '0g', fat: '0g' }
  if (raw === null || typeof raw !== 'object') return fallback
  const obj = raw as Record<string, unknown>
  return {
    protein: typeof obj.protein === 'string' ? obj.protein : fallback.protein,
    carbs: typeof obj.carbs === 'string' ? obj.carbs : fallback.carbs,
    fat: typeof obj.fat === 'string' ? obj.fat : fallback.fat
  }
}

/** 归一化单个候选菜谱：补全 id 与所有缺省字段 */
function normalizeCandidate(raw: RawCandidate): RecipeCandidate {
  const steps = normalizeSteps(raw.steps)
  const totalTimeFromSteps = steps.reduce((sum, s) => sum + (s.duration || 0), 0)

  return {
    id: crypto.randomUUID(),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : '未命名菜谱',
    emoji: typeof raw.emoji === 'string' && raw.emoji ? raw.emoji : '🍽️',
    description: typeof raw.description === 'string' ? raw.description : '',
    totalTime: typeof raw.totalTime === 'number' && Number.isFinite(raw.totalTime)
      ? raw.totalTime
      : totalTimeFromSteps,
    difficulty: clampNumber(raw.difficulty, 1, 5, 1),
    funScore: clampNumber(raw.funScore, 1, 5, 3),
    calories: toNumber(raw.calories, 0),
    tags: Array.isArray(raw.tags)
      ? raw.tags.filter((t): t is string => typeof t === 'string')
      : [],
    ingredients: normalizeIngredients(raw.ingredients),
    steps,
    nutrition: normalizeNutrition(raw.nutrition)
  }
}

/** 保证返回 2-3 个候选；不足 1 个直接返回，超过 3 个取前 3 个 */
function trimCandidates(candidates: RecipeCandidate[]): RecipeCandidate[] {
  if (candidates.length <= 1) return candidates
  return candidates.slice(0, 3)
}
