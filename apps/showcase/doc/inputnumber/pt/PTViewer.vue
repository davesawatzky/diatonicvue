<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      value: 20,
      docs: [
        {
          data: getPTOptions('InputNumber'),
          key: 'InputNumber',
        },
      ],
    }
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <InputNumber v-model="value" input-id="stacked-buttons" show-buttons mode="currency" currency="USD" />
  </DocPTViewer>
</template>
