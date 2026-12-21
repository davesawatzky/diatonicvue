<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { cn } from 'diatonicuix/utils'
import { equals, resolveFieldData } from 'diatonicuix/utils/object'
import SelectButtonStyle from 'diatonicvue/selectbutton/style'
import ToggleButton from 'diatonicvue/togglebutton'
import { computed, provide } from 'vue'

// The original registered a `ripple` directive that the template never uses
// (vestigial) — dropped; custom component options are not declarable here.

defineOptions({
  name: 'SelectButton',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  options: Array,
  // untyped/null-type props mirror BaseSelectButton (`type: null` normalizes to `{}`)
  optionLabel: null,
  optionValue: null,
  optionDisabled: null,
  multiple: Boolean,
  allowEmpty: {
    type: Boolean,
    default: true,
  },
  dataKey: null,
  ariaLabelledby: {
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

const emit = defineEmits(['update:modelValue', 'value-change', 'change'])

// Style callbacks read $invalid through the facade; the exposed object is
// filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: SelectButtonStyle,
  exposed: styleExposed,
})

const { d_value, writeValue, $invalid } = base

Object.assign(styleExposed, {
  $invalid,
})

// Provide $pcSelectButton and $parentInstance (mirroring BaseSelectButton's provide topology)
provide('$pcSelectButton', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const equalityKey = computed(() => {
  return props.optionValue ? null : props.dataKey
})

const dataP = computed(() => {
  return cn({
    invalid: $invalid.value,
  })
})

function getOptionLabel(option: unknown) {
  return props.optionLabel
    ? resolveFieldData(option, props.optionLabel)
    : option
}

function getOptionValue(option: unknown) {
  return props.optionValue
    ? resolveFieldData(option, props.optionValue)
    : option
}

function getOptionRenderKey(option: unknown) {
  return props.dataKey
    ? resolveFieldData(option, props.dataKey)
    : getOptionLabel(option)
}

function isOptionDisabled(option: unknown) {
  return props.optionDisabled
    ? resolveFieldData(option, props.optionDisabled)
    : false
}

function isOptionReadonly(option: unknown) {
  if (props.allowEmpty)
    return false

  const selected = isSelected(option)

  if (props.multiple) {
    return selected && d_value.value.length === 1
  }
  else {
    return selected
  }
}

function onOptionSelect(event: Event, option: unknown, index?: number) {
  if (props.disabled || isOptionDisabled(option) || isOptionReadonly(option)) {
    return
  }

  const selected = isSelected(option)
  const optionValue = getOptionValue(option)
  let newValue: unknown

  if (props.multiple) {
    if (selected) {
      newValue = d_value.value.filter((val: unknown) => !equals(val, optionValue, equalityKey.value))
      if (!props.allowEmpty && (newValue as unknown[]).length === 0)
        return
    }
    else {
      newValue = d_value.value
        ? [...d_value.value, optionValue]
        : [optionValue]
    }
  }
  else {
    if (selected && !props.allowEmpty)
      return
    newValue = selected ? null : optionValue
  }

  writeValue(newValue, event)
  emit('change', { originalEvent: event, value: newValue })
}

function isSelected(option: unknown) {
  let selected = false
  const optionValue = getOptionValue(option)

  if (props.multiple) {
    if (d_value.value) {
      for (const val of d_value.value) {
        if (equals(val, optionValue, equalityKey.value)) {
          selected = true
          break
        }
      }
    }
  }
  else {
    selected = equals(d_value.value, optionValue, equalityKey.value)
  }

  return selected
}
</script>

<template>
  <div :class="base.cx('root')" role="group" :aria-labelledby="ariaLabelledby" v-bind="base.ptmi('root')" :data-p="dataP">
    <template v-for="(option, index) of options" :key="getOptionRenderKey(option)">
      <ToggleButton
        :model-value="isSelected(option)"
        :on-label="getOptionLabel(option)"
        :off-label="getOptionLabel(option)"
        :disabled="disabled || isOptionDisabled(option)"
        :unstyled="unstyled"
        :size="size"
        :readonly="isOptionReadonly(option)"
        :pt="base.ptm('pcToggleButton')"
        @change="onOptionSelect($event, option, index)"
      >
        <template v-if="$slots.option" #default>
          <slot name="option" :option="option" :index="index">
            <span v-bind="base.ptm('pcToggleButton').label">{{ getOptionLabel(option) }}</span>
          </slot>
        </template>
      </ToggleButton>
    </template>
  </div>
</template>
