<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

defineEmits<{ start: [] }>()
</script>

<template>
  <section class="w-full bg-background">
    <div class="px-5 pb-16 pt-20 text-center">
      <p class="mb-3 text-sm text-muted-foreground">AI Recipe Generator</p>
      <h1 class="mx-auto max-w-3xl text-4xl font-semibold leading-[1.07] tracking-tight text-foreground sm:text-5xl md:text-[56px]">
        AI 菜谱生成器
      </h1>
      <p class="mx-auto mt-4 max-w-[560px] text-lg leading-relaxed text-muted-foreground sm:text-xl">
        打开冰箱，选中已有食材，一键生成可执行的美味方案。
      </p>
      <div class="mt-7">
        <button
          type="button"
          class="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground shadow-md transition hover:brightness-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          @click="$emit('start')"
        >
          开始体验
          <ArrowRight class="h-4 w-4" />
        </button>
      </div>

      <!-- 视觉装饰区：emoji 主体 -->
      <div
        class="mx-auto mt-12 grid aspect-[16/9] w-full max-w-[520px] place-items-center rounded-3xl border border-border"
        aria-hidden="true"
      >
        <div class="text-center">
          <div class="text-7xl sm:text-8xl">🍳</div>
          <div class="mt-4 flex justify-center gap-3 text-3xl sm:text-4xl">
            <span class="transition-transform hover:-translate-y-1">🍅</span>
            <span class="transition-transform hover:-translate-y-1">🥦</span>
            <span class="transition-transform hover:-translate-y-1">🥩</span>
            <span class="transition-transform hover:-translate-y-1">🌽</span>
            <span class="transition-transform hover:-translate-y-1">🧄</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
