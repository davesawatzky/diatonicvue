<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { cn } from 'diatonicuix/utils'
import { isNotEmpty } from 'diatonicuix/utils/object'
import vRipple from 'diatonicvue/ripple'
import ToggleButtonStyle from 'diatonicvue/togglebutton/style'
import { computed, provide, reactive } from 'vue'

defineOptions({
  name: 'ToggleButton',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  onIcon: String,
  offIcon: String,
  onLabel: {
    type: String,
    default: 'Yes',
  },
  offLabel: {
    type: String,
    default: 'No',
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: null,
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
  size: {
    type: String,
    default: null,
  },
  fluid: {
    type: Boolean,
    default: null,
  },
})

// Base-first emits union (BaseEditableHolder chain + own 'change').
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
])

// Mirrors the original's inherited `$data` ({ d_value } from
// BaseEditableHolder) for the `$params.state`/`$data` surface.
const state = reactive({ d_value: undefined as unknown })

// ToggleButtonStyle reads active/$invalid through the facade; the exposed
// object is filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: ToggleButtonStyle,
  exposed: styleExposed,
  state,
})

state.d_value = base.d_value

const { d_value, writeValue, formField, $invalid } = base

const active = computed(() => {
  return d_value.value === true
})

const hasLabel = computed(() => {
  return isNotEmpty(props.onLabel) && isNotEmpty(props.offLabel)
})

const label = computed(() => {
  return hasLabel.value
    ? (d_value.value ? props.onLabel : props.offLabel)
    : '\u00A0'
})

const dataP = computed(() => {
  return cn({
    checked: active.value,
    invalid: $invalid.value,
    [props.size]: props.size,
  })
})

Object.assign(styleExposed, {
  active,
  $invalid,
})

function getPTOptions(key: string) {
  const _ptm = key === 'root'
    ? base.ptmi
    : base.ptm

  return _ptm(key, {
    context: {
      active: active.value,
      disabled: props.disabled,
    },
  })
}

function onChange(event: Event) {
  if (!props.disabled && !props.readonly) {
    writeValue(!d_value.value, event)
    emit('change', event)
  }
}

function onBlur(event: Event) {
  formField.value.onBlur?.(event)
}

// Provide $pcToggleButton and $parentInstance (mirroring BaseToggleButton's
// provide topology)
provide('$pcToggleButton', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <button
    v-ripple
    type="button"
    :class="base.cx('root')"
    :tabindex="tabindex"
    :disabled="disabled"
    :aria-pressed="d_value"
    v-bind="getPTOptions('root')"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    :data-p-checked="active"
    :data-p-disabled="disabled"
    :data-p="dataP"
    @click="onChange"
    @blur="onBlur"
  >
    <span :class="base.cx('content')" v-bind="getPTOptions('content')" :data-p="dataP">
      <slot>
        <slot name="icon" :value="d_value" :class="base.cx('icon')">
          <span v-if="onIcon || offIcon" :class="[base.cx('icon'), d_value ? onIcon : offIcon]" v-bind="getPTOptions('icon')" />
        </slot>
        <span :class="base.cx('label')" v-bind="getPTOptions('label')">{{ label }}</span>
      </slot>
    </span>
  </button>
</template>
