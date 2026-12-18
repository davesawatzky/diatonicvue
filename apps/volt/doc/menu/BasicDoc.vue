<script setup lang="ts">
import { ref } from 'vue'
import Menu from '@/volt/Menu.vue'

const items = ref([
  { label: 'New', icon: 'di di-plus' },
  { label: 'Search', icon: 'di di-search' },
])

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
    </div>
</template>

<script setup lang="ts">
import Menu from '@/volt/Menu.vue';
import { ref } from 'vue';

const items = ref([
    { label: 'New', icon: 'di di-plus' },
    { label: 'Search', icon: 'di di-search' }
]);
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Menu requires a collection of menuitems as its <i>model</i>.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Menu :model="items" />
  </div>
  <DocSectionCode :code="code" />
</template>
