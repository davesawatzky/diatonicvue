<script>
export default {
  data() {
    return {
      items: [
        {
          label: 'Update',
          command: () => {
            this.$toast.add({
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
            this.$toast.add({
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
      ],
      code: {
        basic: `
<SplitButton label="Save" :model="items" @click="save"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="secondary"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="success"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="info"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="warn"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="help"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="danger"></SplitButton>
<SplitButton label="Save" :model="items" @click="save" severity="contrast"></SplitButton>
`,
        options: `
<template>
    <div class="card flex justify-center flex-wrap gap-4">
        <Toast />
        <SplitButton label="Save" :model="items" @click="save"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="secondary"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="success"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="info"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="warn"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="help"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="danger"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="contrast"></SplitButton>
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
            this.$toast.add({ severity: 'info', summary: 'Success', detail: 'Data Saved', life: 3000 });
        }
    }
}
<\/script>
`,
        composition: `
<template>
    <div class="card flex justify-center flex-wrap gap-4">
        <Toast />
        <SplitButton label="Save" :model="items" @click="save"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="secondary"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="success"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="info"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="warn"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="help"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="danger"></SplitButton>
        <SplitButton label="Save" :model="items" @click="save" severity="contrast"></SplitButton>
    </div>
</template>

<script setup>
import { useToast } from "primevue/usetoast";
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
      },
    }
  },
  methods: {
    save() {
      this.$toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Data Saved',
        life: 3000,
      })
    },
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>The <i>severity</i> property defines the variant of a button.</p>
  </DocSectionText>
  <div class="card flex justify-center flex-wrap gap-4">
    <SplitButton label="Save" :model="items" @click="save" />
    <SplitButton label="Save" :model="items" severity="secondary" @click="save" />
    <SplitButton label="Save" :model="items" severity="success" @click="save" />
    <SplitButton label="Save" :model="items" severity="info" @click="save" />
    <SplitButton label="Save" :model="items" severity="warn" @click="save" />
    <SplitButton label="Save" :model="items" severity="help" @click="save" />
    <SplitButton label="Save" :model="items" severity="danger" @click="save" />
    <SplitButton label="Save" :model="items" severity="contrast" @click="save" />
  </div>
  <DocSectionCode :code="code" />
</template>
