<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'
import { ingredientCategories } from '@/data/ingredients'
import { preferenceGroups } from '@/data/preferences'
import { useFridge } from '@/composables/useFridge'
import FridgeBar from './FridgeBar.vue'
import CategoryCard from './CategoryCard.vue'
import ManualInput from './ManualInput.vue'
import PreferenceGroup from './PreferenceGroup.vue'

const emit = defineEmits<{ back: [] }>()

const {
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
  // 菜谱生成逻辑由后续 spec 实现
  emit('back')
}
</script>

<template>
  <div class="mx-auto w-full max-w-[980px] px-5 py-14">
    <h2 class="mb-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
      选择食材
    </h2>
    <p class="mb-8 text-base text-muted-foreground sm:text-lg">
      点击常用食材加入"小冰箱"，也可手动补充。
    </p>

    <FridgeBar :items="fridgeItems" :count="count" @remove="remove" />

    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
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

    <div class="mt-8 flex flex-wrap items-center gap-4">
      <button
        type="button"
        :disabled="!canGenerate"
        class="inline-flex h-14 items-center justify-center rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground shadow-md transition hover:brightness-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
        @click="onGenerate"
      >
        生成菜谱
      </button>
      <button
        type="button"
        class="inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm text-foreground transition hover:text-primary"
        @click="$emit('back')"
      >
        <ChevronLeft class="h-4 w-4" />
        返回
      </button>
    </div>

    <p
      class="mt-2 min-h-5 text-sm text-destructive"
      aria-live="polite"
    >
      {{ validationMsg }}
    </p>
  </div>
</template>
