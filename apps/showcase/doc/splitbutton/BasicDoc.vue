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
<SplitButton label="Save" @click="save" :model="items" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Toast />
        <SplitButton label="Save" @click="save" :model="items" />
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
                { label: 'Upload', to: '/fileupload' }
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
        <SplitButton label="Save" @click="save" :model="items" />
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
    <p>SplitButton has a default command button and a collection of additional options defined by the <i>model</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <SplitButton label="Save" :model="items" @click="save" />
  </div>
  <DocSectionCode :code="code" />
</template>
