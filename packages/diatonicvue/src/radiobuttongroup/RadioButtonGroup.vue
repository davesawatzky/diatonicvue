<script setup lang="ts">
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { uuid } from 'diatonicuix/utils'
import RadioButtonGroupStyle from 'diatonicvue/radiobuttongroup/style'
import { onMounted, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'RadioButtonGroup',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
})

// Mirrors the BaseEditableHolder chain's emits declaration (the component
// itself emits nothing — declared for attrs-fallthrough parity).
defineEmits(['update:modelValue', 'value-change'])

// Mirrors the original's `data() { groupName }`. Rides `state` for the
// `$params.state`/`$data` surface AND `exposed` for the inject channel.
const groupName = ref<string | undefined>(props.name)

// $data key order: BaseEditableHolder merge puts `d_value` first, then the
// own `groupName` (7a enumeration-order rule).
const state = reactive({ d_value: undefined as unknown, groupName })

watch(() => props.name, (newValue) => {
  groupName.value = newValue || uuid('radiobutton-group-')
})

onMounted(() => {
  groupName.value = groupName.value || uuid('radiobutton-group-')
})

// RadioButtonStyle reads `instance.$pcRadioButtonGroup.$invalid` and
// RadioButton reads groupName/d_value/writeValue through the facade — the
// facade has no state fallback, so all four ride `exposed` (the carry-over
// $invalid flag).
const exposed: Record<string, unknown> = {
  groupName,
  $invalid: undefined,
  writeValue: undefined,
}

const base = useBaseEditableHolder(props, {
  style: RadioButtonGroupStyle,
  exposed,
  state,
})

state.d_value = base.d_value

exposed.d_value = base.d_value
exposed.writeValue = base.writeValue
exposed.$invalid = base.$invalid

// Provide $pcRadioButtonGroup and $parentInstance (mirroring
// BaseRadioButtonGroup's provide topology)
provide('$pcRadioButtonGroup', base.hostInstance)
provide('$parentInstance', base.hostInstance)
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <slot />
  </div>
</template>
