<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import Checkbox from 'diatonicvue/checkbox'
import { computed, mergeProps } from 'vue'

defineOptions({
  name: 'HeaderCheckbox',
  // The original declares `hostName: 'DataTable'` — HeaderCheckbox has no own
  // style, so the host walk resolves DataTable's facade (and DataTableStyle)
  // through the `$parentInstance` chain (ToastMessage/TreeNode precedent).
  hostName: 'DataTable',
})

const props = defineProps({
  ...baseComponentProps,
  checked: null,
  disabled: null,
  column: null,
  headerCheckboxIconTemplate: {
    type: Function,
    default: null,
  },
})

const emit = defineEmits(['change'])

// Facade-read surface for the column PT callbacks' `parent.instance` reads.
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { exposed })

const headerCheckboxAriaLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.aria
    ? (props.checked ? base.hostInstance.$diatonicvue.config.locale.aria.selectAll : base.hostInstance.$diatonicvue.config.locale.aria.unselectAll)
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
      checked: props.checked,
      disabled: props.disabled,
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
  emit('change', {
    originalEvent: event,
    checked: !props.checked,
  })
}

Object.assign(exposed, {
  headerCheckboxAriaLabel,
  getColumnPT,
  getColumnProp,
  onChange,
})
</script>

<template>
  <Checkbox :model-value="checked" :binary="true" :disabled="disabled" :aria-label="headerCheckboxAriaLabel" :unstyled="unstyled" :pt="getColumnPT('pcHeaderCheckbox')" @change="onChange">
    <template #icon="slotProps">
      <component :is="headerCheckboxIconTemplate" v-if="headerCheckboxIconTemplate" :checked="slotProps.checked" :class="slotProps.class" />
      <!-- <CheckIcon v-else-if="!headerCheckboxIconTemplate && slotProps.checked" :class="slotProps.class" v-bind="getColumnPT('pcHeaderCheckbox')['icon']" /> -->
    </template>
  </Checkbox>
</template>
