<script setup lang="ts">
import { computed } from 'vue'

definePageMeta({
  layout: 'landing',
})

const { layoutState } = useVoltLayout()

const landingClass = computed(() => {
  return [
    'pt-16',
    {
      'layout-news-active pt-24': layoutState.newsActive,
    },
  ]
})
</script>

<template>
  <div :class="landingClass">
    <AppNews />
    <AppTopBar :show-menu-button="false" />
    <LandingHero />
    <LandingComponents />
    <LandingFeatures />
    <LandingFooter />
  </div>
</template>
