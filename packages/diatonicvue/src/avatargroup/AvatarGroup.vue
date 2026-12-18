<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import AvatarGroupStyle from 'diatonicvue/avatargroup/style'
import { provide } from 'vue'

defineOptions({
  name: 'AvatarGroup',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

const base = useBaseComponent(props, {
  style: AvatarGroupStyle,
})

// Provide $pcAvatarGroup and $parentInstance (mirroring BaseAvatarGroup's provide topology)
provide('$pcAvatarGroup', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
