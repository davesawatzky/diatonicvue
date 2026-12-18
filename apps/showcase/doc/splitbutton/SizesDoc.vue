<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const toast = useToast()

const items = ref([
  {
    label: 'Update',
    command: () => {
      toast.add({
        severity: 'success',
        summary: 'Updated',
        detail: 'Data Updated',
        life: 3000,
      })
    },
  },
  {
    label: 'Delete',
    command: () => {
      toast.add({
        severity: 'warn',
        summary: 'Delete',
        detail: 'Data Deleted',
        life: 3000,
      })
    },
  },
  {
    separator: true,
  },
  {
    label: 'Quit',
    command: () => {
      window.location.href = 'https://vuejs.org/'
    },
  },
])
const code = ref({
  basic: `
<SplitButton label="Save" :model="items" icon="di di-plus" size="small"></SplitButton>
<SplitButton label="Save" :model="items" icon="di di-plus"></SplitButton>
<SplitButton label="Save" :model="items" icon="di di-plus" size="large"></SplitButton>
`,
  options: `
<template>
    <div class="card flex items-center justify-center flex-wrap gap-4">
        <Toast />
        <SplitButton label="Save" :model="items" icon="di di-plus" size="small"></SplitButton>
        <SplitButton label="Save" :model="items" icon="di di-plus"></SplitButton>
        <SplitButton label="Save" :model="items" icon="di di-plus" size="large"></SplitButton>
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Update',
                    command: () => {
                        this.$toast.add({ severity: 'success', summary: 'Updated', detail: 'Data Updated', life: 3000 });
                    }
                },
                {
                    label: 'Delete',
                    command: () => {
                        this.$toast.add({ severity: 'warn', summary: 'Delete', detail: 'Data Deleted', life: 3000 });
                    }
                },
                {
                    separator: true
                },
                {
                    label: 'Quit',
                    command: () => {
                        window.location.href = 'https://vuejs.org/';
                    }
                }
            ]
        };
    },
    methods: {
        save() {
            this.$toast.add({ severity: 'success', summary: 'Success', detail: 'Data Saved', life: 3000 });
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex items-center justify-center flex-wrap gap-4">
        <Toast />
        <SplitButton label="Save" :model="items" icon="di di-plus" size="small"></SplitButton>
        <SplitButton label="Save" :model="items" icon="di di-plus"></SplitButton>
        <SplitButton label="Save" :model="items" icon="di di-plus" size="large"></SplitButton>
    </div>
</template>

<script setup>
import { useToast } from "diatonicvue/usetoast";
const toast = useToast();

const items = [
    {
        label: 'Update',
        command: () => {
            toast.add({ severity: 'success', summary: 'Updated', detail: 'Data Updated', life: 3000 });
        }
    },
    {
        label: 'Delete',
        command: () => {
            toast.add({ severity: 'warn', summary: 'Delete', detail: 'Data Deleted', life: 3000 });
        }
    },
    {
        separator: true
    },
    {
        label: 'Quit',
        command: () => {
            window.location.href = 'https://vuejs.org/';
        }
    }
];

const save = () => {
    toast.add({ severity: 'success', summary: 'Success', detail: 'Data Saved', life: 3000 });
};
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>SplitButton provides <i>small</i> and <i>large</i> sizes as alternatives to the standard.</p>
  </DocSectionText>
  <div class="card flex items-center justify-center flex-wrap gap-4">
    <SplitButton label="Save" :model="items" icon="di di-plus" size="small" />
    <SplitButton label="Save" :model="items" icon="di di-plus" />
    <SplitButton label="Save" :model="items" icon="di di-plus" size="large" />
  </div>
  <DocSectionCode :code="code" />
</template>
