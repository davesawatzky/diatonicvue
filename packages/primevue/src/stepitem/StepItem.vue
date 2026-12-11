<script>
import BaseStepItem from './BaseStepItem.vue'

export default {
  name: 'StepItem',
  extends: BaseStepItem,
  inject: ['$pcStepper'],
  inheritAttrs: false,
  computed: {
    isActive() {
      return this.$pcStepper?.d_value === this.value
    },
  },
}
</script>

<template>
  <div :class="cx('root')" :data-p-active="isActive" v-bind="ptmi('root')">
    <slot />
  </div>
</template>
