<script setup lang="ts">
import { ref } from 'vue'
import pkg from '@/package.json'

const version = ref(pkg.version)
</script>

<template>
  <div class="layout-footer">
    <div>
      <span>DiatonicVue {{ version }} on Vue 3</span>
    </div>
  </div>
</template>
