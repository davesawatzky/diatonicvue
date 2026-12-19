<script setup lang="ts">
import { ref } from 'vue'

const value = ref(0)
const code = ref({
  basic: `
<Knob v-model="value" :size="150" readonly />
<div class="flex gap-2">
    <Button icon="di di-plus" @click="value++" :disabled="value >= 100" />
    <Button icon="di di-minus" @click="value--" :disabled="value <= 0" />
</div>
`,
  options: `
<template>
    <div class="card flex flex-col items-center gap-2">
        <Knob v-model="value" :size="150" readonly />
        <div class="flex gap-2">
            <Button icon="di di-plus" @click="value++" :disabled="value >= 100" />
            <Button icon="di di-minus" @click="value--" :disabled="value <= 0" />
        </div>
    </div>
</template>

<script>
export default {
  data() {
      return {
          value: 0
      }
  }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex flex-col items-center gap-2">
        <Knob v-model="value" :size="150" readonly />
        <div class="flex gap-2">
            <Button icon="di di-plus" @click="value++" :disabled="value >= 100" />
            <Button icon="di di-minus" @click="value--" :disabled="value <= 0" />
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const value = ref(0);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Knob can be controlled with custom controls as well.</p>
  </DocSectionText>
  <div class="card flex flex-col items-center gap-2">
    <Knob v-model="value" :size="150" readonly />
    <div class="flex gap-2">
      <Button icon="di di-plus" :disabled="value >= 100" @click="value++" />
      <Button icon="di di-minus" :disabled="value <= 0" @click="value--" />
    </div>
  </div>
  <DocSectionCode :code="code" />
</template>
