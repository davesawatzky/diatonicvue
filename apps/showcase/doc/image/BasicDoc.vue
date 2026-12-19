<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Image src="/image.jpg" alt="Image" width="250" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Image src="https://picsum.photos/seed/galleria-galleria10/800/600" alt="Image" width="250" />
    </div>
</template>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Image src="https://picsum.photos/seed/galleria-galleria10/800/600" alt="Image" width="250" />
    </div>
</template>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Image is used similar to the standard <i>img</i> element.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Image src="https://picsum.photos/seed/galleria-galleria10/800/600" alt="Image" width="250" />
  </div>
  <DocSectionCode :code="code" />
</template>
