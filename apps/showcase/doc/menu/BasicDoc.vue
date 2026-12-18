<script setup lang="ts">
import { ref } from 'vue'

const items = ref([
  {
    label: 'New',
    icon: 'di di-plus',
  },
  {
    label: 'Search',
    icon: 'di di-search',
  },
])
const code = ref({
  basic: `
<Menu :model="items" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                { label: 'New', icon: 'di di-plus' },
                { label: 'Search', icon: 'di di-search' }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const items = ref([
    { label: 'New', icon: 'di di-plus' },
    { label: 'Search', icon: 'di di-search' }
]);
<\/script>
`,
})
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
