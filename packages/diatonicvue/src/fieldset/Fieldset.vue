<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import MinusIcon from '@diatonicvue/icons/minus'
import PlusIcon from '@diatonicvue/icons/plus'
import { cn } from 'diatonicuix/utils'
import FieldsetStyle from 'diatonicvue/fieldset/style'
import vRipple from 'diatonicvue/ripple'
import { computed, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'Fieldset',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  legend: String,
  toggleable: Boolean,
  collapsed: Boolean,
  toggleButtonProps: {
    type: null,
    default: null,
  },
})

const emit = defineEmits(['update:collapsed', 'toggle'])

// Mirrors the original's `data() { d_collapsed }`. Rides `state` for the
// `$params.state`/`$data` surface (FieldsetState contract).
const d_collapsed = ref(props.collapsed)

const state = reactive({ d_collapsed })

watch(() => props.collapsed, (newValue) => {
  d_collapsed.value = newValue
})

const base = useBaseComponent(props, {
  style: FieldsetStyle,
  state,
})

const buttonAriaLabel = computed(() => {
  return props.toggleButtonProps && props.toggleButtonProps.ariaLabel
    ? props.toggleButtonProps.ariaLabel
    : props.legend
})

const dataP = computed(() => {
  return cn({
    toggleable: props.toggleable,
  })
})

// Spec-gated: `wrapper.vm.toggle({})` is a DIRECT vm call — kept as a
// top-level binding (not in facade `exposed`) per the VTU spy-routing rule.
function toggle(event: Event) {
  d_collapsed.value = !d_collapsed.value
  emit('update:collapsed', d_collapsed.value)
  emit('toggle', {
    originalEvent: event,
    value: d_collapsed.value,
  })
}

function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
    toggle(event)
    event.preventDefault()
  }
}

// Provide $pcFieldset and $parentInstance (mirroring BaseFieldset's provide
// topology)
provide('$pcFieldset', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <fieldset :class="base.cx('root')" :data-p="dataP" v-bind="base.ptmi('root')">
    <legend :class="base.cx('legend')" :data-p="dataP" v-bind="base.ptm('legend')">
      <slot name="legend" :toggleCallback="toggle">
        <span v-if="!toggleable" :id="`${base.$id.value}_header`" :class="base.cx('legendLabel')" v-bind="base.ptm('legendLabel')">{{ legend }}</span>
        <button
          v-if="toggleable"
          :id="`${base.$id.value}_header`"
          v-ripple
          type="button"
          :aria-controls="`${base.$id.value}_content`"
          :aria-expanded="!d_collapsed"
          :aria-label="buttonAriaLabel"
          :class="base.cx('toggleButton')"
          v-bind="{ ...toggleButtonProps, ...base.ptm('toggleButton') }"
          @click="toggle"
          @keydown="onKeyDown"
        >
          <!-- TODO: togglericon deprecated since v4.0 -->
          <slot :name="$slots.toggleicon ? 'toggleicon' : 'togglericon'" :collapsed="d_collapsed" :class="base.cx('toggleIcon')">
            <component :is="d_collapsed ? PlusIcon : MinusIcon" :class="base.cx('toggleIcon')" v-bind="base.ptm('toggleIcon')" />
          </slot>
          <span :class="base.cx('legendLabel')" v-bind="base.ptm('legendLabel')">{{ legend }}</span>
        </button>
      </slot>
    </legend>
    <transition name="p-collapsible" v-bind="base.ptm('transition')">
      <div v-show="!d_collapsed" :id="`${base.$id.value}_content`" :class="base.cx('contentContainer')" role="region" :aria-labelledby="`${base.$id.value}_header`" v-bind="base.ptm('contentContainer')">
        <div :class="base.cx('contentWrapper')" v-bind="base.ptm('contentWrapper')">
          <div :class="base.cx('content')" v-bind="base.ptm('content')">
            <slot />
          </div>
        </div>
      </div>
    </transition>
  </fieldset>
</template>
