<script setup lang="ts">
import { computed } from 'vue'
import FeaturesSection from '@/components/landing/FeaturesSection.vue'
import FooterSection from '@/components/landing/FooterSection.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import TemplateSection from '@/components/landing/TemplateSection.vue'
import ThemeSection from '@/components/landing/ThemeSection.vue'
import UsersSection from '@/components/landing/UsersSection.vue'
import { useAppState } from '@/composables/useAppState'

defineProps({
  theme: {
    type: String,
    default: null,
  },
})

definePageMeta({
  layout: 'custom',
})

const appState = useAppState()

const containerClass = computed(() => {
  return [
    'landing',
    {
      'layout-news-active': appState?.newsActive,
    },
  ]
})

appState.designer.active = false
</script>

<template>
  <div :class="containerClass">
    <AppTopBar :show-menu-button="false" />
    <AppDesigner />
    <HeroSection />
    <FeaturesSection />
    <UsersSection />
    <ThemeSection />
    <TemplateSection />
    <FooterSection />
    <Toast />
  </div>
</template>
