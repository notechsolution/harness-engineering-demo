<script setup lang="ts">
import type { IngredientCategory } from '@/data/ingredients'

defineProps<{
  category: IngredientCategory
  isSelected: (name: string) => boolean
}>()

defineEmits<{ toggle: [name: string] }>()
</script>

<template>
  <div class="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5 lg:p-6 3xl:p-4">
    <div class="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground sm:text-base sm:mb-4 sm:gap-2.5">
      <span class="text-lg sm:text-xl" aria-hidden="true">{{ category.emoji }}</span>
      {{ category.name }}
    </div>
    <div class="flex flex-wrap gap-2 sm:gap-2.5">
      <button
        v-for="item in category.items"
        :key="item.name"
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-10 sm:px-4 sm:text-sm lg:h-11 3xl:h-9 3xl:px-3.5 3xl:text-xs"
        :class="
          isSelected(item.name)
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-background text-foreground hover:bg-accent'
        "
        @click="$emit('toggle', item.name)"
      >
        <span aria-hidden="true">{{ item.emoji }}</span>
        {{ item.name }}
      </button>
    </div>
  </div>
</template>
