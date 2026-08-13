import { Router, type Request, type Response } from 'express'
import { generateRecipes } from '../services/recipeService.js'
import {
  storeRecipes,
  recipeExists,
  recordFeedback
} from '../services/feedbackStore.js'
import { config } from '../config.js'
import {
  MAX_INGREDIENTS,
  INGREDIENT_NAME_PATTERN,
  PREFERENCE_WHITELIST
} from '../utils/validation.js'
import type {
  ApiError,
  GenerateRequest,
  FeedbackRequest,
  Preferences
} from '../types/recipe.js'

const router = Router()

/** 默认偏好（请求未提供 preferences 时使用） */
const DEFAULT_PREFERENCES: Preferences = {
  spice: 'none',
  health: 'balanced',
  scene: 'solo'
}

/**
 * 校验生成请求；通过返回 null，否则返回 ApiError。
 * 食材与偏好校验规则见 Task 5。
 */
function validateGenerateRequest(body: unknown): ApiError | null {
  if (typeof body !== 'object' || body === null) {
    return { error: 'INGREDIENTS_REQUIRED', message: '请至少选择一种食材' }
  }
  const obj = body as Record<string, unknown>
  const ingredients = obj.ingredients

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return { error: 'INGREDIENTS_REQUIRED', message: '请至少选择一种食材' }
  }
  if (ingredients.length > MAX_INGREDIENTS) {
    return { error: 'INGREDIENTS_TOO_MANY', message: '食材数量超出上限' }
  }
  for (const ing of ingredients) {
    if (
      typeof ing !== 'string' ||
      ing.trim() === '' ||
      !INGREDIENT_NAME_PATTERN.test(ing)
    ) {
      return { error: 'INVALID_INGREDIENT', message: '食材名称包含非法字符' }
    }
  }

  // 偏好校验：缺省补默认值，逐项核对白名单
  const prefsRaw = obj.preferences
  const preferences: Preferences =
    prefsRaw && typeof prefsRaw === 'object'
      ? { ...DEFAULT_PREFERENCES, ...(prefsRaw as Partial<Preferences>) }
      : { ...DEFAULT_PREFERENCES }

  const keys = Object.keys(PREFERENCE_WHITELIST) as (keyof typeof PREFERENCE_WHITELIST)[]
  for (const key of keys) {
    const value = preferences[key]
    if (
      typeof value !== 'string' ||
      !(PREFERENCE_WHITELIST[key] as readonly string[]).includes(value)
    ) {
      return { error: 'INVALID_PREFERENCE', message: '口味偏好值不合法' }
    }
  }

  return null
}

// POST /api/recipes/generate
router.post('/generate', async (req: Request, res: Response) => {
  const routeStart = Date.now()
  console.log(`[route] POST /api/recipes/generate | 收到请求 | 食材数=${Array.isArray(req.body?.ingredients) ? req.body.ingredients.length : 'N/A'}`)

  const validationError = validateGenerateRequest(req.body)
  if (validationError) {
    console.warn(`[route] 请求校验失败 | ${validationError.error} | ${validationError.message}`)
    res.status(400).json(validationError)
    return
  }
  console.log('[route] 请求校验通过')

  if (!config.isAiConfigured) {
    console.warn('[route] AI 未配置，返回 500 AI_NOT_CONFIGURED')
    res
      .status(500)
      .json({ error: 'AI_NOT_CONFIGURED', message: 'AI 服务未配置' })
    return
  }

  const request = req.body as GenerateRequest
  try {
    const candidates = await generateRecipes(request)
    storeRecipes(candidates)
    console.log(`[route] 生成成功 | 返回${candidates.length}个候选 | 已写入内存存储 | 总耗时=${Date.now() - routeStart}ms`)
    res.status(200).json({ candidates })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : '菜谱生成失败，请稍后重试'
    console.error(`[route] 生成失败 | error=${err instanceof Error ? err.name : 'Unknown'} | message=${message} | 总耗时=${Date.now() - routeStart}ms`)
    res.status(500).json({ error: 'GENERATION_FAILED', message })
  }
})

// POST /api/recipes/feedback
router.post('/feedback', (req: Request, res: Response) => {
  const body = req.body as Partial<FeedbackRequest> | undefined
  const recipeId = body?.recipeId
  const liked = body?.liked

  if (
    typeof recipeId !== 'string' ||
    recipeId.trim() === '' ||
    typeof liked !== 'boolean'
  ) {
    res
      .status(400)
      .json({ error: 'INVALID_FEEDBACK', message: '反馈参数不合法' })
    return
  }

  if (!recipeExists(recipeId)) {
    res
      .status(400)
      .json({ error: 'RECIPE_NOT_FOUND', message: '菜谱不存在或已过期' })
    return
  }

  recordFeedback(recipeId, liked, body?.comment)
  res.status(200).json({ success: true })
})

export default router
