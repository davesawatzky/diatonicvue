<script setup lang="ts">
import { ref } from 'vue'
import Menu from '@/volt/Menu.vue'

const items = ref([
  {
    label: 'Documents',
    items: [
      {
        label: 'New',
        icon: 'di di-plus',
      },
      {
        label: 'Search',
        icon: 'di di-search',
      },
    ],
  },
  {
    label: 'Profile',
    items: [
      {
        label: 'Settings',
        icon: 'di di-cog',
      },
      {
        label: 'Logout',
        icon: 'di di-sign-out',
      },
    ],
  },
])

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Menu :model="items" />
    </div>
</template>

<script setup lang="ts">
import Menu from '@/volt/Menu.vue';
import { ref } from 'vue';

const items = ref([
    {
        label: 'Documents',
        items: [
            {
                label: 'New',
                icon: 'di di-plus'
            },
            {
                label: 'Search',
                icon: 'di di-search'
            }
        ]
    },
    {
        label: 'Profile',
        items: [
            {
                label: 'Settings',
                icon: 'di di-cog'
            },
            {
                label: 'Logout',
                icon: 'di di-sign-out'
            }
        ]
    }
]);
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Menu supports single level of grouping by defining children with the <i>items</i> property.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Menu :model="items" />
  </div>
  <DocSectionCode :code="code" />
</template>
