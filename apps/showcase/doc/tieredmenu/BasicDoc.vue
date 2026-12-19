<script setup lang="ts">
import { ref } from 'vue'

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
<TieredMenu :model="items" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <TieredMenu :model="items" />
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
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <TieredMenu :model="items" />
    </div>
</template>

<script setup>
import { ref } from "vue";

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
]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>TieredMenu requires a collection of menuitems as its <i>model</i>.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <TieredMenu :model="items" />
  </div>
  <DocSectionCode :code="code" />
</template>
