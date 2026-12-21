<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TimesCircleIcon from '@diatonicvue/icons/timescircle'
import { cn } from 'diatonicuix/utils'
import ChipStyle from 'diatonicvue/chip/style'
import { computed, provide, ref } from 'vue'

defineOptions({
  name: 'Chip',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  label: {
    type: [String, Number],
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
  removable: {
    type: Boolean,
    default: false,
  },
  removeIcon: {
    type: String,
    default: undefined,
  },
})

const emit = defineEmits(['remove'])

const base = useBaseComponent(props, {
  style: ChipStyle,
})

// Provide $pcChip and $parentInstance (mirroring BaseChip's provide topology)
provide('$pcChip', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const visible = ref(true)

const dataP = computed(() => {
  return cn({
    removable: props.removable,
  })
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === 'Backspace') {
    close(event)
  }
}

function close(event: Event) {
  visible.value = false
  emit('remove', event)
}
</script>

<template>
  <div v-if="visible" :class="base.cx('root')" :aria-label="label === null ? undefined : String(label)" v-bind="base.ptmi('root')" :data-p="dataP">
    <slot>
      <img v-if="image" :src="image" v-bind="base.ptm('image')" :class="base.cx('image')">
      <component :is="$slots.icon" v-else-if="$slots.icon" :class="base.cx('icon')" v-bind="base.ptm('icon')" />
      <span v-else-if="icon" :class="[base.cx('icon'), icon]" v-bind="base.ptm('icon')" />
      <div v-if="label !== null" :class="base.cx('label')" v-bind="base.ptm('label')">
        {{ label }}
      </div>
    </slot>
    <slot v-if="removable" name="removeicon" :removeCallback="close" :keydownCallback="onKeydown">
      <component :is="removeIcon ? 'span' : TimesCircleIcon" :class="[base.cx('removeIcon'), removeIcon]" v-bind="base.ptm('removeIcon')" @click="close" @keydown="onKeydown" />
    </slot>
  </div>
</template>
