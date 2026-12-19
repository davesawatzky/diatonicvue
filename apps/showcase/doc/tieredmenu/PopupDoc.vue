<script setup lang="ts">
import type TieredMenu from 'diatonicvue/tieredmenu'
import { ref, useTemplateRef } from 'vue'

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
<Button type="button" label="Toggle" @click="toggle" aria-haspopup="true" aria-controls="overlay_tmenu" />
<TieredMenu ref="menu" id="overlay_tmenu" :model="items" popup />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Button type="button" label="Toggle" @click="toggle" aria-haspopup="true" aria-controls="overlay_tmenu" />
        <TieredMenu ref="menu" id="overlay_tmenu" :model="items" popup />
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
        toggle(event) {
            this.$refs.menu.toggle(event);
        }
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card flex justify-center">
        <Button type="button" label="Toggle" @click="toggle" aria-haspopup="true" aria-controls="overlay_tmenu" />
        <TieredMenu ref="menu" id="overlay_tmenu" :model="items" popup />
    </div>
</template>

<script setup>
import { ref } from "vue";

const menu = ref();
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

const toggle = (event) => {
    menu.value.toggle(event);
};
<\/script>
`,
})
const menu = useTemplateRef<InstanceType<typeof TieredMenu>>('menu')

function toggle(event: Event) {
  menu.value?.toggle(event)
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Overlay mode is enabled by adding <i>popup</i> property and calling <i>toggle</i> function of the menu ref with an event of the target.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button type="button" label="Toggle" aria-haspopup="true" aria-controls="overlay_tmenu" @click="toggle" />
    <TieredMenu id="overlay_tmenu" ref="menu" :model="items" popup />
  </div>
  <DocSectionCode :code="code" />
</template>
