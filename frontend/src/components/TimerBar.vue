<script setup lang="ts">
import { computed } from 'vue'
import { Pause, Play, RotateCcw, CheckCircle, ChevronDown } from 'lucide-vue-next'

const props = defineProps<{
  visible: boolean
  stepName: string
  remainingSeconds: number
  running: boolean
  collapsed: boolean
}>()

const emit = defineEmits<{
  togglePause: []
  reset: []
  complete: []
  toggleCollapse: []
}>()

const formattedTime = computed(() => {
  const m = Math.floor(props.remainingSeconds / 60)
  const s = props.remainingSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})
</script>

<template>
  <Transition name="slide-up">
    <div
      v-if="visible"
      class="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 transition-transform duration-300 ease-out"
    >
      <button
        v-if="collapsed"
        type="button"
        :aria-label="`${stepName}，剩余 ${formattedTime}，点击展开`"
        class="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card shadow-lg transition hover:bg-accent sm:h-16 sm:w-16"
        style="font-variant-numeric: tabular-nums"
        @click="emit('toggleCollapse')"
      >
        <span class="text-xs font-semibold text-foreground sm:text-sm">
          {{ formattedTime }}
        </span>
      </button>

      <div
        v-else
        class="flex w-[calc(100vw-32px)] items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-lg sm:gap-4 sm:p-3.5 md:w-auto md:max-w-[640px]"
      >
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-xs text-muted-foreground sm:text-sm">
            {{ stepName }}
          </span>
          <span
            class="text-2xl font-bold leading-none text-foreground sm:text-3xl"
            style="font-variant-numeric: tabular-nums"
            aria-live="polite"
          >
            {{ formattedTime }}
          </span>
        </div>

        <button
          type="button"
          :aria-label="running ? '暂停' : '开始'"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 sm:h-11 sm:w-11"
          @click="emit('togglePause')"
        >
          <Pause v-if="running" class="h-4 w-4 sm:h-5 sm:w-5" />
          <Play v-else class="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          aria-label="重置"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-accent sm:h-11 sm:w-11"
          @click="emit('reset')"
        >
          <RotateCcw class="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          aria-label="完成步骤"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground transition hover:opacity-90 sm:h-11 sm:w-11"
          @click="emit('complete')"
        >
          <CheckCircle class="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <button
          type="button"
          aria-label="折叠"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:bg-accent hover:text-foreground sm:h-11 sm:w-11"
          @click="emit('toggleCollapse')"
        >
          <ChevronDown class="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.3s ease-out, opacity 0.3s ease-out;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translate(-50%, 120%);
  opacity: 0;
}

.slide-up-enter-to,
.slide-up-leave-from {
  transform: translate(-50%, 0);
  opacity: 1;
}
</style>