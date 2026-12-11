<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      checked: false,
      docs: [
        {
          data: getPTOptions('ToggleButton'),
          key: 'ToggleButton',
        },
      ],
    }
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <ToggleButton v-model="checked" on-icon="pi pi-check" off-icon="pi pi-times" class="w-full sm:w-40" />
  </DocPTViewer>
</template>
