<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import InputGroupAddonStyle from 'primevue/inputgroupaddon/style'
import { provide } from 'vue'

defineOptions({
  name: 'InputGroupAddon',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: InputGroupAddonStyle,
})

// Provide $pcInputGroupAddon and $parentInstance (mirroring BaseInputGroupAddon's provide topology)
provide('$pcInputGroupAddon', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
