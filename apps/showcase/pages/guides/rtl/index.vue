<script setup lang="ts">
import { ref } from 'vue'
import DocCopyMarkdown from '@/components/doc/DocCopyMarkdown.vue'
import ConfigurationDoc from '@/doc/guides/rtl/ConfigurationDoc.vue'
import LimitationsDoc from '@/doc/guides/rtl/LimitationsDoc.vue'

const docs = ref([
  {
    id: 'configuration',
    label: 'Configuration',
    component: ConfigurationDoc,
  },
  {
    id: 'tailwindcss',
    label: 'Limitations',
    component: LimitationsDoc,
  },
])
</script>

<template>
  <Head>
    <Title>RTL - DiatonicVue</Title>
    <Meta name="description" content="Right-to-Left direction support of DiatonicVue." />
  </Head>
  <div class="doc">
    <div class="doc-main">
      <div class="doc-intro">
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
          <div class="flex-1">
            <h1>RTL Support</h1>
            <p>Right-to-left direction support of DiatonicVue.</p>
          </div>
          <DocCopyMarkdown doc-type="page" class="flex-shrink-0" />
        </div>
      </div>
      <DocSections :docs="docs" />
    </div>
    <DocSectionNav :docs="docs" />
  </div>
</template>
