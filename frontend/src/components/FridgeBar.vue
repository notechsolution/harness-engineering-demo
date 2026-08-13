<script setup lang="ts">
import { X } from 'lucide-vue-next'
import type { FridgeItem } from '@/composables/useFridge'

defineProps<{
  items: FridgeItem[]
  count: number
}>()

defineEmits<{ remove: [name: string] }>()
</script>

<template>
  <div
    class="mb-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-border bg-accent p-3 sm:mb-5 sm:gap-3 sm:p-3.5 lg:mb-6 lg:p-4 3xl:mb-4 3xl:p-3"
  >
    <span class="select-none text-lg sm:text-xl" aria-hidden="true">🧊</span>

    <span v-if="count === 0" class="text-xs text-muted-foreground sm:text-sm">
      冰箱还是空的，快选几项食材吧
    </span>

    <template v-else>
      <span
        v-for="item in items"
        :key="item.name"
        class="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs text-foreground sm:h-8 sm:px-3 sm:text-sm 3xl:h-7 3xl:px-2.5 3xl:text-xs"
      >
        <span aria-hidden="true">{{ item.emoji }}</span>
        {{ item.name }}
        <button
          type="button"
          :aria-label="`移除 ${item.name}`"
          class="ml-0.5 inline-flex h-[16px] w-[16px] items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-destructive hover:text-destructive-foreground sm:h-[18px] sm:w-[18px] 3xl:h-[16px] 3xl:w-[16px]"
          @click="$emit('remove', item.name)"
        >
          <X class="h-2.5 w-2.5 sm:h-3 sm:w-3 3xl:h-2.5 3xl:w-2.5" />
        </button>
      </span>
    </template>

    <span
      v-if="count > 0"
      class="ml-auto rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground sm:px-3 sm:py-1 sm:text-sm 3xl:px-2.5 3xl:py-0.5 3xl:text-xs"
    >
      已选 {{ count }} 项
    </span>
  </div>
</template>
