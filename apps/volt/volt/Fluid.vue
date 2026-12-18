<script setup lang="ts">
import type { FluidProps } from 'diatonicvue/fluid'
import Fluid from 'diatonicvue/fluid'

interface Props extends /* @vue-ignore */ FluidProps {}
defineProps<Props>()
</script>

<template>
  <Fluid unstyled>
    <slot />
  </Fluid>
</template>
