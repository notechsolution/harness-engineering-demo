<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { RecipeCandidate } from '@/types/recipe'
import { submitFeedback, ApiError } from '@/api/recipes'

const props = defineProps<{
  recipe: RecipeCandidate
}>()

/** 反馈选择：'like' | 'dislike' | null */
const feedbackChoice = ref<'like' | 'dislike' | null>(null)
/** 评论内容（可选） */
const comment = ref('')
/** 提交状态 */
const submitStatus = ref<'idle' | 'submitting' | 'submitted' | 'error'>('idle')
/** 反馈消息（成功或失败提示） */
const feedbackMsg = ref('')

/** 控件是否被锁定（提交中或已提交） */
const isLocked = computed(
  () => submitStatus.value === 'submitting' || submitStatus.value === 'submitted'
)

/** 渲染星级，1-5 -> ★/☆ 字符 */
function stars(n: number): string {
  const v = Math.max(1, Math.min(5, Math.round(n)))
  return '★'.repeat(v) + '☆'.repeat(5 - v)
}

/** 切换赞/踩选择；再次点击同项则取消 */
function chooseFeedback(choice: 'like' | 'dislike'): void {
  if (isLocked.value) return
  feedbackChoice.value = feedbackChoice.value === choice ? null : choice
}

/** 重置反馈状态到初始值 */
function resetFeedback(): void {
  feedbackChoice.value = null
  comment.value = ''
  submitStatus.value = 'idle'
  feedbackMsg.value = ''
}

/** 提交反馈 */
async function handleSubmitFeedback(): Promise<void> {
  if (feedbackChoice.value === null || isLocked.value) return

  submitStatus.value = 'submitting'
  feedbackMsg.value = ''
  try {
    await submitFeedback({
      recipeId: props.recipe.id,
      liked: feedbackChoice.value === 'like',
      comment: comment.value.trim() || undefined
    })
    submitStatus.value = 'submitted'
    feedbackMsg.value = '感谢你的反馈！'
  } catch (err: unknown) {
    submitStatus.value = 'error'
    feedbackMsg.value =
      err instanceof ApiError && err.message
        ? err.message
        : err instanceof Error && err.message
          ? err.message
          : '反馈提交失败，请重试'
  }
}

// 切换候选菜谱时重置反馈状态
watch(
  () => props.recipe.id,
  () => {
    resetFeedback()
  }
)
</script>

