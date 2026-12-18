<script setup lang="ts">
import { ref } from 'vue'

const items = ref([
  {
    label: 'Translate',
    icon: 'di di-language',
  },
  {
    label: 'Speech',
    icon: 'di di-volume-up',
    items: [
      {
        label: 'Start',
        icon: 'di di-caret-right',
      },
      {
        label: 'Stop',
        icon: 'di di-pause',
      },
    ],
  },
  {
    separator: true,
  },
  {
    label: 'Print',
    icon: 'di di-print',
  },
])
const code = ref({
  basic: `
<ContextMenu global :model="items" />
`,
  options: `
<template>
    <div class="card text-center">
        <p class="mb-0">Right-Click anywhere on this page to view the global ContextMenu.</p>
        <ContextMenu global :model="items" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Translate',
                    icon: 'di di-language'
                },
                {
                    label: 'Speech',
                    icon: 'di di-volume-up',
                    items: [
                        {
                            label: 'Start',
                            icon: 'di di-caret-right'
                        },
                        {
                            label: 'Stop',
                            icon: 'di di-pause'
                        }
                    ]
                },
                {
                    separator: true
                },
                {
                    label: 'Print',
                    icon: 'di di-print'
                }
            ]
        };
    }
};
<\/script>
`,
  composition: `
<template>
    <div class="card text-center">
        <p class="mb-0">Right-Click anywhere on this page to view the global ContextMenu.</p>
        <ContextMenu global :model="items" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const items = ref([
    {
        label: 'Translate',
        icon: 'di di-language'
    },
    {
        label: 'Speech',
        icon: 'di di-volume-up',
        items: [
            {
                label: 'Start',
                icon: 'di di-caret-right'
            },
            {
                label: 'Stop',
                icon: 'di di-pause'
            }
        ]
    },
    {
        separator: true
    },
    {
        label: 'Print',
        icon: 'di di-print'
    }
]);
<\/script>
`,
})
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Setting global property attaches the context menu to the document.</p>
  </DocSectionText>
  <div class="card text-center">
    <p class="mb-0">
      Right-Click anywhere on this page to view the global ContextMenu.
    </p>
    <ContextMenu global :model="items" />
  </div>
  <DocSectionCode :code="code" />
</template>
