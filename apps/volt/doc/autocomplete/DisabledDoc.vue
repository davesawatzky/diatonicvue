<script setup lang="ts">
import { ref } from 'vue'
import AutoComplete from '@/volt/AutoComplete.vue'

const code = ref(`
<template>
    <div class="card flex justify-center">
        <AutoComplete disabled placeholder="Disabled" />
    </div>
</template>

<script setup lang="ts">
import AutoComplete from '@/volt/AutoComplete.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>disabled</i> is present, the element cannot be edited and focused.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <AutoComplete disabled placeholder="Disabled" />
  </div>
  <DocSectionCode :code="code" />
</template>
