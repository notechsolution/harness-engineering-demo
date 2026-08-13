import type { RecipeCandidate } from '../types/recipe.js'

interface StoredFeedback {
  liked: boolean
  comment?: string
  createdAt: number
}

/** 菜谱内存存储（供反馈校验存在性） */
const recipeStore = new Map<string, RecipeCandidate>()
/** 反馈内存存储 */
const feedbackStore = new Map<string, StoredFeedback>()

/** 保存生成的菜谱候选（供反馈校验） */
export function storeRecipes(candidates: RecipeCandidate[]): void {
  for (const c of candidates) {
    recipeStore.set(c.id, c)
  }
}

/** 检查菜谱是否存在 */
export function recipeExists(id: string): boolean {
  return recipeStore.has(id)
}

/** 记录反馈 */
export function recordFeedback(recipeId: string, liked: boolean, comment?: string): void {
  feedbackStore.set(recipeId, { liked, comment, createdAt: Date.now() })
}
