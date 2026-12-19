<script setup lang="ts">
import type { VirtualScrollerLazyEvent } from 'diatonicvue/virtualscroller'
import { ref } from 'vue'

const selectedItem = ref(null)
const items = ref(Array.from({
  length: 100000,
}))
const loading = ref(false)
const code = ref({
  basic: `
<Select v-model="selectedItem" :options="items" optionLabel="label" optionValue="value" class="w-full md:w-56"
    :virtualScrollerOptions="{ lazy: true, onLazyLoad: onLazyLoad, itemSize: 38, showLoader: true, loading: loading, delay: 250 }" placeholder="Select Item" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Select v-model="selectedItem" :options="items" optionLabel="label" optionValue="value" class="w-full md:w-56"
            :virtualScrollerOptions="{ lazy: true, onLazyLoad: onLazyLoad, itemSize: 38, showLoader: true, loading: loading, delay: 250 }" placeholder="Select Item" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            selectedItem: null,
            items: Array.from({ length: 100000 }),
            loading: false
        };
    },
    loadLazyTimeout: null,
    methods: {
        onLazyLoad(event) {
            this.loading = true;

            if (this.loadLazyTimeout) {
                clearTimeout(this.loadLazyTimeout);
            }

            //imitate delay of a backend call
            this.loadLazyTimeout = setTimeout(() => {
                const { first, last } = event;
                const _items = [...this.items];

                for (let i = first; i < last; i++) {
                    _items[i] = { label: \`Item #\${i}\`, value: i };
                }

                this.items = _items;
                this.loading = false;
            }, Math.random() * 1000 + 250);
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Select v-model="selectedItem" :options="items" optionLabel="label" optionValue="value" class="w-full md:w-56"
            :virtualScrollerOptions="{ lazy: true, onLazyLoad: onLazyLoad, itemSize: 38, showLoader: true, loading: loading, delay: 250 }" placeholder="Select Item" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const selectedItem = ref();
const items = ref(Array.from({ length: 100000 }));
const loading = ref(false);
const loadLazyTimeout = ref();
const onLazyLoad = (event) => {
    loading.value = true;

    if (loadLazyTimeout.value) {
        clearTimeout(loadLazyTimeout.value);
    }

    //imitate delay of a backend call
    loadLazyTimeout.value = setTimeout(() => {
        const { first, last } = event;
        const _items = [...items.value];

        for (let i = first; i < last; i++) {
            _items[i] = { label: \`Item #\${i}\`, value: i };
        }

        items.value = _items;
        loading.value = false;
    }, Math.random() * 1000 + 250);
}
<\/script>
`,
})

let loadLazyTimeout: ReturnType<typeof setTimeout> | undefined

function onLazyLoad(event: VirtualScrollerLazyEvent) {
  loading.value = true
  if (loadLazyTimeout) {
    clearTimeout(loadLazyTimeout)
  }

  // imitate delay of a backend call
  loadLazyTimeout = setTimeout(() => {
    const {
      first,
      last,
    } = event
    const newItems = [...items.value]
    for (let i = first; i < last; i++) {
      newItems[i] = {
        label: `Item #${i}`,
        value: i,
      }
    }
    items.value = newItems
    loading.value = false
  }, Math.random() * 1000 + 250)
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The virtual scrolling also supports dynamically loading items on demand.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Select
      v-model="selectedItem"
      :options="items"
      option-label="label"
      option-value="value"
      :virtual-scroller-options="{ lazy: true, onLazyLoad, itemSize: 38, showLoader: true, loading, delay: 250 }"
      placeholder="Select Item"
      class="w-full md:w-56"
    />
  </div>
  <DocSectionCode :code="code" />
</template>
