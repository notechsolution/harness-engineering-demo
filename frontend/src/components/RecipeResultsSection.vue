<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'
import { useRecipeGeneration } from '@/composables/useRecipeGeneration'
import RecipeCandidates from './RecipeCandidates.vue'
import RecipeDetail from './RecipeDetail.vue'

defineEmits<{ back: [] }>()

const {
  status,
  candidates,
  selectedId,
  selectedCandidate,
  errorMsg,
  selectCandidate,
  retry
} = useRecipeGeneration()
</script>

<template>
  <div class="layout-page py-10 sm:py-12 lg:py-14 3xl:py-10 5xl:py-8">
    <button
      type="button"
      class="inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs text-foreground transition hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-11 sm:text-sm"
      @click="$emit('back')"
    >
      <ChevronLeft class="h-4 w-4" />
      返回
    </button>

    <h2 class="mt-5 mb-1.5 text-2xl font-semibold tracking-tight text-foreground sm:mt-6 sm:text-3xl md:text-4xl 3xl:text-3xl 5xl:text-2xl">
      AI 菜谱方案
    </h2>
    <p class="mb-2 text-sm text-muted-foreground sm:text-base md:text-lg 3xl:text-base 5xl:text-sm">
      从候选方案中挑选一个，查看完整做法。
    </p>

    <!-- Loading -->
    <div
      v-if="status === 'loading'"
      class="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:gap-4 lg:mt-12 3xl:mt-8"
      role="status"
      aria-live="polite"
    >
      <span
        class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary sm:h-9 sm:w-9 lg:h-10 lg:w-10 3xl:h-8 3xl:w-8"
        aria-hidden="true"
      ></span>
      <p class="text-xs text-muted-foreground sm:text-sm">AI 正在生成菜谱...</p>
    </div>

    <!-- Error -->
    <div
      v-else-if="status === 'error'"
      class="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:gap-4 lg:mt-12 3xl:mt-8"
      aria-live="polite"
    >
      <p class="text-xs text-destructive sm:text-sm">{{ errorMsg || '生成失败，请重试' }}</p>
      <button
        type="button"
        class="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-md transition hover:brightness-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-11 sm:px-6 sm:text-sm"
        @click="retry()"
      >
        重试
      </button>
    </div>

    <!-- Success -->
    <template v-else-if="status === 'success'">
      <div
        v-if="candidates.length === 0"
        class="mt-8 flex flex-col items-center justify-center gap-3 text-xs text-muted-foreground sm:mt-10 sm:gap-4 sm:text-sm lg:mt-12 3xl:mt-8"
      >
        <p>未生成菜谱，请返回重试</p>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs text-foreground transition hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-11 sm:text-sm"
          @click="$emit('back')"
        >
          <ChevronLeft class="h-4 w-4" />
          返回
        </button>
      </div>

      <template v-else>
        <RecipeCandidates
          :candidates="candidates"
          :selected-id="selectedId"
          @select="selectCandidate"
        />
        <RecipeDetail
          v-if="selectedCandidate"
          :recipe="selectedCandidate"
        />
      </template>
    </template>

    <!-- Idle -->
    <div
      v-else
      class="mt-8 flex flex-col items-center justify-center gap-3 text-xs text-muted-foreground sm:mt-10 sm:gap-4 sm:text-sm lg:mt-12 3xl:mt-8"
    >
      <p>请先选择食材并生成菜谱</p>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-1 rounded-full px-3 text-xs text-foreground transition hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-11 sm:text-sm"
        @click="$emit('back')"
      >
        <ChevronLeft class="h-4 w-4" />
        返回
      </button>
    </div>
  </div>
</template>
