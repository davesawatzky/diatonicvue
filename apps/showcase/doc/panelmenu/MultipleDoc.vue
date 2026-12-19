<script setup lang="ts">
import { ref } from 'vue'

const items = ref([
  {
    label: 'Files',
    icon: 'di di-file',
    items: [
      {
        label: 'Documents',
        icon: 'di di-file',
        items: [
          {
            label: 'Invoices',
            icon: 'di di-file-pdf',
            items: [
              {
                label: 'Pending',
                icon: 'di di-stop',
              },
              {
                label: 'Paid',
                icon: 'di di-check-circle',
              },
            ],
          },
          {
            label: 'Clients',
            icon: 'di di-users',
          },
        ],
      },
      {
        label: 'Images',
        icon: 'di di-image',
        items: [
          {
            label: 'Logos',
            icon: 'di di-image',
          },
        ],
      },
    ],
  },
  {
    label: 'Cloud',
    icon: 'di di-cloud',
    items: [
      {
        label: 'Upload',
        icon: 'di di-cloud-upload',
      },
      {
        label: 'Download',
        icon: 'di di-cloud-download',
      },
      {
        label: 'Sync',
        icon: 'di di-refresh',
      },
    ],
  },
  {
    label: 'Devices',
    icon: 'di di-desktop',
    items: [
      {
        label: 'Phone',
        icon: 'di di-mobile',
      },
      {
        label: 'Desktop',
        icon: 'di di-desktop',
      },
      {
        label: 'Tablet',
        icon: 'di di-tablet',
      },
    ],
  },
])
const code = ref({
  basic: `
<PanelMenu :model="items" multiple />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <PanelMenu :model="items" multiple class="w-full md:w-80" />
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
                            label: 'Documents',
                            icon: 'di di-file',
                            items: [
                                {
                                    label: 'Invoices',
                                    icon: 'di di-file-pdf',
                                    items: [
                                        {
                                            label: 'Pending',
                                            icon: 'di di-stop'
                                        },
                                        {
                                            label: 'Paid',
                                            icon: 'di di-check-circle'
                                        }
                                    ]
                                },
                                {
                                    label: 'Clients',
                                    icon: 'di di-users'
                                }
                            ]
                        },
                        {
                            label: 'Images',
                            icon: 'di di-image',
                            items: [
                                {
                                    label: 'Logos',
                                    icon: 'di di-image'
                                }
                            ]
                        }
                    ]
                },
                {
                    label: 'Cloud',
                    icon: 'di di-cloud',
                    items: [
                        {
                            label: 'Upload',
                            icon: 'di di-cloud-upload'
                        },
                        {
                            label: 'Download',
                            icon: 'di di-cloud-download'
                        },
                        {
                            label: 'Sync',
                            icon: 'di di-refresh'
                        }
                    ]
                },
                {
                    label: 'Devices',
                    icon: 'di di-desktop',
                    items: [
                        {
                            label: 'Phone',
                            icon: 'di di-mobile'
                        },
                        {
                            label: 'Desktop',
                            icon: 'di di-desktop'
                        },
                        {
                            label: 'Tablet',
                            icon: 'di di-tablet'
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
        <PanelMenu :model="items" multiple class="w-full md:w-80" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const items = ref([
    {
        label: 'Files',
        icon: 'di di-file',
        items: [
            {
                label: 'Documents',
                icon: 'di di-file',
                items: [
                    {
                        label: 'Invoices',
                        icon: 'di di-file-pdf',
                        items: [
                            {
                                label: 'Pending',
                                icon: 'di di-stop'
                            },
                            {
                                label: 'Paid',
                                icon: 'di di-check-circle'
                            }
                        ]
                    },
                    {
                        label: 'Clients',
                        icon: 'di di-users'
                    }
                ]
            },
            {
                label: 'Images',
                icon: 'di di-image',
                items: [
                    {
                        label: 'Logos',
                        icon: 'di di-image'
                    }
                ]
            }
        ]
    },
    {
        label: 'Cloud',
        icon: 'di di-cloud',
        items: [
            {
                label: 'Upload',
                icon: 'di di-cloud-upload'
            },
            {
                label: 'Download',
                icon: 'di di-cloud-download'
            },
            {
                label: 'Sync',
                icon: 'di di-refresh'
            }
        ]
    },
    {
        label: 'Devices',
        icon: 'di di-desktop',
        items: [
            {
                label: 'Phone',
                icon: 'di di-mobile'
            },
            {
                label: 'Desktop',
                icon: 'di di-desktop'
            },
            {
                label: 'Tablet',
                icon: 'di di-tablet'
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
    <p>Only one root menuitem at a time can be active by default, enabling <i>multiple</i> property changes this behavior to allow multiple root menuitems.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <PanelMenu :model="items" multiple class="w-full md:w-80" />
  </div>
  <DocSectionCode :code="code" />
</template>
