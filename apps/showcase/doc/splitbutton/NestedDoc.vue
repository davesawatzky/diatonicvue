<script setup lang="ts">
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

const toast = useToast()

const items = ref([
  {
    label: 'File',
    icon: 'di di-file',
    items: [
      {
        label: 'New',
        icon: 'di di-plus',
        items: [
          {
            label: 'Document',
            icon: 'di di-file',
          },
          {
            label: 'Image',
            icon: 'di di-image',
          },
          {
            label: 'Video',
            icon: 'di di-video',
          },
        ],
      },
      {
        label: 'Open',
        icon: 'di di-folder-open',
      },
      {
        label: 'Print',
        icon: 'di di-print',
      },
    ],
  },
  {
    label: 'Edit',
    icon: 'di di-file-edit',
    items: [
      {
        label: 'Copy',
        icon: 'di di-copy',
      },
      {
        label: 'Delete',
        icon: 'di di-times',
      },
    ],
  },
  {
    label: 'Search',
    icon: 'di di-search',
  },
  {
    separator: true,
  },
  {
    label: 'Share',
    icon: 'di di-share-alt',
    items: [
      {
        label: 'Slack',
        icon: 'di di-slack',
      },
      {
        label: 'Whatsapp',
        icon: 'di di-whatsapp',
      },
    ],
  },
])
const code = ref({
  basic: `
<SplitButton label="Save" @click="save" :model="items" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <SplitButton label="Save" @click="save" :model="items" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'File',
                    icon: 'di di-file',
                    items: [
                        {
                            label: 'New',
                            icon: 'di di-plus',
                            items: [
                                {
                                    label: 'Document',
                                    icon: 'di di-file'
                                },
                                {
                                    label: 'Image',
                                    icon: 'di di-image'
                                },
                                {
                                    label: 'Video',
                                    icon: 'di di-video'
                                }
                            ]
                        },
                        {
                            label: 'Open',
                            icon: 'di di-folder-open'
                        },
                        {
                            label: 'Print',
                            icon: 'di di-print'
                        }
                    ]
                },
                {
                    label: 'Edit',
                    icon: 'di di-file-edit',
                    items: [
                        {
                            label: 'Copy',
                            icon: 'di di-copy'
                        },
                        {
                            label: 'Delete',
                            icon: 'di di-times'
                        }
                    ]
                },
                {
                    label: 'Search',
                    icon: 'di di-search'
                },
                {
                    separator: true
                },
                {
                    label: 'Share',
                    icon: 'di di-share-alt',
                    items: [
                        {
                            label: 'Slack',
                            icon: 'di di-slack'
                        },
                        {
                            label: 'Whatsapp',
                            icon: 'di di-whatsapp'
                        }
                    ]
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
        <SplitButton label="Save" @click="save" :model="items" />
    </div>
</template>

<script setup>
const items = [
    {
        label: 'File',
        icon: 'di di-file',
        items: [
            {
                label: 'New',
                icon: 'di di-plus',
                items: [
                    {
                        label: 'Document',
                        icon: 'di di-file'
                    },
                    {
                        label: 'Image',
                        icon: 'di di-image'
                    },
                    {
                        label: 'Video',
                        icon: 'di di-video'
                    }
                ]
            },
            {
                label: 'Open',
                icon: 'di di-folder-open'
            },
            {
                label: 'Print',
                icon: 'di di-print'
            }
        ]
    },
    {
        label: 'Edit',
        icon: 'di di-file-edit',
        items: [
            {
                label: 'Copy',
                icon: 'di di-copy'
            },
            {
                label: 'Delete',
                icon: 'di di-times'
            }
        ]
    },
    {
        label: 'Search',
        icon: 'di di-search'
    },
    {
        separator: true
    },
    {
        label: 'Share',
        icon: 'di di-share-alt',
        items: [
            {
                label: 'Slack',
                icon: 'di di-slack'
            },
            {
                label: 'Whatsapp',
                icon: 'di di-whatsapp'
            }
        ]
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
    <p>Multi-level menus are supported with a nested menu hierarchy.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <SplitButton label="Save" :model="items" @click="save" />
  </div>
  <DocSectionCode :code="code" />
</template>
