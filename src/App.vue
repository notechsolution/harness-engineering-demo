<script setup lang="ts">
import { ref } from 'vue'
import GlobalNav from './components/GlobalNav.vue'
import HeroSection from './components/HeroSection.vue'
import IngredientsSection from './components/IngredientsSection.vue'

type Section = 'hero' | 'ingredients'
const current = ref<Section>('hero')

function go(section: Section) {
  current.value = section
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <GlobalNav />
  <main>
    <HeroSection v-if="current === 'hero'" @start="go('ingredients')" />
    <IngredientsSection v-else @back="go('hero')" />
  </main>
</template>
