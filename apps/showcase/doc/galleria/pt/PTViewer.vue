<script setup lang="ts">
import type { Photo } from '@/service/PhotoService'
import { onMounted, ref } from 'vue'
import { getPTOptions } from '@/components/doc/helpers'
import { PhotoService } from '@/service/PhotoService'

const images = ref<Photo[]>([])
const responsiveOptions = ref([
  {
    breakpoint: '1300px',
    numVisible: 4,
  },
  {
    breakpoint: '575px',
    numVisible: 1,
  },
])
const docs = ref([
  {
    data: getPTOptions('Galleria'),
    key: 'Galleria',
  },
])

onMounted(() => {
  PhotoService.getImages().then(data => images.value = data)
})
</script>

<template>
  <DocPTViewer :docs="docs">
    <Galleria :value="images" :responsive-options="responsiveOptions" show-item-navigators :num-visible="5" container-style="max-width: 640px">
      <template #item="slotProps">
        <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%">
      </template>
      <template #thumbnail="slotProps">
        <img :src="slotProps.item.thumbnailImageSrc" :alt="slotProps.item.alt">
      </template>
    </Galleria>
  </DocPTViewer>
</template>
