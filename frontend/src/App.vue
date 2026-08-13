<script setup lang="ts">
import { ref } from 'vue'
import GlobalNav from './components/GlobalNav.vue'
import HeroSection from './components/HeroSection.vue'
import IngredientsSection from './components/IngredientsSection.vue'
import RecipeResultsSection from './components/RecipeResultsSection.vue'
import { useRecipeGeneration } from '@/composables/useRecipeGeneration'
import type { Preferences } from '@/types/recipe'

type Section = 'hero' | 'ingredients' | 'recipes'
const current = ref<Section>('hero')

const recipeGen = useRecipeGeneration()

function go(section: Section) {
  current.value = section
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onGenerate(ingredients: string[], preferences: Preferences) {
  recipeGen.generate(ingredients, preferences)
  go('recipes')
}
</script>

<template>
  <GlobalNav />
  <main>
    <HeroSection v-if="current === 'hero'" @start="go('ingredients')" />
    <IngredientsSection v-else-if="current === 'ingredients'" @back="go('hero')" @generate="onGenerate" />
    <RecipeResultsSection v-else @back="go('ingredients')" />
  </main>
</template>
