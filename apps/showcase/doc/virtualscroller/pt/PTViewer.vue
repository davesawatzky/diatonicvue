<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      items: null,
      docs: [
        {
          data: getPTOptions('VirtualScroller'),
          key: 'VirtualScroller',
        },
      ],
    }
  },
  mounted() {
    this.items = Array.from({ length: 100000 }).map((_, i) => `Item #${i}`)
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <VirtualScroller :items="items" :item-size="50" class="border border-surface-200 dark:border-surface-700 rounded" style="width: 200px; height: 200px">
      <template #item="{ item, options }">
        <div class="flex items-center p-2" :class="[{ 'bg-surface-100 dark:bg-surface-700': options.odd }]" style="height: 50px">
          {{ item }}
        </div>
      </template>
    </VirtualScroller>
  </DocPTViewer>
</template>
