<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Finder',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/finder.svg',
  },
  {
    label: 'App Store',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/appstore.svg',
  },
  {
    label: 'Photos',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/photos.svg',
  },
  {
    label: 'Trash',
    icon: 'https://primefaces.org/cdn/primevue/images/dock/trash.png',
  },
])
const docs = ref([
  {
    data: getPTOptions('Dock'),
    key: 'Dock',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="relative w-full">
      <Dock :model="items">
        <template #itemicon="{ item }">
          <img v-tooltip.top="item.label" :alt="String(item.label)" :src="item.icon" style="width: 100%">
        </template>
      </Dock>
    </div>
  </DocPTViewer>
</template>
