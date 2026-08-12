<script setup lang="ts">
import type { IngredientCategory } from '@/data/ingredients'

defineProps<{
  category: IngredientCategory
  isSelected: (name: string) => boolean
}>()

defineEmits<{ toggle: [name: string] }>()
</script>

<template>
  <div class="rounded-2xl border border-border bg-card p-6 shadow-sm">
    <div class="mb-4 flex items-center gap-2.5 text-base font-semibold text-foreground">
      <span class="text-xl" aria-hidden="true">{{ category.emoji }}</span>
      {{ category.name }}
    </div>
    <div class="flex flex-wrap gap-2.5">
      <button
        v-for="item in category.items"
        :key="item.name"
        type="button"
        class="inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
