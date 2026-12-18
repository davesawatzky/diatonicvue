<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const toast = useToast()

const items = ref([
  {
    label: 'Files',
    icon: 'di di-file',
    items: [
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
            summary: 'Search Results',
            detail: 'No results found',
            life: 3000,
          })
        },
      },
      {
        label: 'Print',
        icon: 'di di-print',
        command: () => {
          toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No printer connected',
            life: 3000,
          })
        },
      },
    ],
  },
  {
    label: 'Sync',
    icon: 'di di-cloud',
    items: [
      {
        label: 'Import',
        icon: 'di di-cloud-download',
        command: () => {
          toast.add({
            severity: 'info',
            summary: 'Downloads',
            detail: 'Downloaded from cloud',
            life: 3000,
          })
        },
      },
      {
        label: 'Export',
        icon: 'di di-cloud-upload',
        command: () => {
          toast.add({
            severity: 'info',
            summary: 'Shared',
            detail: 'Exported to cloud',
            life: 3000,
          })
        },
      },
    ],
  },
  {
    label: 'Sign Out',
    icon: 'di di-sign-out',
    command: () => {
      toast.add({
        severity: 'info',
        summary: 'Signed out',
        detail: 'User logged out',
        life: 3000,
      })
    },
  },
])
const code = ref({
  basic: `
<PanelMenu :model="items" />
<Toast />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <PanelMenu :model="items" class="w-full md:w-80" />
        <Toast />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Files',
                    icon: 'di di-file',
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
                                this.$toast.add({ severity: 'warn', summary: 'Search Results', detail: 'No results found', life: 3000 });
                            }
                        },
                        {
                            label: 'Print',
                            icon: 'di di-print',
                            command: () => {
                                this.$toast.add({ severity: 'error', summary: 'Error', detail: 'No printer connected', life: 3000 });
                            }
                        }
                    ]
                },
                {
                    label: 'Sync',
                    icon: 'di di-cloud',
                    items: [
                        {
                            label: 'Import',
                            icon: 'di di-cloud-download',
                            command: () => {
                                this.$toast.add({ severity: 'info', summary: 'Downloads', detail: 'Downloaded from cloud', life: 3000 });
                            }
                        },
                        {
                            label: 'Export',
                            icon: 'di di-cloud-upload',
                            command: () => {
                                this.$toast.add({ severity: 'info', summary: 'Shared', detail: 'Exported to cloud', life: 3000 });
                            }
                        }
                    ]
                },
                {
                    label: 'Sign Out',
                    icon: 'di di-sign-out',
                    command: () => {
                        this.$toast.add({ severity: 'info', summary: 'Signed out', detail: 'User logged out', life: 3000 });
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
        <PanelMenu :model="items" class="w-full md:w-80" />
        <Toast />
    </div>
</template>

<script setup>
import { ref } from "vue";
import { useToast } from "diatonicvue/usetoast";

const toast = useToast();

const items = ref([
    {
        label: 'Files',
        icon: 'di di-file',
        items: [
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
                    toast.add({ severity: 'warn', summary: 'Search Results', detail: 'No results found', life: 3000 });
                }
            },
            {
                label: 'Print',
                icon: 'di di-print',
                command: () => {
                    toast.add({ severity: 'error', summary: 'Error', detail: 'No printer connected', life: 3000 });
                }
            }
        ]
    },
    {
        label: 'Sync',
        icon: 'di di-cloud',
        items: [
            {
                label: 'Import',
                icon: 'di di-cloud-download',
                command: () => {
                    toast.add({ severity: 'info', summary: 'Downloads', detail: 'Downloaded from cloud', life: 3000 });
                }
            },
            {
                label: 'Export',
                icon: 'di di-cloud-upload',
                command: () => {
                    toast.add({ severity: 'info', summary: 'Shared', detail: 'Exported to cloud', life: 3000 });
                }
            }
        ]
    },
    {
        label: 'Sign Out',
        icon: 'di di-sign-out',
        command: () => {
            toast.add({ severity: 'info', summary: 'Signed out', detail: 'User logged out', life: 3000 });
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
    <PanelMenu :model="items" class="w-full md:w-80" />
  </div>
  <DocSectionCode :code="code" />
</template>
