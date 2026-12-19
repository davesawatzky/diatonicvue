<script setup lang="ts">
import { ref } from 'vue'

const code = ref({
  basic: `
<Tag icon="di di-user" value="Primary"></Tag>
<Tag icon="di di-search" severity="secondary" value="Secondary"></Tag>
<Tag icon="di di-check" severity="success" value="Success"></Tag>
<Tag icon="di di-info-circle" severity="info" value="Info"></Tag>
<Tag icon="di di-exclamation-triangle" severity="warn" value="Warn"></Tag>
<Tag icon="di di-times" severity="danger" value="Danger"></Tag>
<Tag icon="di di-cog" severity="contrast" value="Contrast"></Tag>
`,
  options: `
<template>
    <div class="card flex flex-wrap justify-center gap-2">
        <Tag icon="di di-user" value="Primary"></Tag>
        <Tag icon="di di-search" severity="secondary" value="Secondary"></Tag>
        <Tag icon="di di-check" severity="success" value="Success"></Tag>
        <Tag icon="di di-info-circle" severity="info" value="Info"></Tag>
        <Tag icon="di di-exclamation-triangle" severity="warn" value="Warn"></Tag>
        <Tag icon="di di-times" severity="danger" value="Danger"></Tag>
        <Tag icon="di di-cog" severity="contrast" value="Contrast"></Tag>
    </div>
</template>

<script>

<\/script>
`,
  composition: `
<template>
    <div class="card flex flex-wrap justify-center gap-2">
        <Tag icon="di di-user" value="Primary"></Tag>
        <Tag icon="di di-check" severity="success" value="Success"></Tag>
        <Tag icon="di di-search" severity="secondary" value="Secondary"></Tag>
        <Tag icon="di di-info-circle" severity="info" value="Info"></Tag>
        <Tag icon="di di-exclamation-triangle" severity="warn" value="Warn"></Tag>
        <Tag icon="di di-times" severity="danger" value="Danger"></Tag>
        <Tag icon="di di-cog" severity="contrast" value="Contrast"></Tag>
    </div>
</template>

<script setup>

<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>A font icon next to the value can be displayed with the <i>icon</i> property.</p>
  </DocSectionText>
  <div class="card flex flex-wrap justify-center gap-2">
    <Tag icon="di di-user" value="Primary" />
    <Tag icon="di di-search" severity="secondary" value="Secondary" />
    <Tag icon="di di-check" severity="success" value="Success" />
    <Tag icon="di di-info-circle" severity="info" value="Info" />
    <Tag icon="di di-exclamation-triangle" severity="warn" value="Warn" />
    <Tag icon="di di-times" severity="danger" value="Danger" />
    <Tag icon="di di-cog" severity="contrast" value="Contrast" />
  </div>
  <DocSectionCode :code="code" />
</template>
