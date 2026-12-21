<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { cn } from 'diatonicuix/utils'
import { equals } from 'diatonicuix/utils/object'
import RadioButtonStyle from 'diatonicvue/radiobutton/style'
import { computed, inject, provide } from 'vue'

defineOptions({
  name: 'RadioButton',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // untyped/null-type props mirror BaseRadioButton (`value: null` normalizes to `{}`)
  value: null,
  binary: Boolean,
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

interface PcRadioButtonGroupShape {
  groupName: string | undefined
  d_value: unknown
  writeValue: (value: unknown, event?: unknown) => void
}

// BaseRadioButton injects $pcRadioButtonGroup (provided by RadioButtonGroup;
// the style callback reads it through the facade, so it is exposed below).
const $pcRadioButtonGroup = inject<PcRadioButtonGroupShape | undefined>('$pcRadioButtonGroup', undefined)

// Style callbacks read checked/$pcRadioButtonGroup/$invalid/$variant through
// the facade; the exposed object is filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: RadioButtonStyle,
  exposed: styleExposed,
})

const { d_value, writeValue, $invalid, $variant, $formName } = base

const groupName = computed(() => {
  return $pcRadioButtonGroup ? $pcRadioButtonGroup.groupName : $formName.value
})

const checked = computed(() => {
  const value = $pcRadioButtonGroup ? $pcRadioButtonGroup.d_value : d_value.value

  return value != null && (props.binary
    ? !!value
    : equals(value, props.value))
})

const dataP = computed(() => {
  return cn({
    invalid: $invalid.value,
    checked: checked.value,
    disabled: props.disabled,
    filled: $variant.value === 'filled',
    [props.size]: props.size,
  })
})

Object.assign(styleExposed, {
  checked,
  $pcRadioButtonGroup,
  $invalid,
  $variant,
})

// Provide $pcRadioButton and $parentInstance (mirroring BaseRadioButton's provide topology)
provide('$pcRadioButton', base.hostInstance)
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
    const newModelValue = props.binary
      ? !checked.value
      : props.value

    $pcRadioButtonGroup
      ? $pcRadioButtonGroup.writeValue(newModelValue, event)
      : writeValue(newModelValue, event)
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
  <div :class="base.cx('root')" v-bind="getPTOptions('root')" :data-p-checked="checked" :data-p-disabled="disabled" :data-p="dataP">
    <input
      :id="inputId" type="radio" :class="[base.cx('input'), inputClass]" :style="inputStyle" :value="value" :name="groupName" :checked="checked" :tabindex="tabindex" :disabled="disabled" :readonly="readonly"
      :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" :aria-invalid="invalid || undefined" v-bind="getPTOptions('input')" @focus="onFocus" @blur="onBlur" @change="onChange"
    >
    <div :class="base.cx('box')" v-bind="getPTOptions('box')" :data-p="dataP">
      <div :class="base.cx('icon')" v-bind="getPTOptions('icon')" :data-p="dataP" />
    </div>
  </div>
</template>
