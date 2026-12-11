<script>
import { $dt } from '@primeuix/styled'
import { setCSSProperty } from '@primeuix/utils/dom'
import BaseImageCompare from './BaseImageCompare.vue'

export default {
  name: 'ImageCompare',
  extends: BaseImageCompare,
  methods: {
    onSlide(event) {
      const value = event.target.value
      const image = event.target.previousElementSibling

      setCSSProperty(image, $dt('imagecompare.scope.x').name, `${value}%`)
    },
  },
}
</script>

<template>
  <div :class="cx('root')" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" v-bind="ptmi('root')">
    <slot name="left" />
    <slot name="right" />
    <input type="range" min="0" max="100" value="50" :class="cx('slider')" v-bind="ptm('slider')" @input="onSlide">
  </div>
</template>
