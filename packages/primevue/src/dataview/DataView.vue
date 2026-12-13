<script setup lang="ts">
import type { PropType } from 'vue'
import { localeComparator, resolveFieldData, sort } from '@primeuix/utils/object'
import { baseComponentProps, useBaseComponent } from '@primevue/core/usebase'
import DataViewStyle from 'primevue/dataview/style'
import DVPaginator from 'primevue/paginator'
import { computed, provide, reactive, ref, watch } from 'vue'

defineOptions({
  name: 'DataView',
  inheritAttrs: false,
})

// Props verbatim from BaseDataView.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  value: {
    type: Array,
    default: null,
  },
  layout: {
    type: String,
    default: 'list',
  },
  rows: {
    type: Number,
    default: 0,
  },
  first: {
    type: Number,
    default: 0,
  },
  totalRecords: {
    type: Number,
    default: 0,
  },
  paginator: {
    type: Boolean,
    default: false,
  },
  paginatorPosition: {
    type: String,
    default: 'bottom',
  },
  alwaysShowPaginator: {
    type: Boolean,
    default: true,
  },
  paginatorTemplate: {
    type: String,
    default: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
  },
  pageLinkSize: {
    type: Number,
    default: 5,
  },
  rowsPerPageOptions: {
    type: Array as PropType<number[]>,
    default: null,
  },
  currentPageReportTemplate: {
    type: String,
    default: '({currentPage} of {totalPages})',
  },
  sortField: {
    type: [String, Function],
    default: null,
  },
  sortOrder: {
    type: Number,
    default: null,
  },
  lazy: {
    type: Boolean,
    default: false,
  },
  dataKey: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['update:first', 'update:rows', 'page'])

// Mirrors the original's `data()` state (DataViewState contract). The
// reactive mirror backs the `$params.state` / `$data` channel for PT
// callbacks (TabView precedent).
const d_first = ref(props.first)
const d_rows = ref(props.rows)
const state = reactive({ d_first, d_rows })

const base = useBaseComponent(props, { style: DataViewStyle, state })

