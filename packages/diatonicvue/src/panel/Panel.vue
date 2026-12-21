<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import MinusIcon from '@diatonicvue/icons/minus'
import PlusIcon from '@diatonicvue/icons/plus'
import { cn } from 'diatonicuix/utils'
import Button from 'diatonicvue/button'
import PanelStyle from 'diatonicvue/panel/style'
import { computed, provide, ref, watch } from 'vue'

defineOptions({
  name: 'Panel',
})

const props = defineProps({
  ...baseComponentProps,
  header: String,
  toggleable: Boolean,
  collapsed: Boolean,
  toggleButtonProps: {
    type: Object,
    default: () => {
      return {
        severity: 'secondary',
        text: true,
        rounded: true,
      }
    },
  },
})

const emit = defineEmits(['update:collapsed', 'toggle'])

// Data — declared before useBaseComponent: the `state` option below reads it
const d_collapsed = ref(props.collapsed)

// Methods — `toggle` is the component's public method, referenced by the
// `exposed` option below, so it is declared before the call
function toggle(event: Event) {
  d_collapsed.value = !d_collapsed.value
  emit('update:collapsed', d_collapsed.value)
  emit('toggle', {
    originalEvent: event,
    value: d_collapsed.value,
  })
}

const base = useBaseComponent(props, {
  style: PanelStyle,
  // `$params.state` / `$data` for PT callbacks — mirrors the Options API
  // `data()` object (`Panel.d.ts` documents `state.d_collapsed`)
  state: {
    get d_collapsed() {
      return d_collapsed.value
    },
  },
  // Public surface for template refs and PT/style/injection consumers
  exposed: { toggle },
})

// Provide $pcPanel and $parentInstance (mirroring BasePanel's provide topology)
provide('$pcPanel', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Watcher
watch(() => props.collapsed, (newValue) => {
  d_collapsed.value = newValue
})

// Computeds
const buttonAriaLabel = computed(() => {
  return props.toggleButtonProps && props.toggleButtonProps.ariaLabel
    ? props.toggleButtonProps.ariaLabel
    : props.header
})

const dataP = computed(() => {
  return cn({
    toggleable: props.toggleable,
  })
})

function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
    toggle(event)
    event.preventDefault()
  }
}
</script>

<template>
  <div :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')">
    <div :class="base.cx('header')" :data-p="dataP" v-bind="base.ptm('header')">
      <slot :id="`${base.$id.value}_header`" name="header" :class="base.cx('title')" :collapsed="d_collapsed">
        <span v-if="props.header" :id="`${base.$id.value}_header`" :class="base.cx('title')" v-bind="base.ptm('title')">{{ props.header }}</span>
      </slot>
      <div :class="base.cx('headerActions')" v-bind="base.ptm('headerActions')">
        <slot name="icons" />
        <slot v-if="props.toggleable" name="togglebutton" :collapsed="d_collapsed" :toggleCallback="(event: Event) => toggle(event)" :keydownCallback="(event: KeyboardEvent) => onKeyDown(event)">
          <Button
            :id="`${base.$id.value}_header`" :class="base.cx('pcToggleButton')" :aria-label="buttonAriaLabel" :aria-controls="`${base.$id.value}_content`" :aria-expanded="!d_collapsed" :unstyled="props.unstyled"
            v-bind="props.toggleButtonProps" :pt="base.ptm('pcToggleButton')" @click="toggle($event)" @keydown="onKeyDown($event)"
          >
            <template #icon="slotProps">
              <!-- TODO: togglericon deprecated since v4.0 -->
              <slot :name="$slots.toggleicon ? 'toggleicon' : 'togglericon'" :collapsed="d_collapsed">
                <component :is="d_collapsed ? PlusIcon : MinusIcon" :class="slotProps.class" v-bind="base.ptm('pcToggleButton').icon" />
              </slot>
            </template>
          </Button>
        </slot>
      </div>
    </div>
    <transition name="p-collapsible" v-bind="base.ptm('transition')">
      <div v-show="!d_collapsed" :id="`${base.$id.value}_content`" :class="base.cx('contentContainer')" role="region" :aria-labelledby="`${base.$id.value}_header`" v-bind="base.ptm('contentContainer')">
        <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper')">
          <div :class="base.cx('content')" v-bind="base.ptm('content')">
            <slot />
          </div>
          <div v-if="$slots.footer" :class="base.cx('footer')" v-bind="base.ptm('footer')">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
