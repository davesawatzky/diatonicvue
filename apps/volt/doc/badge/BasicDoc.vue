<script setup lang="ts">
import { ref } from 'vue'
import Badge from '@/volt/Badge.vue'

const code = ref(`
<template>
    <div class="card flex justify-center gap-2">
        <Badge value="2"></Badge>
        <Badge>10</Badge>
    </div>
</template>

<script setup lang="ts">
import Badge from '@/volt/Badge.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Content to display is defined with the <i>value</i> property or the default slot.</p>
  </DocSectionText>
  <div class="card flex justify-center gap-2">
    <Badge value="2" />
    <Badge>10</Badge>
  </div>
  <DocSectionCode :code="code" />
</template>
