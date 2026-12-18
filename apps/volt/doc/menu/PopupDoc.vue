<script setup lang="ts">
import { ref } from 'vue'
import Button from '@/volt/Button.vue'
import Menu from '@/volt/Menu.vue'

const menu = ref()
const items = ref([
  {
    label: 'Options',
    items: [
      {
        label: 'Refresh',
        icon: 'di di-refresh',
      },
      {
        label: 'Export',
        icon: 'di di-upload',
      },
    ],
  },
])

function toggle(event: Event) {
  menu.value.toggle(event)
}

const code = ref(`
<template>
    <div class="card flex justify-center">
        <Button type="button" icon="di di-ellipsis-v" plain @click="toggle" aria-haspopup="true" aria-controls="overlay_menu" />
        <Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
    </div>
</template>

<script setup lang="ts">
import Button from '@/volt/Button.vue';
import Menu from '@/volt/Menu.vue';
import { ref } from 'vue';

const menu = ref();
const items = ref([
    {
        label: 'Options',
        items: [
            {
                label: 'Refresh',
                icon: 'di di-refresh'
            },
            {
                label: 'Export',
                icon: 'di di-upload'
            }
        ]
    }
]);

const toggle = (event) => {
    menu.value.toggle(event);
};
<\/script>
`)
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Overlay mode is enabled by adding <i>popup</i> property and calling <i>toggle</i> function of the menu ref with an event of the target.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button type="button" icon="di di-ellipsis-v" plain aria-haspopup="true" aria-controls="overlay_menu" @click="toggle" />
    <Menu id="overlay_menu" ref="menu" :model="items" :popup="true" />
  </div>
  <DocSectionCode :code="code" />
</template>
