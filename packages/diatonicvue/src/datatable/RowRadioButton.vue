<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import RadioButton from 'diatonicvue/radiobutton'
import { computed, mergeProps, useAttrs } from 'vue'

defineOptions({
  name: 'RowRadioButton',
  // The original declares `hostName: 'DataTable'` — RowRadioButton has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  value: null,
  checked: null,
  name: null,
  column: null,
  index: {
    type: Number,
    default: null,
  },
})

const emit = defineEmits(['change'])
const attrs = useAttrs()

// NB: `$attrs.disabled` (unknown) -> boolean prop; the cast lives in
// script because vue's expression compiler does not strip template
// `as` casts. Runtime-identical pass-through.
const isDisabled = computed(() => attrs.disabled as boolean)

// Facade-read surface for the column PT callbacks' `parent.instance` reads.
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { exposed })

function getColumnPT(key: string) {
  const columnMetaData = {
    props: props.column.props,
    parent: {
      instance: base.hostInstance,
      props,
      state: base.hostInstance.$data,
    },
    context: {
      index: props.index,
      checked: props.checked,
      disabled: attrs.disabled,
    },
  }

  return mergeProps(base.ptm(`column.${key}`, { column: columnMetaData }), base.ptm(`column.${key}`, columnMetaData), base.ptmo(getColumnProp(), key, columnMetaData))
}

function getColumnProp() {
  return props.column.props && props.column.props.pt
    ? props.column.props.pt
    : undefined // @todo:
}

function onChange(event: Event) {
  if (!attrs.disabled) {
    emit('change', {
      originalEvent: event,
      data: props.value,
    })
  }
}

Object.assign(exposed, {
  getColumnPT,
  getColumnProp,
  onChange,
})
</script>

<template>
  <RadioButton :model-value="checked" :binary="true" :disabled="isDisabled" :name="name" :unstyled="unstyled" :pt="getColumnPT('pcRowRadiobutton')" @change="onChange" />
</template>
