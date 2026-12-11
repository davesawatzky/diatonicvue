<script>
import { cn } from '@primeuix/utils'
import MinusIcon from '@primevue/icons/minus'
import PlusIcon from '@primevue/icons/plus'
import Ripple from 'primevue/ripple'
import BaseFieldset from './BaseFieldset.vue'

export default {
  name: 'Fieldset',
  directives: {
    ripple: Ripple,
  },
  components: {
    PlusIcon,
    MinusIcon,
  },
  extends: BaseFieldset,
  inheritAttrs: false,
  emits: ['update:collapsed', 'toggle'],
  data() {
    return {
      d_collapsed: this.collapsed,
    }
  },
  computed: {
    buttonAriaLabel() {
      return this.toggleButtonProps && this.toggleButtonProps.ariaLabel
        ? this.toggleButtonProps.ariaLabel
        : this.legend
    },
    dataP() {
      return cn({
        toggleable: this.toggleable,
      })
    },
  },
  watch: {
    collapsed(newValue) {
      this.d_collapsed = newValue
    },
  },
  methods: {
    toggle(event) {
      this.d_collapsed = !this.d_collapsed
      this.$emit('update:collapsed', this.d_collapsed)
      this.$emit('toggle', {
        originalEvent: event,
        value: this.d_collapsed,
      })
    },
    onKeyDown(event) {
      if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
        this.toggle(event)
        event.preventDefault()
      }
    },
  },
}
</script>

<template>
  <fieldset :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
    <legend :class="cx('legend')" :data-p="dataP" v-bind="ptm('legend')">
      <slot name="legend" :toggle-callback="toggle">
        <span v-if="!toggleable" :id="`${$id}_header`" :class="cx('legendLabel')" v-bind="ptm('legendLabel')">{{ legend }}</span>
        <button
          v-if="toggleable"
          :id="`${$id}_header`"
          v-ripple
          type="button"
          :aria-controls="`${$id}_content`"
          :aria-expanded="!d_collapsed"
          :aria-label="buttonAriaLabel"
          :class="cx('toggleButton')"
          v-bind="{ ...toggleButtonProps, ...ptm('toggleButton') }"
          @click="toggle"
          @keydown="onKeyDown"
        >
          <!-- TODO: togglericon deprecated since v4.0 -->
          <slot :name="$slots.toggleicon ? 'toggleicon' : 'togglericon'" :collapsed="d_collapsed" :class="cx('toggleIcon')">
            <component :is="d_collapsed ? 'PlusIcon' : 'MinusIcon'" :class="cx('toggleIcon')" v-bind="ptm('toggleIcon')" />
          </slot>
          <span :class="cx('legendLabel')" v-bind="ptm('legendLabel')">{{ legend }}</span>
        </button>
      </slot>
    </legend>
    <transition name="p-collapsible" v-bind="ptm('transition')">
      <div v-show="!d_collapsed" :id="`${$id}_content`" :class="cx('contentContainer')" role="region" :aria-labelledby="`${$id}_header`" v-bind="ptm('contentContainer')">
        <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
          <div :class="cx('content')" v-bind="ptm('content')">
            <slot />
          </div>
        </div>
      </div>
    </transition>
  </fieldset>
</template>
