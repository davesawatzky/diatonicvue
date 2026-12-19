<script setup lang="ts">
import { ref } from 'vue'

const checked = ref(false)
const code = ref({
  basic: `
<ToggleButton v-model="checked" disabled onIcon="di di-check" offIcon="di di-times"
    class="w-full sm:w-40" aria-label="Confirmation" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <ToggleButton v-model="checked" disabled onIcon="di di-check" offIcon="di di-times"
            class="w-full sm:w-40" aria-label="Confirmation" />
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
        <ToggleButton v-model="checked" disabled onIcon="di di-check" offIcon="di di-times"
            class="w-full sm:w-40" aria-label="Confirmation" />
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
    <p>When <i>disabled</i> is present, the element cannot be edited and focused.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <ToggleButton v-model="checked" disabled on-icon="di di-check" off-icon="di di-times" class="w-full sm:w-40" aria-label="Confirmation" />
  </div>
  <DocSectionCode :code="code" />
</template>
