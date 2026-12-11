<script>
export default {
  data() {
    return {
      checked: false,
      code: {
        basic: `
<ToggleButton v-model="checked" onLabel="On" offLabel="Off" />
`,
        options: `
<template>
    <div class="card">
        <ToggleButton v-model="checked" fluid onLabel="On" offLabel="Off" />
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
    <div class="card">
        <ToggleButton v-model="checked" fluid onLabel="On" offLabel="Off" />
    </div>
</template>

<script setup>
import { ref } from 'vue';

const checked = ref(false);
<\/script>
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>fluid</i> prop makes the component take up the full width of its container when set to true.</p>
  </DocSectionText>
  <div class="card">
    <ToggleButton v-model="checked" fluid on-label="On" off-label="Off" />
  </div>
  <DocSectionCode :code="code" />
</template>
