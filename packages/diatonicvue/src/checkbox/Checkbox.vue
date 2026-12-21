<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import CheckIcon from '@diatonicvue/icons/check'
import MinusIcon from '@diatonicvue/icons/minus'
import { cn } from 'diatonicuix/utils'
import { contains, equals } from 'diatonicuix/utils/object'
import CheckboxStyle from 'diatonicvue/checkbox/style'
import { computed, inject, onMounted, onUpdated, provide, ref, watch } from 'vue'

defineOptions({
  name: 'Checkbox',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // untyped/null-type props mirror BaseCheckbox (`value: null` normalizes to `{}`)
  value: null,
  binary: Boolean,
  indeterminate: {
    type: Boolean,
    default: false,
  },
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
  required: {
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
  'update:indeterminate',
])

interface PcCheckboxGroupShape {
  groupName: string | undefined
  d_value: unknown
  writeValue: (value: unknown, event?: unknown) => void
}

// BaseCheckbox injects $pcCheckboxGroup (provided by CheckboxGroup; the style
// callback reads it through the facade, so it is exposed below).
const $pcCheckboxGroup = inject<PcCheckboxGroupShape | undefined>('$pcCheckboxGroup', undefined)

// Mirrors the original's `data() { d_indeterminate }`.
const d_indeterminate = ref(props.indeterminate)

// Template ref for `this.$refs.input` in updateIndeterminate().
const input = ref<HTMLInputElement | null>(null)

// Style callbacks read checked/$pcCheckboxGroup/$invalid/$variant through the
// facade; the exposed object is filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: CheckboxStyle,
  exposed: styleExposed,
})

const { d_value, writeValue, $invalid, $variant, $formName } = base

const groupName = computed(() => {
  return $pcCheckboxGroup ? $pcCheckboxGroup.groupName : $formName.value
})

const checked = computed(() => {
  const value = $pcCheckboxGroup ? $pcCheckboxGroup.d_value : d_value.value

  return d_indeterminate.value
    ? false
    : props.binary
      ? value === props.trueValue
      : contains(props.value, value)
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
  $pcCheckboxGroup,
  $invalid,
  $variant,
})

// Provide $pcCheckbox and $parentInstance (mirroring BaseCheckbox's provide topology)
provide('$pcCheckbox', base.hostInstance)
provide('$parentInstance', base.hostInstance)

watch(() => props.indeterminate, (newValue) => {
  d_indeterminate.value = newValue

  updateIndeterminate()
})

onMounted(() => {
  updateIndeterminate()
})

onUpdated(() => {
  updateIndeterminate()
})

function getPTOptions(key: string) {
  const _ptm = key === 'root'
    ? base.ptmi
    : base.ptm

  return _ptm(key, {
    context: {
      checked: checked.value,
      indeterminate: d_indeterminate.value,
      disabled: props.disabled,
    },
  })
}

function onChange(event: Event) {
  if (!props.disabled && !props.readonly) {
    const value = $pcCheckboxGroup ? $pcCheckboxGroup.d_value : d_value.value
    let newModelValue: unknown

    if (props.binary) {
      newModelValue = d_indeterminate.value
        ? props.trueValue
        : checked.value ? props.falseValue : props.trueValue
    }
    else {
      if (checked.value || d_indeterminate.value) {
        newModelValue = value.filter((val: unknown) => !equals(val, props.value))
      }
      else {
        newModelValue = value
          ? [...value, props.value]
          : [props.value]
      }
    }

    if (d_indeterminate.value) {
      d_indeterminate.value = false
      emit('update:indeterminate', d_indeterminate.value)
    }

    $pcCheckboxGroup
      ? $pcCheckboxGroup.writeValue(newModelValue, event)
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

function updateIndeterminate() {
  if (input.value) {
    input.value.indeterminate = d_indeterminate.value
  }
}
</script>

<template>
  <div :class="base.cx('root')" v-bind="getPTOptions('root')" :data-p-checked="checked" :data-p-indeterminate="d_indeterminate || undefined" :data-p-disabled="disabled" :data-p="dataP">
    <input
      :id="inputId" ref="input" type="checkbox" :class="[base.cx('input'), inputClass]" :style="inputStyle" :value="value" :name="groupName" :checked="checked" :tabindex="tabindex" :disabled="disabled" :readonly="readonly"
      :required="required" :aria-labelledby="ariaLabelledby" :aria-label="ariaLabel" :aria-invalid="invalid || undefined" v-bind="getPTOptions('input')" @focus="onFocus" @blur="onBlur" @change="onChange"
    >
    <div :class="base.cx('box')" v-bind="getPTOptions('box')" :data-p="dataP">
      <slot name="icon" :checked="checked" :indeterminate="d_indeterminate" :class="base.cx('icon')" :data-p="dataP">
        <CheckIcon v-if="checked" :class="base.cx('icon')" v-bind="getPTOptions('icon')" :data-p="dataP" />
        <MinusIcon v-else-if="d_indeterminate" :class="base.cx('icon')" v-bind="getPTOptions('icon')" :data-p="dataP" />
      </slot>
    </div>
  </div>
</template>