<template>
  <article class="mt-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:mt-8 sm:p-6 lg:p-8 3xl:mt-6 3xl:p-5 5xl:p-4">
    <!-- Header -->
    <header class="flex items-start gap-3 sm:gap-4 3xl:gap-3">
      <span class="text-4xl leading-none sm:text-5xl 3xl:text-4xl 5xl:text-3xl" aria-hidden="true">{{ recipe.emoji }}</span>
      <div class="min-w-0 flex-1">
        <h3 class="text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-3xl 3xl:text-2xl 5xl:text-xl">
          {{ recipe.name }}
        </h3>
        <p class="mt-1.5 text-xs text-muted-foreground sm:mt-2 sm:text-sm sm:text-base 3xl:mt-1.5 3xl:text-xs">
          {{ recipe.description }}
        </p>
        <p class="mt-1.5 text-xs text-muted-foreground sm:mt-2 sm:text-sm 3xl:mt-1.5 3xl:text-xs">
          ⏱️ 总时长 {{ recipe.totalTime }} 分钟
        </p>
      </div>
    </header>

    <!-- Auxiliary info row -->
    <div class="mt-4 flex flex-wrap items-center gap-2 text-[11px] sm:mt-5 sm:gap-2.5 sm:text-xs 3xl:mt-4 3xl:gap-2 3xl:text-[11px]">
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 font-medium text-foreground sm:px-3 sm:py-1.5 3xl:px-2.5 3xl:py-1"
        :title="`难度 ${recipe.difficulty}/5`"
      >
        难度
        <span class="text-primary" aria-hidden="true">{{ stars(recipe.difficulty) }}</span>
        <span class="sr-only">难度 {{ recipe.difficulty }} 星</span>
      </span>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 font-medium text-foreground sm:px-3 sm:py-1.5 3xl:px-2.5 3xl:py-1"
        :title="`趣味度 ${recipe.funScore}/5`"
      >
        趣味
        <span class="text-primary" aria-hidden="true">{{ stars(recipe.funScore) }}</span>
        <span class="sr-only">趣味度 {{ recipe.funScore }} 星</span>
      </span>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 font-medium text-foreground sm:px-3 sm:py-1.5 3xl:px-2.5 3xl:py-1"
      >
        🔥 {{ recipe.calories }} 千卡
      </span>
    </div>

    <!-- Nutrition -->
    <div class="mt-3 grid grid-cols-3 gap-2 sm:gap-2.5 3xl:gap-2">
      <div class="rounded-xl border border-border bg-accent px-2.5 py-2 text-center sm:px-3 sm:py-2.5 3xl:px-2.5 3xl:py-2">
        <div class="text-[10px] text-muted-foreground sm:text-[11px]" aria-hidden="true">🥗 蛋白质</div>
        <div class="mt-0.5 text-xs font-semibold text-foreground sm:text-sm 3xl:text-xs">{{ recipe.nutrition.protein }}</div>
      </div>
      <div class="rounded-xl border border-border bg-accent px-2.5 py-2 text-center sm:px-3 sm:py-2.5 3xl:px-2.5 3xl:py-2">
        <div class="text-[10px] text-muted-foreground sm:text-[11px]" aria-hidden="true">🥗 碳水</div>
        <div class="mt-0.5 text-xs font-semibold text-foreground sm:text-sm 3xl:text-xs">{{ recipe.nutrition.carbs }}</div>
      </div>
      <div class="rounded-xl border border-border bg-accent px-2.5 py-2 text-center sm:px-3 sm:py-2.5 3xl:px-2.5 3xl:py-2">
        <div class="text-[10px] text-muted-foreground sm:text-[11px]" aria-hidden="true">🥗 脂肪</div>
        <div class="mt-0.5 text-xs font-semibold text-foreground sm:text-sm 3xl:text-xs">{{ recipe.nutrition.fat }}</div>
      </div>
    </div>

    <!-- Tags -->
    <div v-if="recipe.tags?.length" class="mt-3 flex flex-wrap gap-1.5 sm:mt-4 3xl:mt-3">
      <span
        v-for="t in recipe.tags"
        :key="t"
        class="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground sm:px-2.5 sm:text-xs 3xl:px-2 3xl:text-[11px]"
      >
        {{ t }}
      </span>
    </div>

    <!-- Ingredients -->
    <section class="mt-6 sm:mt-8 3xl:mt-6">
      <h4 class="mb-2.5 flex items-center gap-2 text-base font-semibold text-foreground sm:mb-3 sm:text-lg 3xl:mb-2.5 3xl:text-base">
        <span aria-hidden="true">🥘</span> 所需食材
      </h4>
      <ul class="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2 3xl:gap-1.5">
        <li
          v-for="ing in recipe.ingredients"
          :key="ing.name"
          class="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm 3xl:px-3 3xl:py-2 3xl:text-xs"
        >
          <span class="font-medium text-foreground">{{ ing.name }}</span>
          <span class="text-muted-foreground">{{ ing.amount }}</span>
        </li>
      </ul>
    </section>

    <!-- Steps -->
    <section class="mt-6 sm:mt-8 3xl:mt-6">
      <h4 class="mb-2.5 flex items-center gap-2 text-base font-semibold text-foreground sm:mb-3 sm:text-lg 3xl:mb-2.5 3xl:text-base">
        <span aria-hidden="true">📝</span> 做法步骤
      </h4>
      <ol class="flex flex-col gap-2.5 sm:gap-3 3xl:gap-2.5">
        <li
          v-for="step in recipe.steps"
          :key="step.index"
          class="flex gap-2.5 rounded-xl border border-border bg-background p-3 sm:gap-3 sm:p-4 3xl:gap-2.5 3xl:p-3"
        >
          <span
            class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground sm:h-8 sm:w-8 sm:text-sm 3xl:h-7 3xl:w-7 3xl:text-xs"
            aria-hidden="true"
          >
            {{ step.index }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs leading-relaxed text-foreground sm:text-sm 3xl:text-xs">{{ step.description }}</p>
            <p
              v-if="step.duration > 0"
              class="mt-1 text-[11px] text-muted-foreground sm:mt-1 sm:text-xs 3xl:mt-1 3xl:text-[11px]"
            >
              ⏱️ {{ step.duration }} 分钟
            </p>
          </div>
        </li>
      </ol>
    </section>

    <!-- Feedback -->
    <section class="mt-6 sm:mt-8 3xl:mt-6" aria-labelledby="feedback-heading">
      <h4
        id="feedback-heading"
        class="mb-3 flex items-center gap-2 text-base font-semibold text-foreground sm:mb-4 sm:text-lg 3xl:mb-3 3xl:text-base"
      >
        <span aria-hidden="true">💬</span> 觉得这个菜谱怎么样？
      </h4>

      <!-- Like / Dislike -->
      <div class="flex flex-wrap gap-2.5 sm:gap-3 3xl:gap-2.5" role="group" aria-label="反馈评分">
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:px-5 sm:text-sm 3xl:h-10 3xl:px-4 3xl:text-xs"
          :class="
            feedbackChoice === 'like'
              ? 'bg-primary text-primary-foreground shadow-sm hover:brightness-[0.96]'
              : 'border border-border bg-card text-foreground hover:bg-accent'
          "
          :aria-pressed="feedbackChoice === 'like'"
          :disabled="isLocked"
          @click="chooseFeedback('like')"
        >
          <span aria-hidden="true">👍</span> 赞
        </button>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:px-5 sm:text-sm 3xl:h-10 3xl:px-4 3xl:text-xs"
          :class="
            feedbackChoice === 'dislike'
              ? 'bg-muted text-foreground shadow-sm hover:brightness-[0.96]'
              : 'border border-border bg-card text-foreground hover:bg-accent'
          "
          :aria-pressed="feedbackChoice === 'dislike'"
          :disabled="isLocked"
          @click="chooseFeedback('dislike')"
        >
          <span aria-hidden="true">👎</span> 一般
        </button>
      </div>

      <!-- Comment -->
      <textarea
        v-model="comment"
        class="mt-3 w-full rounded-2xl border border-border bg-card p-2.5 text-xs text-foreground transition placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 sm:mt-4 sm:p-3 sm:text-sm 3xl:mt-3 3xl:p-2.5 3xl:text-xs"
        rows="2"
        placeholder="说说你的想法...（可选）"
        :disabled="isLocked"
        :aria-label="`对 ${recipe.name} 的评论（可选）`"
      ></textarea>

      <!-- Submit button (replaced by success indicator once submitted) -->
      <div v-if="submitStatus !== 'submitted'" class="mt-3 sm:mt-4 3xl:mt-3">
        <button
          type="button"
          class="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-md transition hover:brightness-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 sm:h-12 sm:px-6 sm:text-sm 3xl:h-10 3xl:px-5 3xl:text-xs"
          :disabled="feedbackChoice === null || submitStatus === 'submitting'"
          @click="handleSubmitFeedback"
        >
          {{ submitStatus === 'submitting' ? '提交中...' : '提交反馈' }}
        </button>
      </div>

      <!-- Success indicator (shown instead of the submit button) -->
      <div
        v-else
        class="mt-3 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-medium text-foreground sm:mt-4 sm:px-4 sm:py-2 sm:text-sm 3xl:mt-3 3xl:px-3 3xl:py-1.5 3xl:text-xs"
        role="status"
      >
        <span aria-hidden="true">✅</span>
        <span>{{ feedbackMsg }}</span>
      </div>

      <!-- Error message (controls remain enabled for retry) -->
      <p
        v-if="submitStatus === 'error' && feedbackMsg"
        class="mt-2 text-xs text-destructive sm:mt-3 sm:text-sm 3xl:mt-2 3xl:text-xs"
        role="alert"
      >
        {{ feedbackMsg }}
      </p>
    </section>
  </article>
</template>
