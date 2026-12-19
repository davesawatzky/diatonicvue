<script setup lang="ts">
import { computed, ref } from 'vue'
import DocCopyMarkdown from '@/components/doc/DocCopyMarkdown.vue'
import { useAppState } from '@/composables/useAppState'
import AccessibilityDoc from '@/doc/introduction/AccessibilityDoc.vue'
import AddOnsDoc from '@/doc/introduction/AddOnsDoc.vue'
import OverviewDoc from '@/doc/introduction/OverviewDoc.vue'
import PassThroughDoc from '@/doc/introduction/PassThroughDoc.vue'
import ThemingDoc from '@/doc/introduction/ThemingDoc.vue'

const appState = useAppState()

const docs = ref([
  {
    id: 'overview',
    label: 'Overview',
    component: OverviewDoc,
  },
  {
    id: 'theming',
    label: 'Theming',
    component: ThemingDoc,
  },
  {
    id: 'passthrough',
    label: 'Pass Through',
    component: PassThroughDoc,
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    component: AccessibilityDoc,
  },
  {
    id: 'add-ons',
    label: 'Add-Ons',
    component: AddOnsDoc,
  },
])

const introDesktopImg = computed(() => {
  return `https://primefaces.org/cdn/primevue/images/overview${appState.darkTheme ? '-dark' : ''}.png`
})
const introMobileImg = computed(() => {
  return `https://primefaces.org/cdn/primevue/images/overview${appState.darkTheme ? '-dark' : ''}-mobile.png`
})
</script>

<template>
  <Head>
    <Title>Introduction - DiatonicVue</Title>
    <Meta name="description" content="Next-generation UI Component suite for Vue." />
  </Head>
  <div class="doc">
    <div class="doc-main">
      <div class="doc-intro">
        <div style="border-radius: 20px; max-height: 640px" class="overflow-hidden mb-8 flex items-center">
          <img alt="DiatonicVue Designer" :src="introDesktopImg" class="w-full hidden md:block">
          <img alt="DiatonicVue Designer" :src="introMobileImg" class="w-full md:hidden">
        </div>
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
          <div class="flex-1">
            <h1>Introduction</h1>
            <p>Next-generation UI Component suite for Vue.</p>
          </div>
          <DocCopyMarkdown doc-type="page" class="flex-shrink-0" />
        </div>
      </div>
      <DocSections :docs="docs" />
    </div>
    <DocSectionNav :docs="docs" />
  </div>
</template>
