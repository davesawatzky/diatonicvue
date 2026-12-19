<script setup lang="ts">
import { ref } from 'vue'

const value = ref([
  {
    label: 'Apps',
    color: '#34d399',
    value: 16,
    icon: 'di di-table',
  },
  {
    label: 'Messages',
    color: '#fbbf24',
    value: 8,
    icon: 'di di-inbox',
  },
  {
    label: 'Media',
    color: '#60a5fa',
    value: 24,
    icon: 'di di-image',
  },
  {
    label: 'System',
    color: '#c084fc',
    value: 10,
    icon: 'di di-cog',
  },
])
const code = ref({
  basic: `
<MeterGroup :value="value" />
`,
  options: `
<template>
    <div class="card">
        <MeterGroup :value="value" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            value: [
                { label: 'Apps', color: '#34d399', value: 16, icon: 'di di-table' },
                { label: 'Messages', color: '#fbbf24', value: 8, icon: 'di di-inbox' },
                { label: 'Media', color: '#60a5fa', value: 24, icon: 'di di-image' },
                { label: 'System', color: '#c084fc', value: 10, icon: 'di di-cog' }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <MeterGroup :value="value" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const value = ref([
    { label: 'Apps', color: '#34d399', value: 16, icon: 'di di-table' },
    { label: 'Messages', color: '#fbbf24', value: 8, icon: 'di di-inbox' },
    { label: 'Media', color: '#60a5fa', value: 24, icon: 'di di-image' },
    { label: 'System', color: '#c084fc', value: 10, icon: 'di di-cog' }
]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Icons can be displayed next to the labels instead of the default marker.</p>
  </DocSectionText>
  <div class="card">
    <MeterGroup :value="value" />
  </div>
  <DocSectionCode :code="code" />
</template>
