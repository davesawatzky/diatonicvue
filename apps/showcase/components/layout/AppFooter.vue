<script setup lang="ts">
import { ref } from 'vue'
import pkg from '@/package.json'

const version = ref(pkg.version)
</script>

<template>
  <div class="layout-footer">
    <div>
      <span>PrimeVue {{ version }} on Vue 3 by </span>
      <a href="https://www.primetek.com.tr" target="_blank" rel="noopener noreferrer">PrimeTek</a>
    </div>
  </div>
</template>
