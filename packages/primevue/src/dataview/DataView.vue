<script>
import { localeComparator, resolveFieldData, sort } from '@primeuix/utils/object'
import Paginator from 'primevue/paginator'
import BaseDataView from './BaseDataView.vue'

export default {
  name: 'DataView',
  components: {
    DVPaginator: Paginator,
  },
  extends: BaseDataView,
  inheritAttrs: false,
  emits: ['update:first', 'update:rows', 'page'],
  data() {
    return {
      d_first: this.first,
      d_rows: this.rows,
    }
  },
  computed: {
    getTotalRecords() {
      if (this.totalRecords)
        return this.totalRecords
      else return this.value ? this.value.length : 0
    },
    empty() {
      return !this.value || this.value.length === 0
    },
    emptyMessageText() {
      return this.$primevue.config?.locale?.emptyMessage || ''
    },
    paginatorTop() {
      return this.paginator && (this.paginatorPosition !== 'bottom' || this.paginatorPosition === 'both')
    },
    paginatorBottom() {
      return this.paginator && (this.paginatorPosition !== 'top' || this.paginatorPosition === 'both')
    },
    items() {
      if (this.value && this.value.length) {
        let data = this.value

        if (data && data.length && this.sortField) {
          data = this.sort()
        }

        if (this.paginator) {
          const first = this.lazy ? 0 : this.d_first

          return data.slice(first, first + this.d_rows)
        }
        else {
          return data
        }
      }
      else {
        return null
      }
    },
  },
  watch: {
    first(newValue) {
      this.d_first = newValue
    },
    rows(newValue) {
      this.d_rows = newValue
    },
    sortField() {
      this.resetPage()
    },
    sortOrder() {
      this.resetPage()
    },
  },
  methods: {
    getKey(item, index) {
      return this.dataKey
        ? resolveFieldData(item, this.dataKey)
        : index
    },
    onPage(event) {
      this.d_first = event.first
      this.d_rows = event.rows

      this.$emit('update:first', this.d_first)
      this.$emit('update:rows', this.d_rows)
      this.$emit('page', event)
    },
    sort() {
      if (this.value) {
        const value = [...this.value]
        const comparer = localeComparator()

        value.sort((data1, data2) => {
          const value1 = resolveFieldData(data1, this.sortField)
          const value2 = resolveFieldData(data2, this.sortField)

          return sort(value1, value2, this.sortOrder, comparer)
        })

        return value
      }
      else {
        return null
      }
    },
    resetPage() {
      this.d_first = 0
      this.$emit('update:first', this.d_first)
    },
  },
}
</script>

<template>
  <div :class="cx('root')" v-bind="ptmi('root')">
    <div v-if="$slots.header" :class="cx('header')" v-bind="ptm('header')">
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
      :class="cx('pcPaginator', { position: 'top' })"
      :always-show="alwaysShowPaginator"
      :unstyled="unstyled"
      :pt="ptm('pcPaginator')"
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
    <div :class="cx('content')" v-bind="ptm('content')">
      <template v-if="!empty">
        <slot v-if="$slots.list && layout === 'list'" name="list" :items="items" />
        <slot v-if="$slots.grid && layout === 'grid'" name="grid" :items="items" />
      </template>
      <div v-else :class="cx('emptyMessage')" v-bind="ptm('emptyMessage')">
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
      :class="cx('pcPaginator', { position: 'bottom' })"
      :always-show="alwaysShowPaginator"
      :unstyled="unstyled"
      :pt="ptm('pcPaginator')"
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
    <div v-if="$slots.footer" :class="cx('footer')" v-bind="ptm('footer')">
      <slot name="footer" />
    </div>
  </div>
</template>
