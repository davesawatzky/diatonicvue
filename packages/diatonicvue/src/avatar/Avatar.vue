<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { cn } from 'diatonicuix/utils'
import AvatarStyle from 'diatonicvue/avatar/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'Avatar',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  label: {
    type: String,
    default: null,
  },
  icon: {
    type: String,
    default: null,
  },
  image: {
    type: String,
    default: null,
  },
  size: {
    type: String,
    default: 'normal',
  },
  shape: {
    type: String,
    default: 'square',
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['error'])

const base = useBaseComponent(props, {
  style: AvatarStyle,
})

// Provide $pcAvatar and $parentInstance (mirroring BaseAvatar's provide topology)
provide('$pcAvatar', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const dataP = computed(() => {
  return cn({
    [props.shape]: props.shape,
    [props.size]: props.size,
  })
})

function onError(event: Event) {
  emit('error', event)
}
</script>

<template>
  <div :class="base.cx('root')" :aria-labelledby="props.ariaLabelledby" :aria-label="props.ariaLabel" v-bind="base.ptmi('root')" :data-p="dataP">
    <slot>
      <span v-if="props.label" :class="base.cx('label')" v-bind="base.ptm('label')" :data-p="dataP">{{ props.label }}</span>
      <component :is="$slots.icon" v-else-if="$slots.icon" :class="base.cx('icon')" />
      <span v-else-if="props.icon" :class="[base.cx('icon'), props.icon]" v-bind="base.ptm('icon')" :data-p="dataP" />
      <img v-else-if="props.image" :src="props.image" :alt="props.ariaLabel" v-bind="base.ptm('image')" :data-p="dataP" @error="onError">
    </slot>
  </div>
</template>
