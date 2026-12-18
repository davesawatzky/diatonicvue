<script setup lang="ts">
import { ref } from 'vue'
import CSSVariablesDoc from '@/doc/vite/CSSVariablesDoc.vue'
import DiatonicVueDoc from '@/doc/vite/DiatonicVueDoc.vue'
import DownloadDoc from '@/doc/vite/DownloadDoc.vue'
import ExampleDoc from '@/doc/vite/ExampleDoc.vue'
import RegisterDoc from '@/doc/vite/RegisterDoc.vue'
import TailwindDoc from '@/doc/vite/TailwindDoc.vue'
import ViteConfigDoc from '@/doc/vite/ViteConfigDoc.vue'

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
    id: 'viteconfig',
    label: 'Vite Config',
    component: ViteConfigDoc,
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
    <Title>Setting up Volt in a Vite project with DiatonicVue and Tailwind.</Title>
    <Meta name="description" content="Setting up Volt in a Vite project with DiatonicVue and Tailwind." />
  </Head>
  <div class="doc">
    <div class="doc-main">
      <div class="doc-intro">
        <h1>Installation with Vite</h1>
        <p>Setting up Volt in a Vite project with DiatonicVue and Tailwind.</p>
      </div>
      <DocSections :docs="docs" />
    </div>
    <DocSectionNav :docs="docs" />
  </div>
</template>
