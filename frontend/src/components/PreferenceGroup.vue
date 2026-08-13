<script setup lang="ts">
import type { PreferenceGroup } from '@/data/preferences'

defineProps<{
  group: PreferenceGroup
  modelValue: string
}>()

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="mt-4 sm:mt-5 lg:mt-6 3xl:mt-4">
    <div class="mb-2 text-xs text-muted-foreground sm:mb-2.5 sm:text-sm">{{ group.label }}</div>
    <div class="flex flex-wrap gap-2 sm:gap-2.5">
      <button
        v-for="opt in group.options"
        :key="opt.id"
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-10 sm:px-4 sm:text-sm lg:h-11 3xl:h-9 3xl:px-3.5 3xl:text-xs"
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
