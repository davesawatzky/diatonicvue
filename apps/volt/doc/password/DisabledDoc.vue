<script setup lang="ts">
import { ref } from 'vue'
import Password from '@/volt/Password.vue'

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Password disabled placeholder="Disabled" />
    </div>
</template>

<script setup lang="ts">
import Password from '@/volt/Password.vue';
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>When <i>disabled</i> is present, the element cannot be edited and focused.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Password disabled placeholder="Disabled" />
  </div>
  <DocSectionCode :code="code" />
</template>
