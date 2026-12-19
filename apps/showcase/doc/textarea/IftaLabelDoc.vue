<script setup lang="ts">
import { ref } from 'vue'

const value = ref(null)
const code = ref({
  basic: `
<IftaLabel>
    <Textarea id="description" v-model="value" rows="5" cols="30" style="resize: none" />
    <label for="description">Description</label>
</IftaLabel>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <IftaLabel>
            <Textarea id="description" v-model="value" rows="5" cols="30" style="resize: none" />
            <label for="description">Description</label>
        </IftaLabel>
    </div>
</template>

<script>
export default {
    data() {
        return {
            value: null
        }
    }
}
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <IftaLabel>
            <Textarea id="description" v-model="value" rows="5" cols="30" style="resize: none" />
            <label for="description">Description</label>
        </IftaLabel>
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
    <p>
      IftaLabel is used to create infield top aligned labels. Visit <DiatonicVueNuxtLink to="/iftalabel">
        IftaLabel
      </DiatonicVueNuxtLink> documentation for more information.
    </p>
  </DocSectionText>
  <div class="card flex justify-center">
    <IftaLabel>
      <Textarea id="description" v-model="value" rows="5" cols="30" style="resize: none" />
      <label for="description">Description</label>
    </IftaLabel>
  </div>
  <DocSectionCode :code="code" />
</template>
