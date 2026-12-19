<script setup lang="ts">
import { ref } from 'vue'
import Tag from '@/volt/Tag.vue'

const code = ref(`
<template>
    <div class="card flex flex-wrap justify-center gap-2">
        <Tag value="Primary"></Tag>
        <Tag severity="secondary" value="Secondary"></Tag>
        <Tag severity="success" value="Success"></Tag>
        <Tag severity="info" value="Info"></Tag>
        <Tag severity="warn" value="Warn"></Tag>
        <Tag severity="danger" value="Danger"></Tag>
        <Tag severity="contrast" value="Contrast"></Tag>
    </div>
</template>

<script setup lang="ts">
import Tag from '@/volt/Tag.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Severity defines the variant of a tag.</p>
  </DocSectionText>
  <div class="card flex flex-wrap justify-center gap-2">
    <Tag value="Primary" />
    <Tag severity="secondary" value="Secondary" />
    <Tag severity="success" value="Success" />
    <Tag severity="info" value="Info" />
    <Tag severity="warn" value="Warn" />
    <Tag severity="danger" value="Danger" />
    <Tag severity="contrast" value="Contrast" />
  </div>
  <DocSectionCode :code="code" />
</template>
