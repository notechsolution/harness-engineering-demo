<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

defineEmits<{ start: [] }>()
</script>

<template>
  <section class="w-full bg-background">
    <div class="layout-tight pb-10 pt-12 text-center sm:pt-14 sm:pb-12 lg:pt-16 3xl:pt-14 3xl:pb-10">
      <p class="mb-2 text-xs text-muted-foreground sm:text-sm">AI Recipe Generator</p>
      <h1 class="mx-auto max-w-3xl text-3xl font-semibold leading-[1.07] tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-[48px] 3xl:text-5xl 5xl:text-[44px]">
        AI 菜谱生成器
      </h1>
      <p class="mx-auto mt-3 max-w-[560px] text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl 3xl:text-lg 5xl:text-base">
        打开冰箱，选中已有食材，一键生成可执行的美味方案。
      </p>
      <div class="mt-5 sm:mt-6 lg:mt-7">
        <button
          type="button"
          class="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md transition hover:brightness-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-12 sm:px-7 sm:text-base lg:h-[52px] 3xl:h-11 3xl:px-6 3xl:text-sm"
          @click="$emit('start')"
        >
          开始体验
          <ArrowRight class="h-4 w-4" />
        </button>
      </div>

      <!-- 视觉装饰区：emoji 主体 -->
      <div
        class="mx-auto mt-8 grid aspect-[16/9] w-full max-w-[460px] place-items-center rounded-2xl border border-border sm:mt-10 sm:max-w-[500px] lg:max-w-[540px] 3xl:mt-8 3xl:max-w-[480px] 5xl:max-w-[460px]"
        aria-hidden="true"
      >
        <div class="text-center">
          <div class="text-5xl sm:text-6xl md:text-7xl 3xl:text-6xl 5xl:text-5xl">🍳</div>
          <div class="mt-3 flex justify-center gap-2 text-2xl sm:text-3xl md:text-4xl 3xl:text-3xl 5xl:text-2xl sm:gap-3">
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
