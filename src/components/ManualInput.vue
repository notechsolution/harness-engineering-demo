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
  <div>
    <div class="mb-2.5 text-sm text-muted-foreground">手动补充</div>
    <div
      class="flex h-11 w-full max-w-[360px] items-center gap-2 rounded-2xl border border-input bg-background px-3 shadow-sm transition focus-within:border-ring focus-within:shadow-[0_0_0_1px_var(--ring)]"
    >
      <span class="text-base" aria-hidden="true">➕</span>
      <input
        v-model="input"
        type="text"
        class="h-full flex-1 border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        placeholder="输入其它食材，如蘑菇"
        aria-label="手动输入食材"
        @keydown.enter="submit"
      />
      <button
        type="button"
        aria-label="添加"
        class="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent hover:text-primary"
        @click="submit"
      >
        <ArrowRight class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>
