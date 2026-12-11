<script>
import { cn } from '@primeuix/utils'
import MinusIcon from '@primevue/icons/minus'
import PlusIcon from '@primevue/icons/plus'
import Button from 'primevue/button'
import Ripple from 'primevue/ripple'
import BasePanel from './BasePanel.vue'

export default {
  name: 'Panel',
  components: {
    PlusIcon,
    MinusIcon,
    Button,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BasePanel,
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
        : this.header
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
  <div :class="cx('root')" :data-p="dataP" v-bind="ptmi('root')">
    <div :class="cx('header')" :data-p="dataP" v-bind="ptm('header')">
      <slot :id="`${$id}_header`" name="header" :class="cx('title')" :collapsed="d_collapsed">
        <span v-if="header" :id="`${$id}_header`" :class="cx('title')" v-bind="ptm('title')">{{ header }}</span>
      </slot>
      <div :class="cx('headerActions')" v-bind="ptm('headerActions')">
        <slot name="icons" />
        <slot v-if="toggleable" name="togglebutton" :collapsed="d_collapsed" :toggle-callback="(event) => toggle(event)" :keydown-callback="(event) => onKeyDown(event)">
          <Button
            :id="`${$id}_header`" :class="cx('pcToggleButton')" :aria-label="buttonAriaLabel" :aria-controls="`${$id}_content`" :aria-expanded="!d_collapsed" :unstyled="unstyled"
            v-bind="toggleButtonProps" :pt="ptm('pcToggleButton')" @click="toggle($event)" @keydown="onKeyDown($event)"
          >
            <template #icon="slotProps">
              <!-- TODO: togglericon deprecated since v4.0 -->
              <slot :name="$slots.toggleicon ? 'toggleicon' : 'togglericon'" :collapsed="d_collapsed">
                <component :is="d_collapsed ? 'PlusIcon' : 'MinusIcon'" :class="slotProps.class" v-bind="ptm('pcToggleButton').icon" />
              </slot>
            </template>
          </Button>
        </slot>
      </div>
    </div>
    <transition name="p-collapsible" v-bind="ptm('transition')">
      <div v-show="!d_collapsed" :id="`${$id}_content`" :class="cx('contentContainer')" role="region" :aria-labelledby="`${$id}_header`" v-bind="ptm('contentContainer')">
        <div :class="cx('contentWrapper')" v-bind="ptm('contentWrapper')">
          <div :class="cx('content')" v-bind="ptm('content')">
            <slot />
          </div>
          <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
