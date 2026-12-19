<script setup lang="ts">
import type { HelperSet } from '@diatonicvue/core/utils'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ColumnStyle from 'diatonicvue/column/style'
import { inject, onMounted, onUnmounted, provide } from 'vue'

// Render-null registration stub: `<Column>` never renders — DataTable/TreeTable
// collect it through the injected `$columns` HelperSet instead (the slot VNodes
// are read via `d_columns.get(...)`). The explicit `render: () => null` mirrors
// the original's `render() { return null }` (comment-placeholder DOM) and keeps
// Vue from warning "Component is missing template or render function" —
// <script setup> has no template block, so the component would otherwise fall
// back to a NOOP render.
defineOptions({
  name: 'Column',
  inheritAttrs: false,
  render: () => null,
})

const props = defineProps({
  ...baseComponentProps,
  // BaseColumn.vue props (verbatim — <script setup> has no props inheritance)
  columnKey: {
    type: null,
    default: null,
  },
  field: {
    type: [String, Function],
    default: null,
  },
  sortField: {
    type: [String, Function],
    default: null,
  },
  filterField: {
    type: [String, Function],
    default: null,
  },
  dataType: {
    type: String,
    default: 'text',
  },
  sortable: {
    type: Boolean,
    default: false,
  },
  header: {
    type: null,
    default: null,
  },
  footer: {
    type: null,
    default: null,
  },
  style: {
    type: null,
    default: null,
  },
  class: {
    type: String,
    default: null,
  },
  headerStyle: {
    type: null,
    default: null,
  },
  headerClass: {
    type: String,
    default: null,
  },
  bodyStyle: {
    type: null,
    default: null,
  },
  bodyClass: {
    type: String,
    default: null,
  },
  footerStyle: {
    type: null,
    default: null,
  },
  footerClass: {
    type: String,
    default: null,
  },
  showFilterMenu: {
    type: Boolean,
    default: true,
  },
  showFilterOperator: {
    type: Boolean,
    default: true,
  },
  showClearButton: {
    type: Boolean,
    default: false,
  },
  showApplyButton: {
    type: Boolean,
    default: true,
  },
  showFilterMatchModes: {
    type: Boolean,
    default: true,
  },
  showAddButton: {
    type: Boolean,
    default: true,
  },
  filterMatchModeOptions: {
    type: Array,
    default: null,
  },
  maxConstraints: {
    type: Number,
    default: 2,
  },
  excludeGlobalFilter: {
    type: Boolean,
    default: false,
  },
  filterHeaderClass: {
    type: String,
    default: null,
  },
  filterHeaderStyle: {
    type: null,
    default: null,
  },
  filterMenuClass: {
    type: String,
    default: null,
  },
  filterMenuStyle: {
    type: null,
    default: null,
  },
  selectionMode: {
    type: String,
    default: null,
  },
  expander: {
    type: Boolean,
    default: false,
  },
  colspan: {
    type: Number,
    default: null,
  },
  rowspan: {
    type: Number,
    default: null,
  },
  rowReorder: {
    type: Boolean,
    default: false,
  },
  rowReorderIcon: {
    type: String,
    default: undefined,
  },
  reorderableColumn: {
    type: Boolean,
    default: true,
  },
  rowEditor: {
    type: Boolean,
    default: false,
  },
  frozen: {
    type: Boolean,
    default: false,
  },
  alignFrozen: {
    type: String,
    default: 'left',
  },
  exportable: {
    type: Boolean,
    default: true,
  },
  exportHeader: {
    type: String,
    default: null,
  },
  exportFooter: {
    type: String,
    default: null,
  },
  filterMatchMode: {
    type: String,
    default: null,
  },
  hidden: {
    type: Boolean,
    default: false,
  },
})

const base = useBaseComponent(props, {
  style: ColumnStyle,
})

// Provide $pcColumn and $parentInstance (mirroring BaseColumn's provide topology)
provide('$pcColumn', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Original: `inject: ['$columns']` (array form, no default — Vue dev-warns
// when no provider exists; the `?.` calls below handle the absence) +
// `mounted()`/`unmounted()` add/delete `this.$` — the public instance proxy's
// `$` resolves to the internal ComponentInternalInstance
// (publicPropertiesMap), so the converted stub registers `base.instance`,
// the very same object.
const $columns = inject<HelperSet | undefined>('$columns')

onMounted(() => {
  $columns?.add(base.instance)
})

onUnmounted(() => {
  $columns?.delete(base.instance)
})
</script>
