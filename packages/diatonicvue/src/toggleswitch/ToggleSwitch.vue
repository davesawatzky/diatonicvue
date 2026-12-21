<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { cn } from 'diatonicuix/utils'
import ToggleSwitchStyle from 'diatonicvue/toggleswitch/style'
import { computed, provide } from 'vue'

defineOptions({
  name: 'ToggleSwitch',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  trueValue: {
    type: null,
    default: true,
  },
  falseValue: {
    type: null,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  tabindex: {
    type: Number,
    default: null,
  },
  inputId: {
    type: String,
    default: null,
  },
  inputClass: {
    type: [String, Object],
    default: null,
  },
  inputStyle: {
    type: Object,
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
})

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'focus',
  'blur',
])

// Style callbacks read checked/$invalid through the facade; the exposed object
// is filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: ToggleSwitchStyle,
  exposed: styleExposed,
})

const { d_value, writeValue } = base

const checked = computed(() => {
  return d_value.value === props.trueValue
})

const dataP = computed(() => {
  return cn({
    checked: checked.value,
    disabled: props.disabled,
    invalid: base.$invalid.value,
  })
})

Object.assign(styleExposed, {
  checked,
  $invalid: base.$invalid,
})

// Provide $pcToggleSwitch and $parentInstance (mirroring BaseToggleSwitch's provide topology)
provide('$pcToggleSwitch', base.hostInstance)
provide('$parentInstance', base.hostInstance)

function getPTOptions(key: string) {
  const _ptm = key === 'root'
    ? base.ptmi
    : base.ptm

  return _ptm(key, {
    context: {
      checked: checked.value,
      disabled: props.disabled,
    },
  })
}

function onChange(event: Event) {
  if (!props.disabled && !props.readonly) {
    const newValue = checked.value ? props.falseValue : props.trueValue

    writeValue(newValue, event)
    emit('change', event)
  }
}

function onFocus(event: Event) {
  emit('focus', event)
}

function onBlur(event: Event) {
  emit('blur', event)
  base.formField.value.onBlur?.(event)
}
</script>

<template>
  <div :class="base.cx('root')" :style="base.sx('root')" v-bind="getPTOptions('root')" :data-p-checked="checked" :data-p-disabled="disabled" :data-p="dataP">
    <input
      :id="inputId" type="checkbox" role="switch" :class="[base.cx('input'), inputClass]" :style="inputStyle" :checked="checked" :tabindex="tabindex" :disabled="disabled" :readonly="readonly"
      :aria-checked="checked" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" :aria-invalid="invalid || undefined" v-bind="getPTOptions('input')" @focus="onFocus" @blur="onBlur" @change="onChange"
    >
    <div :class="base.cx('slider')" v-bind="getPTOptions('slider')" :data-p="dataP">
      <div :class="base.cx('handle')" v-bind="getPTOptions('handle')" :data-p="dataP">
        <slot name="handle" :checked="checked" />
      </div>
    </div>
  </div>
</template>
