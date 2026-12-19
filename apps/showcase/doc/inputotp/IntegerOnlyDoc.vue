<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string | undefined>(undefined)
const code = ref({
  basic: `
<InputOtp v-model="value" integerOnly />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <InputOtp v-model="value" integerOnly />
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
        <InputOtp v-model="value" integerOnly />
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
    <p>When <i>integerOnly</i> is present, only integers can be accepted as input.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <InputOtp v-model="value" integer-only />
  </div>
  <DocSectionCode :code="code" />
</template>
