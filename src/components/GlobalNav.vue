<script setup lang="ts">
import { ChefHat } from 'lucide-vue-next'
</script>

<template>
  <nav
      class="sticky top-0 z-50 w-full border-b border-black/10 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10"
      aria-label="全局导航"
    >
    <div
      class="mx-auto flex h-11 max-w-[980px] items-center justify-between px-5"
    >
      <span class="flex items-center gap-2 text-sm font-bold tracking-tight text-foreground">
        <ChefHat class="h-4 w-4 text-primary" />
        AI 菜谱生成器
      </span>
      <a href="#" class="text-[13px] text-muted-foreground hover:text-foreground transition-colors">
        帮助
      </a>
    </div>
  </nav>
</template>
