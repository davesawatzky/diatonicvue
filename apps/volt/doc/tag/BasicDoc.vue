<script setup lang="ts">
import { ref } from 'vue'
import Tag from '@/volt/Tag.vue'

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Tag value="New"></Tag>
    </div>
</template>

<script setup lang="ts">
import Tag from '@/volt/Tag.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Label of the tag is defined with the <i>value</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Tag value="New" />
  </div>
  <DocSectionCode :code="code" />
</template>
