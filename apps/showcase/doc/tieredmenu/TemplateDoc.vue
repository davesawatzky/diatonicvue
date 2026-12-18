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
            shortcut: '⌘+N',
          },
          {
            label: 'Image',
            icon: 'di di-image',
            shortcut: '⌘+I',
          },
          {
            label: 'Video',
            icon: 'di di-video',
            shortcut: '⌘+L',
          },
        ],
      },
      {
        label: 'Open',
        icon: 'di di-folder-open',
        shortcut: '⌘+O',
      },
      {
        label: 'Print',
        icon: 'di di-print',
        shortcut: '⌘+P',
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
        shortcut: '⌘+C',
      },
      {
        label: 'Delete',
        icon: 'di di-times',
        shortcut: '⌘+D',
      },
    ],
  },
  {
    label: 'Search',
    icon: 'di di-search',
    shortcut: '⌘+S',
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
        badge: 2,
      },
      {
        label: 'Whatsapp',
        icon: 'di di-whatsapp',
        badge: 3,
      },
    ],
  },
])
const code = ref({
  basic: `
<TieredMenu :model="items">
    <template #item="{ item, props, hasSubmenu }">
        <a v-ripple class="flex items-center" v-bind="props.action">
            <span :class="item.icon" />
            <span class="ml-2">{{ item.label }}</span>
            <Badge v-if="item.badge" class="ml-auto" :value="item.badge" />
            <span v-if="item.shortcut" class="ml-auto border border-surface rounded bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
            <i v-if="hasSubmenu" class="di di-angle-right ml-auto"></i>
        </a>
    </template>
</TieredMenu>
`,
  options: `
<template>
    <div class="card flex justify-center">
        <TieredMenu :model="items">
            <template #item="{ item, props, hasSubmenu }">
                <a v-ripple class="flex items-center" v-bind="props.action">
                    <span :class="item.icon" />
                    <span class="ml-2">{{ item.label }}</span>
                    <Badge v-if="item.badge" class="ml-auto" :value="item.badge" />
                    <span v-if="item.shortcut" class="ml-auto border border-surface rounded bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
                    <i v-if="hasSubmenu" class="di di-angle-right ml-auto"></i>
                </a>
            </template>
        </TieredMenu>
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
                                    icon: 'di di-file',
                                    shortcut: '⌘+N'
                                },
                                {
                                    label: 'Image',
                                    icon: 'di di-image',
                                    shortcut: '⌘+I'
                                },
                                {
                                    label: 'Video',
                                    icon: 'di di-video',
                                    shortcut: '⌘+L'
                                }
                            ]
                        },
                        {
                            label: 'Open',
                            icon: 'di di-folder-open',
                            shortcut: '⌘+O'
                        },
                        {
                            label: 'Print',
                            icon: 'di di-print',
                            shortcut: '⌘+P'
                        }
                    ]
                },
                {
                    label: 'Edit',
                    icon: 'di di-file-edit',
                    items: [
                        {
                            label: 'Copy',
                            icon: 'di di-copy',
                            shortcut: '⌘+C'
                        },
                        {
                            label: 'Delete',
                            icon: 'di di-times',
                            shortcut: '⌘+D'
                        }
                    ]
                },
                {
                    label: 'Search',
                    icon: 'di di-search',
                    shortcut: '⌘+S'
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
                            icon: 'di di-slack',
                            badge: 2
                        },
                        {
                            label: 'Whatsapp',
                            icon: 'di di-whatsapp',
                            badge: 3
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
        <TieredMenu :model="items">
            <template #item="{ item, props, hasSubmenu }">
                <a v-ripple class="flex items-center" v-bind="props.action">
                    <span :class="item.icon" />
                    <span class="ml-2">{{ item.label }}</span>
                    <Badge v-if="item.badge" class="ml-auto" :value="item.badge" />
                    <span v-if="item.shortcut" class="ml-auto border border-surface rounded bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
                    <i v-if="hasSubmenu" class="di di-angle-right ml-auto"></i>
                </a>
            </template>
        </TieredMenu>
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
                        icon: 'di di-file',
                        shortcut: '⌘+N'
                    },
                    {
                        label: 'Image',
                        icon: 'di di-image',
                        shortcut: '⌘+I'
                    },
                    {
                        label: 'Video',
                        icon: 'di di-video',
                        shortcut: '⌘+L'
                    }
                ]
            },
            {
                label: 'Open',
                icon: 'di di-folder-open',
                shortcut: '⌘+O'
            },
            {
                label: 'Print',
                icon: 'di di-print',
                shortcut: '⌘+P'
            }
        ]
    },
    {
        label: 'Edit',
        icon: 'di di-file-edit',
        items: [
            {
                label: 'Copy',
                icon: 'di di-copy',
                shortcut: '⌘+C'
            },
            {
                label: 'Delete',
                icon: 'di di-times',
                shortcut: '⌘+D'
            }
        ]
    },
    {
        label: 'Search',
        icon: 'di di-search',
        shortcut: '⌘+S'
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
                icon: 'di di-slack',
                badge: 2
            },
            {
                label: 'Whatsapp',
                icon: 'di di-whatsapp',
                badge: 3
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
    <p>TieredMenu offers item customization with the <i>item</i> template that receives the menuitem instance from the model as a parameter.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <TieredMenu :model="items">
      <template #item="{ item, props, hasSubmenu }">
        <a v-ripple class="flex items-center" v-bind="props.action">
          <span :class="item.icon" />
          <span class="ml-2">{{ item.label }}</span>
          <Badge v-if="item.badge" class="ml-auto" :value="item.badge" />
          <span v-if="item.shortcut" class="ml-auto border border-surface rounded bg-emphasis text-muted-color text-xs p-1">{{ item.shortcut }}</span>
          <i v-if="hasSubmenu" class="di di-angle-right ml-auto" />
        </a>
      </template>
    </TieredMenu>
  </div>
  <DocSectionCode :code="code" />
</template>
