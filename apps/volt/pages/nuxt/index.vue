<script setup lang="ts">
import { ref } from 'vue'
import CSSVariablesDoc from '@/doc/nuxt/CSSVariablesDoc.vue'
import DiatonicVueDoc from '@/doc/nuxt/DiatonicVueDoc.vue'
import ExampleDoc from '@/doc/nuxt/ExampleDoc.vue'
import RegisterDoc from '@/doc/nuxt/RegisterDoc.vue'
import TailwindDoc from '@/doc/nuxt/TailwindDoc.vue'
import DownloadDoc from '@/doc/vite/DownloadDoc.vue'

const docs = ref([
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    component: TailwindDoc,
  },
  {
    id: 'diatonicvue',
    label: 'DiatonicVue',
    component: DiatonicVueDoc,
  },
  {
    id: 'css-variables',
    label: 'CSS Variables',
    component: CSSVariablesDoc,
  },
  {
    id: 'download',
    label: 'Download',
    component: DownloadDoc,
  },
  {
    id: 'register',
    label: 'Register',
    component: RegisterDoc,
  },
  {
    id: 'example',
    label: 'Example',
    component: ExampleDoc,
  },
])
</script>

<template>
  <Head>
    <Title>Setting up Volt in a Nuxt project with DiatonicVue and Tailwind.</Title>
    <Meta name="description" content="Setting up Volt in a Nuxt project with DiatonicVue and Tailwind." />
  </Head>
  <div class="doc">
    <div class="doc-main">
      <div class="doc-intro">
        <h1>Installation with Nuxt</h1>
        <p>Setting up Volt in a Nuxt project with DiatonicVue and Tailwind.</p>
      </div>
      <DocSections :docs="docs" />
    </div>
    <DocSectionNav :docs="docs" />
  </div>
</template>
