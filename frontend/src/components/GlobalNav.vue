<script setup lang="ts">
import { ChefHat } from 'lucide-vue-next'
</script>

<template>
  <nav
      class="sticky top-0 z-50 w-full border-b border-black/10 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10"
      aria-label="全局导航"
    >
    <div
      class="layout-page flex h-10 items-center justify-between sm:h-11 lg:h-11 3xl:h-10"
    >
      <span class="flex items-center gap-2 text-xs font-bold tracking-tight text-foreground sm:text-sm">
        <ChefHat class="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" />
        AI 菜谱生成器
      </span>
      <a href="#" class="text-[12px] text-muted-foreground hover:text-foreground transition-colors sm:text-[13px]">
        帮助
      </a>
    </div>
  </nav>
</template>
