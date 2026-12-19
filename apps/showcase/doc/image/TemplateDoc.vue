<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Image alt="Image" preview>
    <template #previewicon>
        <i class="di di-search"></i>
    </template>
    <template #image>
        <img src="/thumbnail.jpg" alt="image" />
    </template>
    <template #preview="slotProps">
        <img src="/image.jpg" alt="preview" :style="slotProps.style" @click="slotProps.onClick" />
    </template>
</Image>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Image alt="Image" preview>
            <template #previewicon>
                <i class="di di-search"></i>
            </template>
            <template #image>
                <img src="https://picsum.photos/seed/galleria-galleria11/800/600" alt="image" width="250" />
            </template>
            <template #preview="slotProps">
                <img src="https://picsum.photos/seed/galleria-galleria11/800/600" alt="preview" :style="slotProps.style" @click="slotProps.onClick" />
            </template>
        </Image>
    </div>
</template>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Image alt="Image" preview>
            <template #previewicon>
                <i class="di di-search"></i>
            </template>
            <template #image>
                <img src="https://picsum.photos/seed/galleria-galleria11/800/600" alt="image" width="250" />
            </template>
            <template #preview="slotProps">
                <img src="https://picsum.photos/seed/galleria-galleria11/800/600" alt="preview" :style="slotProps.style" @click="slotProps.onClick" />
            </template>
        </Image>
    </div>
</template>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      An eye icon is displayed by default when the image is hovered in preview mode, use the <i>previewicon</i> slot for custom content. In addition, the <i>image</i> and <i>preview</i> slots are available to define the thumbnail and detailed
      image respectively.
    </p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Image alt="Image" preview>
      <template #previewicon>
        <i class="di di-search" />
      </template>
      <template #image>
        <img src="https://picsum.photos/seed/galleria-galleria11/800/600" alt="image" width="250">
      </template>
      <template #preview="slotProps">
        <img src="https://picsum.photos/seed/galleria-galleria11/800/600" alt="preview" :style="slotProps.style" @click="slotProps.previewCallback">
      </template>
    </Image>
  </div>
  <DocSectionCode :code="code" />
</template>
