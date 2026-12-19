<script setup lang="ts">
import { ref } from 'vue'
import Chip from '@/volt/Chip.vue'

const code = ref(`
<template>
    <div class="card flex flex-wrap gap-2">
        <Chip label="Amy Elsner" image="https://picsum.photos/seed/avatar-amyelsner/128/128" />
        <Chip label="Asiya Javayant" image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" />
        <Chip label="Onyama Limba" image="https://picsum.photos/seed/avatar-onyamalimba/128/128" />
        <Chip label="Xuxue Feng" image="https://picsum.photos/seed/avatar-xuxuefeng/128/128" removable />
    </div>
</template>

<script setup lang="ts">
import Chip from '@/volt/Chip.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>image</i> property is used to display an image like an avatar.</p>
  </DocSectionText>
  <div class="card flex flex-wrap gap-2">
    <Chip label="Amy Elsner" image="https://picsum.photos/seed/avatar-amyelsner/128/128" />
    <Chip label="Asiya Javayant" image="https://picsum.photos/seed/avatar-asiyajavayant/128/128" />
    <Chip label="Onyama Limba" image="https://picsum.photos/seed/avatar-onyamalimba/128/128" />
    <Chip label="Xuxue Feng" image="https://picsum.photos/seed/avatar-xuxuefeng/128/128" removable />
  </div>
  <DocSectionCode :code="code" />
</template>
