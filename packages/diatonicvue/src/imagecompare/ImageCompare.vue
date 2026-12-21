<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { $dt } from 'diatonicuix/styled'
import { setCSSProperty } from 'diatonicuix/utils/dom'
import ImageCompareStyle from 'diatonicvue/imagecompare/style'
import { provide } from 'vue'

defineOptions({
  name: 'ImageCompare',
})

const props = defineProps({
  ...baseComponentProps,
  // NB: `tabindex` is declared by the original but never read in the template
  // (the range input carries no :tabindex) — kept verbatim for API parity.
  tabindex: {
    type: Number,
    default: 0,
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

function onSlide(event: InputEvent) {
  const value = (event.target as HTMLInputElement).value
  const image = (event.target as HTMLInputElement).previousElementSibling

  setCSSProperty(image as HTMLElement, $dt('imagecompare.scope.x').name, `${value}%`)
}

const base = useBaseComponent(props, {
  style: ImageCompareStyle,
})

// Provide $pcImageCompare and $parentInstance (mirroring BaseImageCompare's
// provide topology)
provide('$pcImageCompare', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="base.ptmi('root')">
    <slot name="left" />
    <slot name="right" />
    <input type="range" min="0" max="100" value="50" :class="base.cx('slider')" v-bind="base.ptm('slider')" @input="onSlide">
  </div>
</template>
