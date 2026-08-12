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
    class="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-accent p-4"
  >
    <span class="select-none text-xl" aria-hidden="true">🧊</span>

    <span v-if="count === 0" class="text-sm text-muted-foreground">
      冰箱还是空的，快选几项食材吧
    </span>

    <template v-else>
      <span
        v-for="item in items"
        :key="item.name"
        class="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm text-foreground"
      >
        <span aria-hidden="true">{{ item.emoji }}</span>
        {{ item.name }}
        <button
          type="button"
          :aria-label="`移除 ${item.name}`"
          class="ml-0.5 inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-destructive hover:text-destructive-foreground"
          @click="$emit('remove', item.name)"
        >
          <X class="h-3 w-3" />
        </button>
      </span>
    </template>

    <span
      v-if="count > 0"
      class="ml-auto rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground"
    >
      已选 {{ count }} 项
    </span>
  </div>
</template>
