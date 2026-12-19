<script setup lang="ts">
import type { Photo } from '@/service/PhotoService'
import { ref } from 'vue'
import { PhotoService } from '@/service/PhotoService'

const images = ref<Photo[]>([])
const code = ref({
  basic: `
<Galleria :value="images" :numVisible="5" containerStyle="max-width: 640px" :showThumbnails="false"
    :showIndicators="true" :changeItemOnIndicatorHover="true" :showIndicatorsOnItem="true" indicatorsPosition="left">
    <template #item="slotProps">
        <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%; display: block" />
    </template>
    <template #indicator="{ index }">
        <span style="color: '#ffffff', cursor: pointer">{{ index + 1 }}</span>
    </template>
</Galleria>
`,
  options: `
<template>
    <div class="card">
        <Galleria :value="images" :numVisible="5" containerStyle="max-width: 640px" :showThumbnails="false"
            :showIndicators="true" :changeItemOnIndicatorHover="true" :showIndicatorsOnItem="true" indicatorsPosition="left">
            <template #item="slotProps">
                <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%; display: block" />
            </template>
            <template #indicator="{ index }">
                <span style="color: '#ffffff', cursor: pointer">{{ index + 1 }}</span>
            </template>
        </Galleria>
    </div>
</template>

<script>
import { PhotoService } from '@/service/PhotoService';

export default {
    data() {
        return {
            images: null
        };
    },
    mounted() {
        PhotoService.getImages().then((data) => (this.images = data));
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <Galleria :value="images" :numVisible="5" containerStyle="max-width: 640px" :showThumbnails="false"
            :showIndicators="true" :changeItemOnIndicatorHover="true" :showIndicatorsOnItem="true" indicatorsPosition="left">
            <template #item="slotProps">
                <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%; display: block" />
            </template>
            <template #indicator="{ index }">
                <span style="color: '#ffffff', cursor: pointer">{{ index + 1 }}</span>
            </template>
        </Galleria>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { PhotoService } from '@/service/PhotoService';

onMounted(() => {
    PhotoService.getImages().then((data) => (images.value = data));
});

const images = ref();
<\/script>
`,
  data: `
/* PhotoService */
{
    itemImageSrc: 'https://picsum.photos/seed/galleria-galleria1/800/600',
    thumbnailImageSrc: 'https://picsum.photos/seed/galleria-galleria1/120/90',
    alt: 'Description for Image 1',
    title: 'Title 1'
},
...
        `,
})

function loadDemoData() {
  PhotoService.getImages().then(data => images.value = data)
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Indicator content can be customized with the <i>indicator</i> property that takes an index as a parameter and expects content.</p>
  </DocSectionText>
  <DeferredDemo @load="loadDemoData">
    <div class="card">
      <Galleria :value="images" :num-visible="5" container-style="max-width: 640px" :show-thumbnails="false" :show-indicators="true" :change-item-on-indicator-hover="true" :show-indicators-on-item="true" indicators-position="left">
        <template #item="slotProps">
          <img :src="slotProps.item.itemImageSrc" :alt="slotProps.item.alt" style="width: 100%; display: block">
        </template>
        <template #indicator="{ index }">
          <span style="color: #ffffff; cursor: pointer">{{ index + 1 }}</span>
        </template>
      </Galleria>
    </div>
  </DeferredDemo>
  <DocSectionCode :code="code" :service="['PhotoService']" />
</template>
