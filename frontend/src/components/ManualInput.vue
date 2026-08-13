<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'

const emit = defineEmits<{ add: [value: string] }>()

const input = ref('')

function submit() {
  const val = input.value
  if (!val.trim()) return
  emit('add', val)
  input.value = ''
}
</script>

<template>
  <div class="mt-5 sm:mt-6">
    <div class="mb-2 text-xs text-muted-foreground sm:mb-2.5 sm:text-sm">手动补充</div>
    <div
      class="flex h-10 w-full max-w-[340px] items-center gap-2 rounded-2xl border border-input bg-background px-3 shadow-sm transition focus-within:border-ring focus-within:shadow-[0_0_0_1px_var(--ring)] sm:h-11 sm:max-w-[360px] 3xl:h-10 3xl:max-w-[340px]"
    >
      <span class="text-sm sm:text-base" aria-hidden="true">➕</span>
      <input
        v-model="input"
        type="text"
        class="h-full flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground sm:text-sm 3xl:text-xs"
        placeholder="输入其它食材，如蘑菇"
        aria-label="手动输入食材"
        @keydown.enter="submit"
      />
      <button
        type="button"
        aria-label="添加"
        class="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent hover:text-primary sm:h-8 sm:w-8 3xl:h-7 3xl:w-7"
        @click="submit"
      >
        <ArrowRight class="h-3.5 w-3.5 sm:h-4 sm:w-4 3xl:h-3.5 3xl:w-3.5" />
      </button>
    </div>
  </div>
</template>
