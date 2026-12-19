<script setup lang="ts">
import type ContextMenu from 'diatonicvue/contextmenu'
import { ref, useTemplateRef } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'

const items = ref([
  {
    label: 'Copy',
    icon: 'di di-copy',
  },
  {
    label: 'Rename',
    icon: 'di di-file-edit',
  },
])
const docs = ref([
  {
    data: getPTOptions('ContextMenu'),
    key: 'ContextMenu',
  },
])
const menu = useTemplateRef<InstanceType<typeof ContextMenu>>('menu')

function onImageRightClick(event: MouseEvent) {
  menu.value?.show(event)
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <img id="logo" alt="Logo" src="https://picsum.photos/seed/nature-nature2/800/600" class="w-full md:w-[20rem] rounded shadow-lg" aria-haspopup="true" @contextmenu="onImageRightClick">
    <ContextMenu ref="menu" append-to="#logo" :model="items" />
  </DocPTViewer>
</template>
