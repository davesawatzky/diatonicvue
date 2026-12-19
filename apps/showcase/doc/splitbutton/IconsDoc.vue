<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const toast = useToast()

const items = ref([
  {
    label: 'Update',
    icon: 'di di-refresh',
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
    icon: 'di di-times',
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
    icon: 'di di-power-off',
    command: () => {
      window.location.href = 'https://vuejs.org/'
    },
  },
])
const code = ref({
  basic: `
<SplitButton label="Save" icon="di di-check" dropdownIcon="di di-cog" @click="save" :model="items" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Toast />
        <SplitButton label="Save" icon="di di-check" dropdownIcon="di di-cog" @click="save" :model="items" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Update',
                    icon: 'di di-refresh',
                    command: () => {
                        this.$toast.add({ severity: 'success', summary: 'Updated', detail: 'Data Updated', life: 3000 });
                    }
                },
                {
                    label: 'Delete',
                    icon: 'di di-times',
                    command: () => {
                        this.$toast.add({ severity: 'warn', summary: 'Delete', detail: 'Data Deleted', life: 3000 });
                    }
                },
                {
                    separator: true
                },
                {
                    label: 'Quit',
                    icon: 'di di-power-off',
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
    <div class="card flex justify-center">
        <Toast />
        <SplitButton label="Save" icon="di di-check" dropdownIcon="di di-cog" @click="save" :model="items" />
    </div>
</template>

<script setup>
import { useToast } from "diatonicvue/usetoast";
const toast = useToast();

const items = [
    {
        label: 'Update',
        icon: 'di di-refresh',
        command: () => {
            toast.add({ severity: 'success', summary: 'Updated', detail: 'Data Updated', life: 3000 });
        }
    },
    {
        label: 'Delete',
        icon: 'di di-times',
        command: () => {
            toast.add({ severity: 'warn', summary: 'Delete', detail: 'Data Deleted', life: 3000 });
        }
    },
    {
        separator: true
    },
    {
        label: 'Quit',
        icon: 'di di-power-off',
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

function save() {
  toast.add({
    severity: 'success',
    summary: 'Success',
    detail: 'Data Saved',
    life: 3000,
  })
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The buttons and menuitems have support to display icons.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <SplitButton label="Save" icon="di di-check" dropdown-icon="di di-cog" :model="items" @click="save" />
  </div>
  <DocSectionCode :code="code" />
</template>
