<script setup lang="ts">
import Button from 'diatonicvue/button'

const props = defineProps({
  severity: {
    type: String,
    default: 'secondary',
  },
  label: {
    type: String,
    default: 'Submit',
  },
})
</script>

<template>
  <Button type="submit" :severity :label />
</template>
