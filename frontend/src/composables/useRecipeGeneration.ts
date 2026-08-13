import { ref, computed } from 'vue'
import type { Ref } from 'vue'
import type { RecipeCandidate, Preferences } from '@/types/recipe'
import { generateRecipes } from '@/api/recipes'

// module-level state (singleton)：多处调用 useRecipeGeneration() 共享同一份状态
const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const candidates = ref<RecipeCandidate[]>([])
const selectedId = ref<string | null>(null)
const errorMsg = ref('')

// 记录上次请求参数，用于失败后重试
const lastIngredients: Ref<string[]> = ref([])
const lastPreferences: Ref<Preferences | null> = ref(null)

const selectedCandidate = computed<RecipeCandidate | null>(() =>
  selectedId.value
    ? candidates.value.find((c) => c.id === selectedId.value) ?? null
    : null
)

export function useRecipeGeneration() {
  async function generate(ingredients: string[], preferences: Preferences): Promise<void> {
    status.value = 'loading'
    errorMsg.value = ''
    // 保存本次请求参数，便于 retry
    lastIngredients.value = [...ingredients]
    lastPreferences.value = { ...preferences }
    try {
      const list = await generateRecipes({ ingredients, preferences })
      candidates.value = list
      selectedId.value = list[0]?.id ?? null
      status.value = 'success'
    } catch (err: unknown) {
      status.value = 'error'
      errorMsg.value = err instanceof Error && err.message ? err.message : '生成失败，请重试'
    }
  }

  /** 使用上次请求参数重试；若没有上次参数则什么都不做 */
  async function retry(): Promise<void> {
    if (lastPreferences.value === null) return
    await generate(lastIngredients.value, lastPreferences.value)
  }

  function selectCandidate(id: string): void {
    selectedId.value = id
  }

  function reset(): void {
    status.value = 'idle'
    candidates.value = []
    selectedId.value = null
    errorMsg.value = ''
    lastIngredients.value = []
    lastPreferences.value = null
  }

  return {
    status,
    candidates,
    selectedId,
    errorMsg,
    selectedCandidate,
    generate,
    retry,
    selectCandidate,
    reset
  }
}
