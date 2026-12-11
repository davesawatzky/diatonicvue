<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      value: '',
      items: [],
      docs: [
        {
          data: getPTOptions('AutoComplete'),
          key: 'AutoComplete',
        },
      ],
    }
  },
  methods: {
    search(event) {
      const _items = [
        ...Array(10).keys(),
      ]

      this.items = event.query
        ? [
            ...Array(10).keys(),
          ].map(item => `${event.query}-${item}`)
        : _items
    },
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <AutoComplete v-model="value" dropdown :suggestions="items" append-to="self" @complete="search" />
  </DocPTViewer>
</template>
