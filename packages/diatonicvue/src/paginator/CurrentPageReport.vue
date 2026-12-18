<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { computed } from 'vue'

defineOptions({
  name: 'CurrentPageReport',
})

const props = defineProps({
  ...baseComponentProps,
  // Own props (verbatim — CurrentPageReport extends BaseComponent directly).
  pageCount: {
    type: Number,
    default: 0,
  },
  currentPage: {
    type: Number,
    default: 0,
  },
  page: {
    type: Number,
    default: 0,
  },
  first: {
    type: Number,
    default: 0,
  },
  rows: {
    type: Number,
    default: 0,
  },
  totalRecords: {
    type: Number,
    default: 0,
  },
  template: {
    type: String,
    default: '({currentPage} of {totalPages})',
  },
})

// Declares `hostName: 'Paginator'` — the host walker resolves Paginator's
// $style through the `$parentInstance` chain (DockSub/ToastMessage
// precedent) → no own style, no state, no exposed.
const base = useBaseComponent(props, { hostName: 'Paginator' })

const text = computed(() => {
  const text = props.template
    .replace('{currentPage}', String(props.currentPage))
    .replace('{totalPages}', String(props.pageCount))
    .replace('{first}', String(props.pageCount > 0
      ? props.first + 1
      : 0))
    .replace('{last}', String(Math.min(props.first + props.rows, props.totalRecords)))
    .replace('{rows}', String(props.rows))
    .replace('{totalRecords}', String(props.totalRecords))

  return text
})
</script>

<template>
  <span :class="base.cx('current')" v-bind="base.ptm('current')">{{ text }}</span>
</template>
