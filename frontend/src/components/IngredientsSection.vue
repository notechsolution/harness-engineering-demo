<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'
import { ingredientCategories } from '@/data/ingredients'
import { preferenceGroups } from '@/data/preferences'
import { useFridge } from '@/composables/useFridge'
import type { Preferences } from '@/types/recipe'
import FridgeBar from './FridgeBar.vue'
import CategoryCard from './CategoryCard.vue'
import ManualInput from './ManualInput.vue'
import PreferenceGroup from './PreferenceGroup.vue'

const emit = defineEmits<{ back: []; generate: [ingredients: string[], preferences: Preferences] }>()

const {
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
  validateForGenerate
} = useFridge()

function onGenerate() {
  if (!validateForGenerate()) return
  emit('generate', selectedNames.value, { ...preferences })
}
</script>

<template>
  <div class="layout-page py-10 sm:py-12 lg:py-14 3xl:py-10 5xl:py-8">
    <h2 class="mb-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl 3xl:text-3xl 5xl:text-2xl">
      选择食材
    </h2>
    <p class="mb-5 text-sm text-muted-foreground sm:text-base md:text-lg 3xl:text-base 5xl:text-sm">
      点击常用食材加入"小冰箱"，也可手动补充。
    </p>

    <FridgeBar :items="fridgeItems" :count="count" @remove="remove" />

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:gap-6 3xl:gap-4">
      <CategoryCard
        v-for="cat in ingredientCategories"
        :key="cat.key"
        :category="cat"
        :is-selected="isSelected"
        @toggle="toggle"
      />
    </div>

    <ManualInput @add="addManual" />

    <PreferenceGroup
      v-for="group in preferenceGroups"
      :key="group.key"
      :group="group"
      :model-value="preferences[group.key]"
      @update:model-value="(v: string) => setPreference(group.key, v)"
    />

    <div class="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
      <button
        type="button"
        :disabled="!canGenerate"
        class="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md transition hover:brightness-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 sm:h-12 sm:px-7 sm:text-base lg:h-[52px] 3xl:h-11 3xl:px-6 3xl:text-sm"
        @click="onGenerate"
      >
        生成菜谱
      </button>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm text-foreground transition hover:text-primary sm:h-11"
        @click="$emit('back')"
      >
        <ChevronLeft class="h-4 w-4" />
        返回
      </button>
    </div>

    <p
      class="mt-2 min-h-4 text-xs text-destructive sm:text-sm"
      aria-live="polite"
    >
      {{ validationMsg }}
    </p>
  </div>
</template>
