<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import RPPSelect from 'diatonicvue/select'
import { computed } from 'vue'

defineOptions({
  name: 'RowsPerPageDropdown',
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — RowsPerPageDropdown extends BaseComponent
  // directly; `templates: null` normalizes to `{}` untyped, compiler passes
  // the option through verbatim).
  options: Array,
  rows: Number,
  disabled: Boolean,
  templates: null,
})

const emit = defineEmits(['rows-change'])

// Declares `hostName: 'Paginator'` — the host walker resolves Paginator's
// $style through the `$parentInstance` chain (DockSub/ToastMessage
// precedent) → no own style, no state, no exposed.
const base = useBaseComponent(props, { hostName: 'Paginator' })

const rowsOptions = computed(() => {
  const opts: { label: string, value: number }[] = []

  if (props.options) {
    for (let i = 0; i < props.options.length; i++) {
      opts.push({
        label: String(props.options[i]),
        value: props.options[i] as number,
      })
    }
  }

  return opts
})

function onChange(value: number) {
  emit('rows-change', value)
}
</script>

<template>
  <RPPSelect
    :model-value="rows"
    :options="rowsOptions"
    option-label="label"
    option-value="value"
    :class="base.cx('pcRowPerPageDropdown')"
    :disabled="disabled"
    :unstyled="unstyled"
    :pt="base.ptm('pcRowPerPageDropdown')"
    data-pc-group-section="pagedropdown"
    @update:model-value="onChange($event as number)"
  >
    <template v-if="templates.rowsperpagedropdownicon" #dropdownicon="slotProps">
      <component :is="templates.rowsperpagedropdownicon" :class="slotProps.class" />
    </template>
  </RPPSelect>
</template>
