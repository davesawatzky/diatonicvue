<script setup lang="ts">
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { setAttribute } from '@primeuix/utils/dom'
import PaginatorStyle from 'diatonicvue/paginator/style'
import { computed, onMounted, provide, reactive, ref, watch } from 'vue'
import CurrentPageReport from './CurrentPageReport.vue'
import FirstPageLink from './FirstPageLink.vue'
import JumpToPageDropdown from './JumpToPageDropdown.vue'
import JumpToPageInput from './JumpToPageInput.vue'
import LastPageLink from './LastPageLink.vue'
import NextPageLink from './NextPageLink.vue'
import PageLinks from './PageLinks.vue'
import PrevPageLink from './PrevPageLink.vue'
import RowsPerPageDropdown from './RowsPerPageDropdown.vue'

defineOptions({
  name: 'Paginator',
  inheritAttrs: false,
})

// Props verbatim from BasePaginator.vue (<script setup> has no props
// inheritance).
const props = defineProps({
  ...baseComponentProps,
  totalRecords: {
    type: Number,
    default: 0,
  },
  rows: {
    type: Number,
    default: 0,
  },
  first: {
    type: Number,
    default: 0,
  },
  pageLinkSize: {
    type: Number,
    default: 5,
  },
  rowsPerPageOptions: {
    type: Array,
    default: null,
  },
  template: {
    type: [Object, String],
    default: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
  },
  currentPageReportTemplate: {
    type: null,
    default: '({currentPage} of {totalPages})',
  },
  alwaysShow: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['update:first', 'update:rows', 'page'])

// Mirrors the original's `data()` state (PaginatorState contract). The
// reactive mirror backs the `$params.state` / `$data` channel for PT
// callbacks (TabView precedent).
const d_first = ref(props.first)
const d_rows = ref(props.rows)
const state = reactive({ d_first, d_rows })

// The original's mutable non-reactive instance field (root-level custom
// option) → closure let (exact Options semantics; Dialog precedent).
let styleElement: HTMLStyleElement | null = null

function hasBreakpoints() {
  return typeof props.template === 'object'
}

const templateItems = computed(() => {
  let keys: Record<string, string | string[]> = {}

  if (hasBreakpoints()) {
    keys = props.template as Record<string, string>

    if (!keys.default) {
      keys.default = 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown'
    }

    for (const item in keys) {
      keys[item] = (props.template as Record<string, string>)[item].split(' ').map((value: string) => {
        return value.trim()
      })
    }

    return keys as Record<string, string[]>
  }

  keys.default = (props.template as string).split(' ').map((value: string) => {
    return value.trim()
  })

  return keys as Record<string, string[]>
})

const page = computed(() => {
  return Math.floor(d_first.value / d_rows.value)
})

const pageCount = computed(() => {
  return Math.ceil(props.totalRecords / d_rows.value)
})

const isFirstPage = computed(() => {
  return page.value === 0
})

const isLastPage = computed(() => {
  return page.value === pageCount.value - 1
})

const calculatePageLinkBoundaries = computed(() => {
  const numberOfPages = pageCount.value
  const visiblePages = Math.min(props.pageLinkSize, numberOfPages)

  // calculate range, keep current in middle if necessary
  let start = Math.max(0, Math.ceil(page.value - visiblePages / 2))
  const end = Math.min(numberOfPages - 1, start + visiblePages - 1)

  // check when approaching to last page
  const delta = props.pageLinkSize - (end - start + 1)

  start = Math.max(0, start - delta)

  return [start, end]
})

const pageLinks = computed(() => {
  const pageLinks = []
  const boundaries = calculatePageLinkBoundaries.value
  const start = boundaries[0]
  const end = boundaries[1]

  for (let i = start; i <= end; i++) {
    pageLinks.push(i + 1)
  }

  return pageLinks
})

const currentState = computed(() => {
  return {
    page: page.value,
    first: d_first.value,
    rows: d_rows.value,
  }
})

const empty = computed(() => {
  return pageCount.value === 0
})

const currentPage = computed(() => {
  return pageCount.value > 0
    ? page.value + 1
    : 0
})

const last = computed(() => {
  return Math.min(d_first.value + props.rows, props.totalRecords)
})

function changePage(p: number) {
  const pc = pageCount.value

  if (p >= 0 && p < pc) {
    d_first.value = d_rows.value * p
    const state = {
      page: p,
      first: d_first.value,
      rows: d_rows.value,
      pageCount: pc,
    }

    emit('update:first', d_first.value)
    emit('update:rows', d_rows.value)
    emit('page', state)
  }
}

function changePageToFirst(event: MouseEvent) {
  if (!isFirstPage.value) {
    changePage(0)
  }

  event.preventDefault()
}

function changePageToPrev(event: MouseEvent) {
  changePage(page.value - 1)
  event.preventDefault()
}

function changePageLink(event: { originalEvent: MouseEvent, value: number }) {
  changePage(event.value - 1)
  event.originalEvent.preventDefault()
}

function changePageToNext(event: MouseEvent) {
  changePage(page.value + 1)
  event.preventDefault()
}

function changePageToLast(event: MouseEvent) {
  if (!isLastPage.value) {
    changePage(pageCount.value - 1)
  }

  event.preventDefault()
}

function onRowChange(value: number) {
  d_rows.value = value
  changePage(page.value)
}

watch(() => props.first, (newValue) => {
  d_first.value = newValue
})

watch(() => props.rows, (newValue) => {
  d_rows.value = newValue
})

watch(() => props.totalRecords, (newValue) => {
  if (page.value > 0 && newValue && d_first.value >= newValue) {
    changePage(pageCount.value - 1)
  }
})

// Style-read + spec-read members surfaced through the facade:
// PaginatorStyle's paginator class reads `instance.hasBreakpoints()` and the
// spec reads pageCount/d_rows and calls changePageToLast/onRowChange.
const exposed: Record<string, unknown> = {
  hasBreakpoints,
  pageCount,
  d_rows,
  changePageToLast,
  onRowChange,
}

const base = useBaseComponent(props, { style: PaginatorStyle, exposed, state })

// Provide $pcPaginator and $parentInstance (mirroring BasePaginator's
// provide topology) so child components and legacy $parentInstance
// consumers see this instance.
provide('$pcPaginator', base.hostInstance)
provide('$parentInstance', base.hostInstance)

function createStyle() {
  if (hasBreakpoints() && !base.isUnstyled.value) {
    styleElement = document.createElement('style')
    styleElement.type = 'text/css'
    setAttribute(styleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
    document.body.appendChild(styleElement)

    let innerHTML = ''

    const keys = Object.keys(props.template as Record<string, string>)
    const sortedBreakpoints: Record<string, string> = {}

    keys.sort((a, b) => parseInt(a) - parseInt(b)).forEach((key) => {
      sortedBreakpoints[key] = (props.template as Record<string, string>)[key]
    })

    for (const [index, [key]] of Object.entries(Object.entries(sortedBreakpoints))) {
      let calculatedMinValue

      if (key !== 'default' && typeof Object.keys(sortedBreakpoints)[Number(index) - 1] === 'string') {
        calculatedMinValue = `${Number(Object.keys(sortedBreakpoints)[Number(index) - 1].slice(0, -2)) + 1}px`
      }
      else {
        calculatedMinValue = Object.keys(sortedBreakpoints)[Number(index) - 1]
      }

      const minValue = Object.entries(sortedBreakpoints)[Number(index) - 1]
        ? `and (min-width:${calculatedMinValue})`
        : ''

      if (key === 'default') {
        // NB: template-literal indentation is byte-faithful to the original
        // (probe-verified) — the literal's inner spacing is independent of
        // this block's code indentation.
        innerHTML += `
                            @media screen ${minValue} {
                                .p-paginator[${base.hostInstance.$attrSelector}],
                                    display: flex;
                                }
                            }
                        `
      }
      else {
        innerHTML += `
.p-paginator-${key} {
    display: none;
}
@media screen ${minValue} and (max-width: ${key}) {
    .p-paginator-${key} {
        display: flex;
    }

    .p-paginator-default{
        display: none;
    }
}
                    `
      }
    }

    styleElement.innerHTML = innerHTML
  }
}

function getAriaLabel(labelType: string) {
  return base.hostInstance.$diatonicvue.config.locale.aria ? base.hostInstance.$diatonicvue.config.locale.aria[labelType] : undefined
}

onMounted(() => {
  createStyle()
})
</script>

<template>
  <nav v-if="alwaysShow ? true : pageLinks && pageLinks.length > 1" v-bind="base.ptmi('paginatorContainer')">
    <div v-for="(value, key) in templateItems" :key="key" ref="paginator" :class="base.cx('paginator', { key })" v-bind="base.ptm('root')">
      <slot
        v-if="$slots.container"
        name="container"
        :first="d_first + 1"
        :last="last"
        :rows="d_rows"
        :page="page"
        :pageCount="pageCount"
        :pageLinks="pageLinks"
        :totalRecords="totalRecords"
        :firstPageCallback="changePageToFirst"
        :lastPageCallback="changePageToLast"
        :prevPageCallback="changePageToPrev"
        :nextPageCallback="changePageToNext"
        :rowChangeCallback="onRowChange"
        :changePageCallback="changePage"
      />
      <template v-else>
        <div v-if="$slots.start" :class="base.cx('contentStart')" v-bind="base.ptm('contentStart')">
          <slot name="start" :state="currentState" />
        </div>
        <div :class="base.cx('content')" v-bind="base.ptm('content')">
          <template v-for="item in value" :key="item">
            <FirstPageLink
              v-if="item === 'FirstPageLink'"
              :aria-label="getAriaLabel('firstPageLabel')"
              :template="$slots.firsticon || $slots.firstpagelinkicon"
              :disabled="isFirstPage || empty"
              :unstyled="unstyled"
              :pt="pt"
              @click="changePageToFirst($event)"
            />
            <PrevPageLink
              v-else-if="item === 'PrevPageLink'"
              :aria-label="getAriaLabel('prevPageLabel')"
              :template="$slots.previcon || $slots.prevpagelinkicon"
              :disabled="isFirstPage || empty"
              :unstyled="unstyled"
              :pt="pt"
              @click="changePageToPrev($event)"
            />
            <NextPageLink
              v-else-if="item === 'NextPageLink'"
              :aria-label="getAriaLabel('nextPageLabel')"
              :template="$slots.nexticon || $slots.nextpagelinkicon"
              :disabled="isLastPage || empty"
              :unstyled="unstyled"
              :pt="pt"
              @click="changePageToNext($event)"
            />
            <LastPageLink
              v-else-if="item === 'LastPageLink'"
              :aria-label="getAriaLabel('lastPageLabel')"
              :template="$slots.lasticon || $slots.lastpagelinkicon"
              :disabled="isLastPage || empty"
              :unstyled="unstyled"
              :pt="pt"
              @click="changePageToLast($event)"
            />
            <PageLinks v-else-if="item === 'PageLinks'" :aria-label="getAriaLabel('pageLabel')" :value="pageLinks" :page="page" :unstyled="unstyled" :pt="pt" @click="changePageLink($event)" />
            <CurrentPageReport
              v-else-if="item === 'CurrentPageReport'"
              aria-live="polite"
              :template="currentPageReportTemplate"
              :current-page="currentPage"
              :page="page"
              :page-count="pageCount"
              :first="d_first"
              :rows="d_rows"
              :total-records="totalRecords"
              :unstyled="unstyled"
              :pt="pt"
            />
            <RowsPerPageDropdown
              v-else-if="item === 'RowsPerPageDropdown' && rowsPerPageOptions"
              :aria-label="getAriaLabel('rowsPerPageLabel')"
              :rows="d_rows"
              :options="rowsPerPageOptions"
              :disabled="empty"
              :templates="$slots"
              :unstyled="unstyled"
              :pt="pt"
              @rows-change="onRowChange($event)"
            />
            <JumpToPageDropdown
              v-else-if="item === 'JumpToPageDropdown'"
              :aria-label="getAriaLabel('jumpToPageDropdownLabel')"
              :page="page"
              :page-count="pageCount"
              :disabled="empty"
              :templates="$slots"
              :unstyled="unstyled"
              :pt="pt"
              @page-change="changePage($event)"
            />
            <JumpToPageInput v-else-if="item === 'JumpToPageInput'" :page="currentPage" :disabled="empty" :unstyled="unstyled" :pt="pt" @page-change="changePage($event)" />
          </template>
        </div>
        <div v-if="$slots.end" :class="base.cx('contentEnd')" v-bind="base.ptm('contentEnd')">
          <slot name="end" :state="currentState" />
        </div>
      </template>
    </div>
  </nav>
</template>
