<script setup lang="ts">
import { ref } from 'vue'

const value = ref<number | undefined>(undefined)
const code = ref({
  basic: `
<Rating v-model="value" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Rating v-model="value" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            value: null
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Rating v-model="value" />
    </div>
</template>

<script setup>
import { ref } from 'vue';

const value = ref(null);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Rating is used with the <i>v-model</i> property for two-way value binding.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Rating v-model="value" />
  </div>
  <DocSectionCode :code="code" />
</template>
