/** 食材数量上限 */
export const MAX_INGREDIENTS = 20

/** 食材名称校验正则：仅允许中文 / 英文 / 数字 */
export const INGREDIENT_NAME_PATTERN = /^[a-zA-Z0-9\u4e00-\u9fa5]+$/

/** 偏好白名单 */
export const PREFERENCE_WHITELIST = {
  spice: ['none', 'mild', 'hot'],
  health: ['balanced', 'light', 'fit'],
  scene: ['solo', 'family', 'lunch']
} as const
