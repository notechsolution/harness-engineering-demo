import { computed, reactive, ref } from 'vue'
import { getIngredientEmoji } from '@/data/ingredients'
import { defaultPreferences, type PreferenceState } from '@/data/preferences'

/** 食材名称校验：仅允许中文 / 英文 / 数字 */
const INGREDIENT_PATTERN = /^[a-zA-Z0-9\u4e00-\u9fa5]+$/

export interface FridgeItem {
  name: string
  emoji: string
}

export function useFridge() {
  /** 已选食材（按名称去重） */
  const selectedNames = ref<string[]>([])
  const preferences = reactive<PreferenceState>(defaultPreferences())
  const validationMsg = ref('')

  /** 已选食材详情（含 emoji），供小冰箱展示 */
  const fridgeItems = computed<FridgeItem[]>(() =>
    selectedNames.value.map((name) => ({ name, emoji: getIngredientEmoji(name) }))
  )

  const count = computed(() => selectedNames.value.length)
  const canGenerate = computed(() => count.value > 0)

  function isSelected(name: string): boolean {
    return selectedNames.value.includes(name)
  }

  /** 切换某食材的选中状态 */
  function toggle(name: string): void {
    validationMsg.value = ''
    if (isSelected(name)) {
      selectedNames.value = selectedNames.value.filter((n) => n !== name)
    } else {
      selectedNames.value = [...selectedNames.value, name]
    }
  }

  function remove(name: string): void {
    validationMsg.value = ''
    selectedNames.value = selectedNames.value.filter((n) => n !== name)
  }

  /** 手动添加食材，返回是否添加成功 */
  function addManual(raw: string): boolean {
    const val = raw.trim()
    if (!val) return false
    if (!INGREDIENT_PATTERN.test(val)) {
      validationMsg.value = '请输入常见食材名称'
      return false
    }
    validationMsg.value = ''
    if (!isSelected(val)) {
      selectedNames.value = [...selectedNames.value, val]
    }
    return true
  }

  function setPreference(key: keyof PreferenceState, value: string): void {
    preferences[key] = value
  }

  function clearValidation(): void {
    validationMsg.value = ''
  }

  /** 生成前校验 */
  function validateForGenerate(): boolean {
    if (count.value === 0) {
      validationMsg.value = '请至少选择一种食材'
      return false
    }
    validationMsg.value = ''
    return true
  }

  return {
    selectedNames,
    fridgeItems,
    count,
    canGenerate,
    preferences,
    validationMsg,
    isSelected,
    toggle,
    remove,
    addManual,
    setPreference,
    clearValidation,
    validateForGenerate
  }
}
