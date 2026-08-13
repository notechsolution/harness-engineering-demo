import type { Preferences } from '../types/recipe.js'

/**
 * 构建系统提示词：设定 AI 角色、输出格式与候选菜谱 JSON schema。
 *
 * 要求模型严格输出 `{ "candidates": [...] }`，不要输出 markdown 代码块。
 */
export function buildSystemPrompt(): string {
  return `你是一位专业且富有创意的菜谱设计师。你的任务是根据用户提供的食材和口味偏好，生成 2-3 个候选菜谱。

【输出要求】
- 必须严格输出 JSON，格式为 \`{ "candidates": [...] }\`，不要输出任何其他内容。
- 不要使用 markdown 代码块（不要使用 \`\`\`json 包裹）。
- candidates 数组中每个菜谱对象的 schema 如下：

{
  "name": "菜名",
  "emoji": "一个贴合菜品的 emoji",
  "description": "一句话简介",
  "totalTime": 数字(分钟),
  "difficulty": 1-5 的整数,
  "funScore": 1-5 的整数,
  "calories": 数字(千卡),
  "tags": ["标签1", "标签2"],
  "ingredients": [{"name": "食材名", "amount": "用量"}],
  "steps": [{"index": 1, "description": "步骤描述", "duration": 数字(分钟)}],
  "nutrition": {"protein": "如 12g", "carbs": "如 8g", "fat": "如 14g"}
}

【质量要求】
- 步骤要清晰可执行，每步要有大致时间，总时间要合理。
- 食材用量要具体（如 "2 个"、"100g"）。
- 只使用用户提供的食材加常见调味料（油、盐、酱油、糖、醋、葱姜蒜等）。
- 菜谱要体现用户口味偏好（辣度、健康取向、用餐场景）。
- difficulty 与 funScore 必须是 1 到 5 之间的整数。
- totalTime 应与所有步骤 duration 之和相符。
- nutrition 中的蛋白/碳水/脂肪用字符串形式给出（如 "12g"）。`
}

/** 偏好字段 → 中文描述映射表 */
const SPICE_LABEL: Record<string, string> = {
  none: '不辣',
  mild: '微辣',
  hot: '重辣'
}

const HEALTH_LABEL: Record<string, string> = {
  balanced: '均衡',
  light: '清淡',
  fit: '健身高蛋白'
}

const SCENE_LABEL: Record<string, string> = {
  solo: '一人食',
  family: '家庭聚餐',
  lunch: '上班带饭'
}

/**
 * 构建用户提示词：列出食材与口味偏好，并要求生成 2-3 个候选菜谱。
 */
export function buildUserPrompt(
  ingredients: string[],
  preferences: Preferences
): string {
  const ingredientList = ingredients.join('、')
  const spiceText = SPICE_LABEL[preferences.spice] ?? '均衡'
  const healthText = HEALTH_LABEL[preferences.health] ?? '均衡'
  const sceneText = SCENE_LABEL[preferences.scene] ?? '一人食'

  return `冰箱里的食材：${ingredientList}

口味偏好：
- 辣度：${spiceText}
- 健康取向：${healthText}
- 用餐场景：${sceneText}

请生成 2-3 个候选菜谱，严格输出 JSON。`
}
