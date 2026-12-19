<script setup lang="ts">
import { ref } from 'vue'
import menudata from '@/assets/data/menu.json'

const props = defineProps({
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
