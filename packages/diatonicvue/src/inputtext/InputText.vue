<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { cn } from 'diatonicuix/utils'
import InputTextStyle from 'diatonicvue/inputtext/style'
import { computed, mergeProps, provide } from 'vue'

defineOptions({
  name: 'InputText',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
})

// Style callbacks read $filled/$invalid/$variant/$fluid through the facade.
// Those members come from the composable's return, so the exposed object is
// filled AFTER the call — the facade's get/has traps read `options.exposed`
// lazily on every access (UseBaseComponent.ts), so late population works.
const styleExposed: Record<string, unknown> = {}

const base = useBaseInput(props, {
  style: InputTextStyle,
  exposed: styleExposed,
})

Object.assign(styleExposed, {
  $filled: base.$filled,
  $invalid: base.$invalid,
  $variant: base.$variant,
  $fluid: base.$fluid,
  // @deprecated public alias (use $filled); InputText.spec reads it via the vm
  filled: base.filled,
})

// Provide $pcInputText and $parentInstance (mirroring BaseInputText's provide topology)
provide('$pcInputText', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { d_value, writeValue, $invalid } = base

const attrs = computed(() => {
  return mergeProps(
    base.ptmi('root', {
      context: {
        filled: base.$filled.value,
        disabled: props.disabled,
      },
    }),
    base.formField.value,
  )
})

const dataP = computed(() => {
  return cn({
    invalid: base.$invalid.value,
    fluid: base.$fluid.value,
    filled: base.$variant.value === 'filled',
    [props.size]: props.size,
  })
})

function onInput(event: Event) {
  writeValue((event.target as HTMLInputElement).value, event)
}
</script>

<template>
  <input
    type="text" :class="base.cx('root')" :value="d_value" :name="name" :disabled="disabled" :aria-invalid="$invalid || undefined"
    :data-p="dataP" v-bind="attrs" @input="onInput"
  >
</template>
