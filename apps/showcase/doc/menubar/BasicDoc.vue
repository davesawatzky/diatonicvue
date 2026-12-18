<script setup lang="ts">
import { ref } from 'vue'

const items = ref([
  {
    label: 'Home',
    icon: 'di di-home',
  },
  {
    label: 'Features',
    icon: 'di di-star',
  },
  {
    label: 'Projects',
    icon: 'di di-search',
    items: [
      {
        label: 'Components',
        icon: 'di di-bolt',
      },
      {
        label: 'Blocks',
        icon: 'di di-server',
      },
      {
        label: 'UI Kit',
        icon: 'di di-pencil',
      },
      {
        label: 'Templates',
        icon: 'di di-palette',
        items: [
          {
            label: 'Apollo',
            icon: 'di di-palette',
          },
          {
            label: 'Ultima',
            icon: 'di di-palette',
          },
        ],
      },
    ],
  },
  {
    label: 'Contact',
    icon: 'di di-envelope',
  },
])
const code = ref({
  basic: `
<Menubar :model="items" />
`,
  options: `
<template>
    <div class="card">
        <Menubar :model="items" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Home',
                    icon: 'di di-home'
                },
                {
                    label: 'Features',
                    icon: 'di di-star'
                },
                {
                    label: 'Projects',
                    icon: 'di di-search',
                    items: [
                        {
                            label: 'Components',
                            icon: 'di di-bolt'
                        },
                        {
                            label: 'Blocks',
                            icon: 'di di-server'
                        },
                        {
                            label: 'UI Kit',
                            icon: 'di di-pencil'
                        },
                        {
                            label: 'Templates',
                            icon: 'di di-palette',
                            items: [
                                {
                                    label: 'Apollo',
                                    icon: 'di di-palette'
                                },
                                {
                                    label: 'Ultima',
                                    icon: 'di di-palette'
                                }
                            ]
                        }
                    ]
                },
                {
                    label: 'Contact',
                    icon: 'di di-envelope'
                }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card">
        <Menubar :model="items" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const items = ref([
    {
        label: 'Home',
        icon: 'di di-home'
    },
    {
        label: 'Features',
        icon: 'di di-star'
    },
    {
        label: 'Projects',
        icon: 'di di-search',
        items: [
            {
                label: 'Components',
                icon: 'di di-bolt'
            },
            {
                label: 'Blocks',
                icon: 'di di-server'
            },
            {
                label: 'UI Kit',
                icon: 'di di-pencil'
            },
            {
                label: 'Templates',
                icon: 'di di-palette',
                items: [
                    {
                        label: 'Apollo',
                        icon: 'di di-palette'
                    },
                    {
                        label: 'Ultima',
                        icon: 'di di-palette'
                    }
                ]
            }
        ]
    },
    {
        label: 'Contact',
        icon: 'di di-envelope'
    }
]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Menubar requires a collection of menuitems as its <i>model</i>.</p>
  </DocSectionText>
  <div class="card">
    <Menubar :model="items" />
  </div>
  <DocSectionCode :code="code" />
</template>
