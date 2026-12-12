<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import BlockSection from '@/components/landing/BlockSection.vue'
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
const route = useRoute()

const containerClass = computed(() => {
  return [
    'landing',
    {
      'layout-news-active': appState?.newsActive,
    },
  ]
})

appState.designer.active = false

onMounted(() => {
  const afId = route.query.af_id
  if (afId) {
    const today = new Date()
    const expire = new Date()
    expire.setTime(today.getTime() + 3600000 * 24 * 7)
    document.cookie = `primeaffiliateid=${afId};expires=${expire.toUTCString()};path=/; domain:primefaces.org`
  }
})
</script>

<template>
  <div :class="containerClass">
    <AppTopBar :show-menu-button="false" />
    <AppDesigner />
    <HeroSection />
    <FeaturesSection />
    <UsersSection />
    <ThemeSection />
    <BlockSection />
    <TemplateSection />
    <FooterSection />
    <Toast />
  </div>
</template>
