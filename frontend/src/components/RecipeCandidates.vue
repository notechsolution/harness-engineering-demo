<script setup lang="ts">
import type { RecipeCandidate } from '@/types/recipe'

defineProps<{
  candidates: RecipeCandidate[]
  selectedId: string | null
}>()

defineEmits<{ select: [id: string] }>()

/** 渲染难度星级，1-5 -> ★ 字符 */
function difficultyStars(d: number): string {
  const n = Math.max(1, Math.min(5, Math.round(d)))
  return '★'.repeat(n) + '☆'.repeat(5 - n)
}
</script>

<template>
  <section class="mt-6 sm:mt-8">
    <h3 class="mb-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-3xl 3xl:text-2xl 5xl:text-xl">
      候选菜谱
    </h3>
    <p class="mb-4 text-xs text-muted-foreground sm:mb-6 sm:text-sm sm:text-base 3xl:mb-4 3xl:text-xs">
      选一个你喜欢的方案
    </p>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-4 3xl:gap-3">
      <button
        v-for="c in candidates"
        :key="c.id"
        type="button"
        class="flex flex-col gap-2.5 rounded-2xl border bg-card p-4 text-left shadow-sm transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-3 sm:p-5 3xl:gap-2.5 3xl:p-4"
        :class="
          selectedId === c.id
            ? 'border-primary bg-accent'
            : 'border-border hover:border-primary/40'
        "
        :aria-pressed="selectedId === c.id"
        @click="$emit('select', c.id)"
      >
        <div class="flex items-start gap-2.5 sm:gap-3 3xl:gap-2.5">
          <span class="text-3xl leading-none sm:text-4xl 3xl:text-3xl" aria-hidden="true">{{ c.emoji }}</span>
          <div class="min-w-0 flex-1">
            <div class="truncate text-base font-semibold text-foreground sm:text-lg 3xl:text-base">{{ c.name }}</div>
            <div class="mt-0.5 text-[11px] text-muted-foreground sm:text-xs 3xl:text-[11px]">
              ⏱️ {{ c.totalTime }} 分钟
            </div>
          </div>
        </div>

        <p class="line-clamp-2 text-xs text-muted-foreground sm:text-sm 3xl:text-xs">
          {{ c.description }}
        </p>

        <div class="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs 3xl:text-[11px]">
          <span
            class="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 font-medium text-foreground sm:px-2.5 sm:py-1 3xl:px-2 3xl:py-0.5"
            :title="`难度 ${c.difficulty}/5`"
          >
            <span class="text-primary" aria-hidden="true">{{ difficultyStars(c.difficulty) }}</span>
            <span class="sr-only">难度 {{ c.difficulty }} 星</span>
          </span>
        </div>

        <div v-if="c.tags?.length" class="flex flex-wrap gap-1.5">
          <span
            v-for="t in c.tags"
            :key="t"
            class="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground sm:px-2.5 sm:text-xs 3xl:px-2 3xl:text-[11px]"
          >
            {{ t }}
          </span>
        </div>
      </button>
    </div>
  </section>
</template>
