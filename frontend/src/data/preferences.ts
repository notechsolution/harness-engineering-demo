export interface PreferenceOption {
  id: string
  label: string
  emoji: string
}

export interface PreferenceGroup {
  key: 'spice' | 'health' | 'scene'
  label: string
  options: PreferenceOption[]
  defaultValue: string
}

/** 口味偏好选项，每组带语义 emoji 与默认值 */
export const preferenceGroups: PreferenceGroup[] = [
  {
    key: 'spice',
    label: '辣度',
    defaultValue: 'none',
    options: [
      { id: 'none', label: '不辣', emoji: '🍃' },
      { id: 'mild', label: '微辣', emoji: '🌶️' },
      { id: 'hot', label: '重辣', emoji: '🥵' }
    ]
  },
  {
    key: 'health',
    label: '健康倾向',
    defaultValue: 'balanced',
    options: [
      { id: 'balanced', label: '均衡', emoji: '⚖️' },
      { id: 'light', label: '清淡', emoji: '🥗' },
      { id: 'fit', label: '健身', emoji: '💪' }
    ]
  },
  {
    key: 'scene',
    label: '用餐场景',
    defaultValue: 'solo',
    options: [
      { id: 'solo', label: '一人食', emoji: '🧑‍🍳' },
      { id: 'family', label: '家庭', emoji: '👨‍👩‍👧' },
      { id: 'lunch', label: '带饭', emoji: '🍱' }
    ]
  }
]

export type PreferenceState = Record<PreferenceGroup['key'], string>

/** 生成默认偏好状态 */
export function defaultPreferences(): PreferenceState {
  return preferenceGroups.reduce((acc, g) => {
    acc[g.key] = g.defaultValue
    return acc
  }, {} as PreferenceState)
}
