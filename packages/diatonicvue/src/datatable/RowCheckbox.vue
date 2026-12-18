<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import CheckIcon from '@diatonicvue/icons/check'
import Checkbox from 'diatonicvue/checkbox'
import { computed, mergeProps, useAttrs } from 'vue'

defineOptions({
  name: 'RowCheckbox',
  // The original declares `hostName: 'DataTable'` — RowCheckbox has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  value: null,
  checked: null,
  column: null,
  rowCheckboxIconTemplate: {
    type: Function,
    default: null,
  },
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

const checkboxAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? (props.checked ? base.hostInstance.$diatonicvue.config.locale.aria.selectRow : base.hostInstance.$diatonicvue.config.locale.aria.unselectRow)
    : undefined
})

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
  checkboxAriaLabel,
  getColumnPT,
  getColumnProp,
  onChange,
})
</script>

<template>
  <Checkbox :model-value="checked" :binary="true" :disabled="isDisabled" :aria-label="checkboxAriaLabel" :unstyled="unstyled" :pt="getColumnPT('pcRowCheckbox')" @change="onChange">
    <template #icon="slotProps">
      <component :is="rowCheckboxIconTemplate" v-if="rowCheckboxIconTemplate" :checked="slotProps.checked" :class="slotProps.class" />
      <CheckIcon v-else-if="!rowCheckboxIconTemplate && slotProps.checked" :class="slotProps.class" v-bind="getColumnPT('pcRowCheckbox.icon')" />
    </template>
  </Checkbox>
</template>
