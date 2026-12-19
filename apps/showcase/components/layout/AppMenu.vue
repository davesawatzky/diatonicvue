<script setup lang="ts">
import { ref } from 'vue'
import menudata from '@/assets/menu/menu.json'
import AppMenuItem from './AppMenuItem.vue'

defineProps({
  active: {
    type: Boolean,
    default: true,
  },
})

const menu = ref(menudata.data)
</script>

<template>
  <aside class="layout-sidebar" :class="{ active }">
    <nav>
      <ol class="layout-menu">
        <AppMenuItem :menu="menu" />
      </ol>
    </nav>
  </aside>
</template>
