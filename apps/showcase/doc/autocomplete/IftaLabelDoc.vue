<script setup lang="ts">
import type { AutoCompleteCompleteEvent } from 'diatonicvue/autocomplete'
import { ref } from 'vue'

const value = ref('')
const items = ref<string[]>([])
const code = ref({
  basic: `
<IftaLabel>
    <AutoComplete v-model="value" inputId="ac" :suggestions="items" @complete="search" variant="filled" />
    <label for="ac">Identifier</label>
</IftaLabel>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <IftaLabel>
            <AutoComplete v-model="value" inputId="ac" :suggestions="items" @complete="search" variant="filled" />
            <label for="ac">Identifier</label>
        </IftaLabel>
    </div>
</template>

<script>
export default {
    data() {
        return {
            value: '',
            items: []
        };
    },
    methods: {
        search(event) {
            this.items = [...Array(10).keys()].map((item) => event.query + '-' + item);
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <IftaLabel>
            <AutoComplete v-model="value" inputId="ac" :suggestions="items" @complete="search" variant="filled" />
            <label for="ac">Identifier</label>
        </IftaLabel>
    </div>
</template>

<script setup>
import { ref } from "vue";

const value = ref(null);
const items = ref([]);

const search = (event) => {
    items.value = [...Array(10).keys()].map((item) => event.query + '-' + item);
}
<\/script>
`,
})

function search(event: AutoCompleteCompleteEvent) {
  items.value = [
    ...Array(10).keys(),
  ].map(item => `${event.query}-${item}`)
}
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
      <AutoComplete v-model="value" input-id="ac" :suggestions="items" variant="filled" @complete="search" />
      <label for="ac">Identifier</label>
    </IftaLabel>
  </div>
  <DocSectionCode :code="code" />
</template>
