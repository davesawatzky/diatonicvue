<script setup lang="ts">
import type Menu from 'diatonicvue/menu'
import { ref, useTemplateRef } from 'vue'

const items = ref([
  {
    label: 'Options',
    items: [
      {
        label: 'Refresh',
        icon: 'pi pi-refresh',
      },
      {
        label: 'Export',
        icon: 'pi pi-upload',
      },
    ],
  },
])
const code = ref({
  basic: `
<Button type="button" icon="pi pi-ellipsis-v" @click="toggle" aria-haspopup="true" aria-controls="overlay_menu" />
<Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
`,
  options: `
<template>
    <div class="card flex justify-center">
        <Button type="button" icon="pi pi-ellipsis-v" @click="toggle" aria-haspopup="true" aria-controls="overlay_menu" />
        <Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
    </div>
</template>

<script>
export default {
    data() {
        return {
            items: [
                {
                    label: 'Refresh',
                    icon: 'pi pi-refresh'
                },
                {
                    label: 'Export',
                    icon: 'pi pi-upload'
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
        <Button type="button" icon="pi pi-ellipsis-v" @click="toggle" aria-haspopup="true" aria-controls="overlay_menu" />
        <Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
    </div>
</template>

<script setup>
import { ref } from "vue";

const menu = ref();
const items = ref([
    {
        label: 'Options',
        items: [
            {
                label: 'Refresh',
                icon: 'pi pi-refresh'
            },
            {
                label: 'Export',
                icon: 'pi pi-upload'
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
const menu = useTemplateRef<InstanceType<typeof Menu>>('menu')

function toggle(event: any) {
  menu.value?.toggle(event)
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Overlay mode is enabled by adding <i>popup</i> property and calling <i>toggle</i> function of the menu ref with an event of the target.</p>
  </DocSectionText>
  <div class="card flex justify-center">
    <Button type="button" icon="pi pi-ellipsis-v" plain aria-haspopup="true" aria-controls="overlay_menu" @click="toggle" />
    <Menu id="overlay_menu" ref="menu" :model="items" :popup="true" />
  </div>
  <DocSectionCode :code="code" />
</template>
