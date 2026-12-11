<script>
import { mergeProps } from 'vue'
import BaseAccordionPanel from './BaseAccordionPanel.vue'

export default {
  name: 'AccordionPanel',
  extends: BaseAccordionPanel,
  inject: ['$pcAccordion'],
  inheritAttrs: false,
  computed: {
    active() {
      return this.$pcAccordion.isItemActive(this.value)
    },
    attrs() {
      return mergeProps(this.a11yAttrs, this.ptmi('root', this.ptParams))
    },
    a11yAttrs() {
      return {
        'data-pc-name': 'accordionpanel',
        'data-p-disabled': this.disabled,
        'data-p-active': this.active,
      }
    },
    ptParams() {
      return {
        context: {
          active: this.active,
        },
      }
    },
  },
}
</script>

<template>
  <component :is="as" v-if="!asChild" :class="cx('root')" v-bind="attrs">
    <slot />
  </component>
  <slot v-else :class="cx('root')" :active="active" :a11y-attrs="a11yAttrs" />
</template>
