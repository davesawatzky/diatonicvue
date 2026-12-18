<script setup lang="ts">
import { ref } from 'vue'

const checked = ref(false)
const code = ref({
  basic: `
<ToggleSwitch v-model="checked">
    <template #handle="{ checked }">
        <i :class="['text-xs! di', { 'di-check': checked, 'di-times': !checked }]" />
    </template>
</ToggleSwitch>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <ToggleSwitch v-model="checked">
            <template #handle="{ checked }">
                <i :class="['text-xs! di', { 'di-check': checked, 'di-times': !checked }]" />
            </template>
        </ToggleSwitch>
    </div>
</template>

<script>
export default {
    data() {
        return {
            checked: false
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <ToggleSwitch v-model="checked">
            <template #handle="{ checked }">
                <i :class="['text-xs! di', { 'di-check': checked, 'di-times': !checked }]" />
            </template>
        </ToggleSwitch>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const checked = ref(false);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>handle</i> slot is available to display custom content.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <ToggleSwitch v-model="checked">
      <template #handle="{ checked }">
        <i class="text-xs! di" :class="[{ 'di-check': checked, 'di-times': !checked }]" />
      </template>
    </ToggleSwitch>
  </div>
  <DocSectionCode :code="code" />
</template>
