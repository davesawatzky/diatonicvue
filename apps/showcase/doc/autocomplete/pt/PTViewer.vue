<script setup lang="ts">
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref('')
const items = ref<any[]>([])
const docs = ref([
  {
    data: getPTOptions('AutoComplete'),
    key: 'AutoComplete',
  },
])

function search(event: any) {
  const _items = [
    ...Array(10).keys(),
  ]
  items.value = event.query
    ? [
        ...Array(10).keys(),
      ].map(item => `${event.query}-${item}`)
    : _items
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <AutoComplete v-model="value" dropdown :suggestions="items" append-to="self" @complete="search" />
  </DocPTViewer>
</template>
