<script setup lang="ts">
import type { TabsPassThroughOptions, TabsProps } from 'diatonicvue/tabs'
import Tabs from 'diatonicvue/tabs'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ TabsProps {}
const props = defineProps<Props>()

const theme = ref<TabsPassThroughOptions>({
  root: `flex flex-col`,
})
</script>

<template>
  <Tabs
    :value="props.value"
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </Tabs>
</template>
