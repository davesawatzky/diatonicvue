<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import IconFieldStyle from 'diatonicvue/iconfield/style'
import { provide } from 'vue'

defineOptions({
  name: 'IconField',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: IconFieldStyle,
})

// Provide $pcIconField and $parentInstance (mirroring BaseIconField's provide topology).
// Select/Tree/Listbox/MultiSelect render <IconField> as a child component —
// template resolution works against the component object, no instance surface needed.
provide('$pcIconField', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
