import { ref, onUnmounted } from 'vue'

type TimerId = ReturnType<typeof setInterval>
type CompleteCallback = (stepIndex: number) => void

const activeStepIndex = ref<number | null>(null)
const totalSeconds = ref<number>(0)
const remainingSeconds = ref<number>(0)
const running = ref<boolean>(false)
const completedSteps = ref<Set<number>>(new Set())
const collapsed = ref<boolean>(false)
const intervalId = ref<TimerId | null>(null)
const onCompleteCallback = ref<CompleteCallback | null>(null)

function clearIntervalSafe(): void {
  if (intervalId.value !== null) {
    clearInterval(intervalId.value)
    intervalId.value = null
  }
}

export function useTimer() {
  function tick(): void {
    if (remainingSeconds.value <= 0) {
      if (activeStepIndex.value !== null) {
        const completedIndex = activeStepIndex.value
        completeStep(completedIndex)
        // 倒计时归零时触发回调，由调用方处理自动下一步逻辑
        onCompleteCallback.value?.(completedIndex)
      } else {
        clearIntervalSafe()
        running.value = false
      }
      return
    }
    remainingSeconds.value--
  }

  function start(stepIndex: number, durationMinutes: number): void {
    clearIntervalSafe()
    activeStepIndex.value = stepIndex
    totalSeconds.value = Math.round(durationMinutes * 60)
    remainingSeconds.value = totalSeconds.value
    running.value = true
    intervalId.value = setInterval(tick, 1000)
  }

  function pause(): void {
    clearIntervalSafe()
    running.value = false
  }

  function resume(): void {
    if (remainingSeconds.value <= 0 || running.value) return
    running.value = true
    intervalId.value = setInterval(tick, 1000)
  }

  function reset(): void {
    clearIntervalSafe()
    activeStepIndex.value = null
    totalSeconds.value = 0
    remainingSeconds.value = 0
    running.value = false
    completedSteps.value = new Set()
    collapsed.value = false
  }

  function completeStep(stepIndex: number): boolean {
    completedSteps.value.add(stepIndex)
    clearIntervalSafe()
    running.value = false
    return true
  }

  function markCompleted(stepIndex: number): void {
    completedSteps.value.add(stepIndex)
    if (activeStepIndex.value === stepIndex) {
      clearIntervalSafe()
      running.value = false
    }
  }

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  function toggleCollapse(): void {
    collapsed.value = !collapsed.value
  }

  function getNextStepToAutoStart(
    steps: Array<{ index: number; duration: number }>
  ): number | null {
    if (activeStepIndex.value === null) return null
    const nextIndex = activeStepIndex.value + 1
    const nextStep = steps.find((s) => s.index === nextIndex)
    if (nextStep && nextStep.duration > 0) {
      return nextStep.index
    }
    return null
  }

  /** 注册倒计时归零完成回调，用于触发自动下一步逻辑 */
  function setOnComplete(cb: CompleteCallback | null): void {
    onCompleteCallback.value = cb
  }

  /** 清除当前活动步骤（不清除已完成记录），用于无下一步时隐藏悬浮条 */
  function clearActiveStep(): void {
    clearIntervalSafe()
    activeStepIndex.value = null
    remainingSeconds.value = 0
    totalSeconds.value = 0
    running.value = false
  }

  onUnmounted(() => {
    clearIntervalSafe()
    running.value = false
  })

  return {
    activeStepIndex,
    totalSeconds,
    remainingSeconds,
    running,
    completedSteps,
    collapsed,
    intervalId,
    start,
    pause,
    resume,
    reset,
    completeStep,
    markCompleted,
    formatTime,
    toggleCollapse,
    getNextStepToAutoStart,
    setOnComplete,
    clearActiveStep
  }
}