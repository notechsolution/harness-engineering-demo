/** 单个步骤 */
export interface RecipeStep {
  index: number
  description: string
  duration: number // 分钟
}

/** 所需食材与用量 */
export interface RecipeIngredient {
  name: string
  amount: string
}

/** 营养预估 */
export interface Nutrition {
  protein: string
  carbs: string
  fat: string
}

/** 候选菜谱（完整结构） */
export interface RecipeCandidate {
  id: string
  name: string
  emoji: string
  description: string
  totalTime: number // 分钟
  difficulty: number // 1-5
  funScore: number // 1-5
  calories: number // 千卡
  tags: string[]
  ingredients: RecipeIngredient[]
  steps: RecipeStep[]
  nutrition: Nutrition
}

/** 口味偏好（与前端 PreferenceState 对齐） */
export interface Preferences {
  spice: string // none | mild | hot
  health: string // balanced | light | fit
  scene: string // solo | family | lunch
}

/** 生成请求 */
export interface GenerateRequest {
  ingredients: string[]
  preferences: Preferences
}

/** 生成响应 */
export interface GenerateResponse {
  candidates: RecipeCandidate[]
}

/** 反馈请求 */
export interface FeedbackRequest {
  recipeId: string
  liked: boolean
  comment?: string
}

/** 反馈响应 */
export interface FeedbackResponse {
  success: boolean
}

/** API 错误响应 */
export interface ApiError {
  error: string
  message: string
}
