<script setup lang="ts">
import type { TabPanelPassThroughOptions, TabPanelProps } from 'diatonicvue/tabpanel'
import TabPanel from 'diatonicvue/tabpanel'
import { ref } from 'vue'
import { ptViewMerge } from './utils'

interface Props extends /* @vue-ignore */ TabPanelProps {}
const props = defineProps<Props>()

const theme = ref<TabPanelPassThroughOptions>({
  root: ``,
})
</script>

<template>
  <TabPanel
    :value="props.value"
    unstyled
    :pt="theme"
    :pt-options="{
      mergeProps: ptViewMerge,
    }"
  >
    <slot />
  </TabPanel>
</template>
