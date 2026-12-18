<script setup lang="ts">
import { ref } from 'vue'
import pkg from '@/package.json'

const version = ref(pkg.version)
</script>

<template>
  <div class="layout-footer">
    <div>
      <span>DiatonicVue {{ version }} by </span>
      <a href="https://diatonic.io" target="_blank" rel="noopener noreferrer">Diatonic</a>
    </div>
  </div>
</template>
