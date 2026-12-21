<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import StarIcon from '@diatonicvue/icons/star'
import StarFillIcon from '@diatonicvue/icons/starfill'
import { cn } from 'diatonicuix/utils'
import { focus, getFirstFocusableElement } from 'diatonicuix/utils/dom'
import RatingStyle from 'diatonicvue/rating/style'
import { computed, provide, ref } from 'vue'

// The original registered BanIcon but the template never uses it (vestigial)
// — dropped.

defineOptions({
  name: 'Rating',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  readonly: {
    type: Boolean,
    default: false,
  },
  stars: {
    type: Number,
    default: 5,
  },
  onIcon: {
    type: String,
    default: undefined,
  },
  offIcon: {
    type: String,
    default: undefined,
  },
})

const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'change',
  'focus',
  'blur',
])

// Mirrors the original's `data()` state.
const focusedOptionIndex = ref(-1)
const isFocusVisibleItem = ref(true)

// Style callbacks read d_value/focusedOptionIndex/isFocusVisibleItem/$invalid
// through the facade; the exposed object is filled after the call (lazy trap
// reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: RatingStyle,
  exposed: styleExposed,
})

const { d_value, writeValue, $invalid } = base

Object.assign(styleExposed, {
  d_value,
  focusedOptionIndex,
  isFocusVisibleItem,
  $invalid,
})

// Provide $pcRating and $parentInstance (mirroring BaseRating's provide topology)
provide('$pcRating', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const namex = computed(() => {
  return props.name || `${base.$attrSelector}_name`
})

const dataP = computed(() => {
  return cn({
    readonly: props.readonly,
    disabled: props.disabled,
  })
})

function getPTOptions(key: string, value: number) {
  return base.ptm(key, {
    context: {
      active: value <= d_value.value,
      focused: value === focusedOptionIndex.value,
    },
  })
}

function onOptionClick(event: MouseEvent, value: number) {
  if (!props.readonly && !props.disabled) {
    onOptionSelect(event, value)
    isFocusVisibleItem.value = false
    const firstFocusableEl = getFirstFocusableElement(event.currentTarget as HTMLElement)

    firstFocusableEl && focus(firstFocusableEl as HTMLElement)
  }
}

function onFocus(event: FocusEvent, value: number) {
  focusedOptionIndex.value = value
  // sourceCapabilities (Safari touch detection) is absent from lib.dom —
  // a structural mirror of the original's untyped read.
  isFocusVisibleItem.value = (event as FocusEvent & { sourceCapabilities?: { firesTouchEvents?: boolean } }).sourceCapabilities?.firesTouchEvents === false

  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focusedOptionIndex.value = -1
  emit('blur', event)
  base.formField.value.onBlur?.()
}

function onChange(event: Event, value: number) {
  onOptionSelect(event, value)
  isFocusVisibleItem.value = true
}

function onOptionSelect(event: Event, value: number) {
  if (focusedOptionIndex.value === value || d_value.value === value) {
    focusedOptionIndex.value = -1
    updateModel(event, null)
  }
  else {
    focusedOptionIndex.value = value
    updateModel(event, value || null)
  }
}

function updateModel(event: Event, value: number | null) {
  writeValue(value, event)
  emit('change', { originalEvent: event, value })
}

function starAriaLabel(value: number) {
  // Same channel as Options API `this.$diatonicvue...`: globalProperties in
  // production, VTU mocks through the component proxy in tests (Message rule).
  return value === 1
    ? base.hostInstance.$diatonicvue.config.locale.aria.star
    : base.hostInstance.$diatonicvue.config.locale.aria.stars.replace(/\{star\}/g, value)
}

function dataOption(value: number) {
  return cn({
    'readonly': props.readonly,
    'disabled': props.disabled,
    'active': value <= d_value.value,
    'focus-visible': value === focusedOptionIndex.value && isFocusVisibleItem.value,
  })
}
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')" :data-p="dataP">
    <template v-for="value in stars" :key="value">
      <div :class="base.cx('option', { value })" v-bind="getPTOptions('option', value)" :data-p-active="value <= d_value" :data-p-focused="value === focusedOptionIndex" :data-p="dataOption(value)" @click="onOptionClick($event, value)">
        <span class="p-hidden-accessible" v-bind="base.ptm('hiddenOptionInputContainer')" :data-p-hidden-accessible="true">
          <input
            type="radio" :value="value" :name="namex" :checked="d_value === value" :disabled="disabled" :readonly="readonly" :aria-label="starAriaLabel(value)" v-bind="base.ptm('hiddenOptionInput')"
            @focus="onFocus($event, value)" @blur="onBlur" @change="onChange($event, value)"
          >
        </span>
        <slot v-if="value <= d_value" name="onicon" :value="value" :toggleCallback="(event: Event) => onChange(event, value)" :class="base.cx('onIcon')">
          <component :is="onIcon ? 'span' : StarFillIcon" :class="[base.cx('onIcon'), onIcon]" v-bind="base.ptm('onIcon')" />
        </slot>
        <slot v-else name="officon" :value="value" :class="base.cx('offIcon')" :toggleCallback="(event: Event) => onChange(event, value)">
          <component :is="offIcon ? 'span' : StarIcon" :class="[base.cx('offIcon'), offIcon]" v-bind="base.ptm('offIcon')" />
        </slot>
      </div>
    </template>
  </div>
</template>
