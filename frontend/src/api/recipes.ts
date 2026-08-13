import type {
  GenerateRequest,
  GenerateResponse,
  FeedbackRequest
} from '@/types/recipe'

const API_BASE = '/api'

/** 自定义 API 错误 */
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

/** 生成菜谱 */
export async function generateRecipes(request: GenerateRequest): Promise<GenerateResponse['candidates']> {
  const res = await fetch(`${API_BASE}/recipes/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  })
  const data = await res.json()
  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'UNKNOWN', data.message || '生成失败')
  }
  return (data as GenerateResponse).candidates
}

/** 提交反馈 */
export async function submitFeedback(request: FeedbackRequest): Promise<void> {
  const res = await fetch(`${API_BASE}/recipes/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  })
  const data = await res.json()
  if (!res.ok) {
    throw new ApiError(res.status, data.error || 'UNKNOWN', data.message || '反馈提交失败')
  }
}
