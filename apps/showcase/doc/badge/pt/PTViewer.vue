<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const docs = ref([
  {
    data: getPTOptions('Badge'),
    key: 'Badge',
  },
  {
    data: getPTOptions('OverlayBadge'),
    key: 'OverlayBadge',
  },
])
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="flex flex-wrap gap-8">
      <Badge value="2" />
      <OverlayBadge value="3">
        <i class="di di-bell" style="font-size: 2rem" />
      </OverlayBadge>
    </div>
  </DocPTViewer>
</template>
