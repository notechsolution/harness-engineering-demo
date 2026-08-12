<script setup lang="ts">
import type { PreferenceGroup } from '@/data/preferences'

defineProps<{
  group: PreferenceGroup
  modelValue: string
}>()

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="mt-6">
    <div class="mb-2.5 text-sm text-muted-foreground">{{ group.label }}</div>
    <div class="flex flex-wrap gap-2.5">
      <button
        v-for="opt in group.options"
        :key="opt.id"
        type="button"
        class="inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        :class="
          modelValue === opt.id
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-background text-foreground hover:bg-accent'
        "
        @click="$emit('update:modelValue', opt.id)"
      >
        <span aria-hidden="true">{{ opt.emoji }}</span>
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>
