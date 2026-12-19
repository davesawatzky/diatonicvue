<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const toast = useToast()

const items = ref([
  {
    label: 'New',
    icon: 'di di-plus',
    command: () => {
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'File created',
        life: 3000,
      })
    },
  },
  {
    label: 'Search',
    icon: 'di di-search',
    command: () => {
      toast.add({
        severity: 'warn',
        summary: 'Search Completed',
        detail: 'No results found',
        life: 3000,
      })
    },
  },
])
const code = ref({
  basic: `
<Menu :model="items" />
<Toast />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
        <Toast />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'New',
                    icon: 'di di-plus',
                    command: () => {
                        this.$toast.add({ severity: 'success', summary: 'Success', detail: 'File created', life: 3000 });
                    }
                },
                {
                    label: 'Search',
                    icon: 'di di-search',
                    command: () => {
                        this.$toast.add({ severity: 'warn', summary: 'Search Completed', detail: 'No results found', life: 3000 });
                    }
                }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
        <Toast />
    </div>
</template>

<script setup>
import { ref } from "vue";
import { useToast } from "diatonicvue/usetoast";

const toast = useToast();

const items = ref([
    {
        label: 'New',
        icon: 'di di-plus',
        command: () => {
            toast.add({ severity: 'success', summary: 'Success', detail: 'File created', life: 3000 });
        }
    },
    {
        label: 'Search',
        icon: 'di di-search',
        command: () => {
            toast.add({ severity: 'warn', summary: 'Search Completed', detail: 'No results found', life: 3000 });
        }
    }
]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>command</i> property defines the callback to run when an item is activated by click or a key event.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Menu :model="items" />
  </div>
  <DocSectionCode :code="code" />
</template>
