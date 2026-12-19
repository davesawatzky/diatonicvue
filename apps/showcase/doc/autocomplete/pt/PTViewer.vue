<script setup lang="ts">
import type { AutoCompleteCompleteEvent } from 'diatonicvue/autocomplete'
import { ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const value = ref('')
const items = ref<Array<string | number>>([])
const docs = ref([
  {
    data: getPTOptions('AutoComplete'),
    key: 'AutoComplete',
  },
])

function search(event: AutoCompleteCompleteEvent) {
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
