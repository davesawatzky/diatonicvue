<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      items: [
        { label: 'Copy', icon: 'pi pi-copy' },
        { label: 'Rename', icon: 'pi pi-file-edit' },
      ],
      docs: [
        {
          data: getPTOptions('ContextMenu'),
          key: 'ContextMenu',
        },
      ],
    }
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <img id="logo" alt="Logo" src="https://primefaces.org/cdn/primevue/images/nature/nature2.jpg" class="w-full md:w-[20rem] rounded shadow-lg" aria-haspopup="true" @contextmenu="onImageRightClick">
    <ContextMenu ref="menu" append-to="#logo" :model="items" />
  </DocPTViewer>
</template>
