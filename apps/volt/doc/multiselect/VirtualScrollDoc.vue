<script setup lang="ts">
import type { MultiSelectAllChangeEvent, MultiSelectChangeEvent } from 'diatonicvue/multiselect'
import { ref } from 'vue'
import MultiSelect from '@/volt/MultiSelect.vue'

const selectedItems = ref()
const selectAll = ref(false)
const items = ref(Array.from({ length: 100000 }, (_, i) => ({ label: `Item #${i}`, value: i })))

function onSelectAllChange(event: MultiSelectAllChangeEvent) {
  selectedItems.value = event.checked
    ? items.value.map(item => item.value)
    : []
  selectAll.value = event.checked
}
function onChange(event: MultiSelectChangeEvent) {
  // optionValue="value" — the change event carries the selected values array.
  selectAll.value = (event.value as number[]).length === items.value.length
}

const code = ref(`
<template>
    <div class="card flex justify-center">
        <MultiSelect
            v-model="selectedItems"
            :options="items"
            :maxSelectedLabels="3"
            :selectAll="selectAll"
            @selectall-change="onSelectAllChange($event)"
            @change="onChange($event)"
            optionLabel="label"
            optionValue="value"
            :virtualScrollerOptions="{ itemSize: 44 }"
            placeholder="Select Item"
            class="w-full md:w-80"
        />
    </div>
</template>

<script setup lang="ts">
import MultiSelect from '@/volt/MultiSelect.vue';
import { ref } from 'vue';

const selectedItems = ref();
const selectAll = ref(false);
const items = ref(Array.from({ length: 100000 }, (_, i) => ({ label: \`Item #\${i}\`, value: i })));

const onSelectAllChange = (event) => {
    selectedItems.value = event.checked ? items.value.map((item) => item.value) : [];
    selectAll.value = event.checked;
};
const onChange = (event) => {
    selectAll.value = event.value.length === items.value.length;
}
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>
      VirtualScroller is used to render a long list of options efficiently like 100K records in this demo. The configuration is done with <i>virtualScrollerOptions</i> property, refer to the
      <a href="https://diatonicvue.org/virtualscroller" target="_blank" rel="noopener noreferrer">VirtualScroller</a> for more information about the available options as it is used internally by MultiSelect.
    </p>
  </DocSectionText>
  <div class="card flex justify-center">
    <MultiSelect
      v-model="selectedItems"
      :options="items"
      :max-selected-labels="3"
      :select-all="selectAll"
      option-label="label"
      option-value="value"
      :virtual-scroller-options="{ itemSize: 44 }"
      placeholder="Select Item"
      class="w-full md:w-80"
      @selectall-change="onSelectAllChange($event)"
      @change="onChange($event)"
    />
  </div>
  <DocSectionCode :code="code" />
</template>
