<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      date: null,
      docs: [
        {
          data: getPTOptions('DatePicker'),
          key: 'DatePicker',
        },
      ],
    }
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <DatePicker v-model="date" show-icon fluid icon-display="input" />
  </DocPTViewer>
</template>