// Provide $pcDataView and $parentInstance (mirroring BaseDataView's provide
// topology) so child components and legacy $parentInstance consumers see
// this instance.
provide('$pcDataView', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const getTotalRecords = computed(() => {
  if (props.totalRecords)
    return props.totalRecords
  else return props.value ? props.value.length : 0
})

const empty = computed(() => {
  return !props.value || props.value.length === 0
})

const emptyMessageText = computed(() => {
  return base.hostInstance.$primevue.config?.locale?.emptyMessage || ''
})

const paginatorTop = computed(() => {
  return props.paginator && (props.paginatorPosition !== 'bottom' || props.paginatorPosition === 'both')
})

const paginatorBottom = computed(() => {
  return props.paginator && (props.paginatorPosition !== 'top' || props.paginatorPosition === 'both')
})

const items = computed(() => {
  if (props.value && props.value.length) {
    let data = props.value

    if (data && data.length && props.sortField) {
      data = sortFn()!
    }

    if (props.paginator) {
      const first = props.lazy ? 0 : d_first.value

      return data.slice(first, first + d_rows.value)
    }
    else {
      return data
    }
  }
  else {
    return null
  }
})

// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars -- getKey kept for API parity (public method on the original; not read internally)
function getKey(item: any, index: number) {
  return props.dataKey
    ? resolveFieldData(item, props.dataKey)
    : index
}

function onPage(event: any) {
  d_first.value = event.first
  d_rows.value = event.rows

  emit('update:first', d_first.value)
  emit('update:rows', d_rows.value)
  emit('page', event)
}

// NB: renamed from the original's `sort` method — the `sort` util imported
// from '@primeuix/utils/object' would collide with it (Carousel `isCircularFn`
// precedent). Behavior identical.
function sortFn() {
  if (props.value) {
    const value = [...props.value]
    const comparer = localeComparator()

    value.sort((data1, data2) => {
      const value1 = resolveFieldData(data1, props.sortField)
      const value2 = resolveFieldData(data2, props.sortField)

      return sort(value1, value2, props.sortOrder, comparer)
    })

    return value
  }
  else {
    return null
  }
}

function resetPage() {
  d_first.value = 0
  emit('update:first', d_first.value)
}

watch(() => props.first, (newValue) => {
  d_first.value = newValue
})

watch(() => props.rows, (newValue) => {
  d_rows.value = newValue
})

watch(() => props.sortField, () => {
  resetPage()
})

watch(() => props.sortOrder, () => {
  resetPage()
})
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div v-if="$slots.header" :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" />
    </div>
    <DVPaginator
      v-if="paginatorTop"
      :rows="d_rows"
      :first="d_first"
      :total-records="getTotalRecords"
      :page-link-size="pageLinkSize"
      :template="paginatorTemplate"
      :rows-per-page-options="rowsPerPageOptions"
      :current-page-report-template="currentPageReportTemplate"
      :class="base.cx('pcPaginator', { position: 'top' })"
      :always-show="alwaysShowPaginator"
      :unstyled="unstyled"
      :pt="base.ptm('pcPaginator')"
      @page="onPage($event)"
    >
      <template v-if="$slots.paginatorcontainer" #container="slotProps">
        <slot
          name="paginatorcontainer"
          :first="slotProps.first"
          :last="slotProps.last"
          :rows="slotProps.rows"
          :page="slotProps.page"
          :page-count="slotProps.pageCount"
          :page-links="slotProps.pageLinks"
          :total-records="slotProps.totalRecords"
          :first-page-callback="slotProps.firstPageCallback"
          :last-page-callback="slotProps.lastPageCallback"
          :prev-page-callback="slotProps.prevPageCallback"
          :next-page-callback="slotProps.nextPageCallback"
          :row-change-callback="slotProps.rowChangeCallback"
          :change-page-callback="slotProps.changePageCallback"
        />
      </template>
      <template v-if="$slots.paginatorstart" #start>
        <slot name="paginatorstart" />
      </template>
      <template v-if="$slots.paginatorend" #end>
        <slot name="paginatorend" />
      </template>
    </DVPaginator>
    <div :class="base.cx('content')" v-bind="base.ptm('content')">
      <template v-if="!empty">
        <slot v-if="$slots.list && layout === 'list'" name="list" :items="items" />
        <slot v-if="$slots.grid && layout === 'grid'" name="grid" :items="items" />
      </template>
      <div v-else :class="base.cx('emptyMessage')" v-bind="base.ptm('emptyMessage')">
        <slot name="empty" :layout="layout">
          {{ emptyMessageText }}
        </slot>
      </div>
    </div>
    <DVPaginator
      v-if="paginatorBottom"
      :rows="d_rows"
      :first="d_first"
      :total-records="getTotalRecords"
      :page-link-size="pageLinkSize"
      :template="paginatorTemplate"
      :rows-per-page-options="rowsPerPageOptions"
      :current-page-report-template="currentPageReportTemplate"
      :class="base.cx('pcPaginator', { position: 'bottom' })"
      :always-show="alwaysShowPaginator"
      :unstyled="unstyled"
      :pt="base.ptm('pcPaginator')"
      @page="onPage($event)"
    >
      <template v-if="$slots.paginatorcontainer" #container="slotProps">
        <slot
          name="paginatorcontainer"
          :first="slotProps.first"
          :last="slotProps.last"
          :rows="slotProps.rows"
          :page="slotProps.page"
          :page-count="slotProps.pageCount"
          :page-links="slotProps.pageLinks"
          :total-records="slotProps.totalRecords"
          :first-page-callback="slotProps.firstPageCallback"
          :last-page-callback="slotProps.lastPageCallback"
          :prev-page-callback="slotProps.prevPageCallback"
          :next-page-callback="slotProps.nextPageCallback"
          :row-change-callback="slotProps.rowChangeCallback"
          :change-page-callback="slotProps.changePageCallback"
        />
      </template>
      <template v-if="$slots.paginatorstart" #start>
        <slot name="paginatorstart" />
      </template>
      <template v-if="$slots.paginatorend" #end>
        <slot name="paginatorend" />
      </template>
    </DVPaginator>
    <div v-if="$slots.footer" :class="base.cx('footer')" v-bind="base.ptm('footer')">
      <slot name="footer" />
    </div>
  </div>
</template>
