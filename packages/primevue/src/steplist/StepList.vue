<script>
import BaseStepList from './BaseStepList.vue'

export default {
  name: 'StepList',
  extends: BaseStepList,
  inheritAttrs: false,
}
</script>

<template>
  <div :class="cx('root')" v-bind="ptmi('root')">
    <slot />
  </div>
</template>
