import type { Theme as DiatonicUIXTheme } from 'diatonicuix/themes/types'
import type { App, Plugin, WatchStopHandle } from 'vue'
import { FilterMatchMode } from '@diatonicvue/core/api'
import BaseStyle from '@diatonicvue/core/base/style'
import DiatonicVueService from '@diatonicvue/core/service'
import { Theme, ThemeService } from 'diatonicuix/styled'
import { mergeKeys } from 'diatonicuix/utils'
import { inject, reactive, ref, watch } from 'vue'

export type PassThroughMergePropsType = ((...args: any) => object | undefined) | boolean | undefined

export interface PassThroughOptions {
  mergeSections?: boolean | undefined
  mergeProps?: PassThroughMergePropsType
}

export interface DiatonicVueConfiguration {
  ripple?: boolean
  /**
   * @deprecated since v4.0. Use 'inputVariant' instead.
   */
  inputStyle?: 'filled' | 'outlined' | undefined
  inputVariant?: 'filled' | 'outlined' | undefined
  locale: DiatonicVueLocaleOptions
  filterMatchModeOptions?: Record<string, string[]>
  zIndex?: DiatonicVueZIndexOptions
  theme?: DiatonicUIXTheme | 'none'
  unstyled?: boolean
  pt?: any
  ptOptions?: PassThroughOptions
  csp?: DiatonicVueCSPOptions
}

export interface DiatonicVueZIndexOptions {
  modal?: number
  overlay?: number
  menu?: number
  tooltip?: number
}

export interface DiatonicVueCSPOptions {
  nonce?: string
}

export interface DiatonicVueLocaleAriaOptions {
  trueLabel?: string
  falseLabel?: string
  nullLabel?: string
  star?: string
  stars?: string
  selectAll?: string
  unselectAll?: string
  close?: string
  previous?: string
  next?: string
  navigation?: string
  scrollTop?: string
  moveUp?: string
  moveTop?: string
  moveDown?: string
  moveBottom?: string
  moveToTarget?: string
  moveToSource?: string
  moveAllToTarget?: string
  moveAllToSource?: string
  pageLabel?: string
  firstPageLabel?: string
  lastPageLabel?: string
  nextPageLabel?: string
  prevPageLabel?: string
  rowsPerPageLabel?: string
  jumpToPageDropdownLabel?: string
  jumpToPageInputLabel?: string
  selectRow?: string
  unselectRow?: string
  expandRow?: string
  collapseRow?: string
  showFilterMenu?: string
  hideFilterMenu?: string
  filterOperator?: string
  filterConstraint?: string
  editRow?: string
  saveEdit?: string
  cancelEdit?: string
  listView?: string
  gridView?: string
  slide?: string
  slideNumber?: string
  zoomImage?: string
  zoomIn?: string
  zoomOut?: string
  rotateRight?: string
  rotateLeft?: string
  listLabel?: string
}

export interface DiatonicVueLocaleOptions {
  startsWith?: string
  contains?: string
  notContains?: string
  endsWith?: string
  equals?: string
  notEquals?: string
  noFilter?: string
  lt?: string
  lte?: string
  gt?: string
  gte?: string
  dateIs?: string
  dateIsNot?: string
  dateBefore?: string
  dateAfter?: string
  clear?: string
  apply?: string
  matchAll?: string
  matchAny?: string
  addRule?: string
  removeRule?: string
  accept?: string
  reject?: string
  choose?: string
  upload?: string
  cancel?: string
  completed?: string
  pending?: string
  fileSizeTypes: string[]
  dayNames: string[]
  dayNamesShort: string[]
  dayNamesMin: string[]
  monthNames: string[]
  monthNamesShort: string[]
  chooseYear?: string
  chooseMonth?: string
  chooseDate?: string
  prevDecade?: string
  nextDecade?: string
  prevYear?: string
  nextYear?: string
  prevMonth?: string
  nextMonth?: string
  prevHour?: string
  nextHour?: string
  prevMinute?: string
  nextMinute?: string
  prevSecond?: string
  nextSecond?: string
  am?: string
  pm?: string
  today?: string
  weekHeader?: string
  firstDayOfWeek?: number
  showMonthAfterYear?: boolean
  dateFormat?: string
  weak?: string
  medium?: string
  strong?: string
  passwordPrompt?: string
  emptyFilterMessage?: string
  searchMessage?: string
  selectionMessage?: string
  emptySelectionMessage?: string
  emptySearchMessage?: string
  emptyMessage?: string
  fileChosenMessage?: string
  noFileChosenMessage?: string
  aria?: DiatonicVueLocaleAriaOptions
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $diatonicvue: {
      config: DiatonicVueConfiguration
    }
  }
}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (core D): the runtime merged in from DiatonicVue.js.
 *
 * The statements below are a verbatim port of DiatonicVue.js (AD-7: zero
 * runtime delta — every annotation/assertion is compile-time only).
 * The types block above stays verbatim except for the three `declare`
 * lines the runtime consumes (defaultOptions, useDiatonicVue, plugin):
 * the implementations below carry the same names and the same d.ts
 * shapes (AD-1 note recorded in the ledger).
 * ------------------------------------------------------------------ */

export const defaultOptions: DiatonicVueConfiguration = {
  ripple: false,
  inputStyle: null,
  inputVariant: null,
  locale: {
    startsWith: 'Starts with',
    contains: 'Contains',
    notContains: 'Not contains',
    endsWith: 'Ends with',
    equals: 'Equals',
    notEquals: 'Not equals',
    noFilter: 'No Filter',
    lt: 'Less than',
    lte: 'Less than or equal to',
    gt: 'Greater than',
    gte: 'Greater than or equal to',
    dateIs: 'Date is',
    dateIsNot: 'Date is not',
    dateBefore: 'Date is before',
    dateAfter: 'Date is after',
    clear: 'Clear',
    apply: 'Apply',
    matchAll: 'Match All',
    matchAny: 'Match Any',
    addRule: 'Add Rule',
    removeRule: 'Remove Rule',
    accept: 'Yes',
    reject: 'No',
    choose: 'Choose',
    upload: 'Upload',
    cancel: 'Cancel',
    completed: 'Completed',
    pending: 'Pending',
    fileSizeTypes: [
      'B',
      'KB',
      'MB',
      'GB',
      'TB',
      'PB',
      'EB',
      'ZB',
      'YB',
    ],
    dayNames: [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ],
    dayNamesShort: [
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ],
    dayNamesMin: [
      'Su',
      'Mo',
      'Tu',
      'We',
      'Th',
      'Fr',
      'Sa',
    ],
    monthNames: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    monthNamesShort: [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ],
    chooseYear: 'Choose Year',
    chooseMonth: 'Choose Month',
    chooseDate: 'Choose Date',
    prevDecade: 'Previous Decade',
    nextDecade: 'Next Decade',
    prevYear: 'Previous Year',
    nextYear: 'Next Year',
    prevMonth: 'Previous Month',
    nextMonth: 'Next Month',
    prevHour: 'Previous Hour',
    nextHour: 'Next Hour',
    prevMinute: 'Previous Minute',
    nextMinute: 'Next Minute',
    prevSecond: 'Previous Second',
    nextSecond: 'Next Second',
    am: 'am',
    pm: 'pm',
    today: 'Today',
    weekHeader: 'Wk',
    firstDayOfWeek: 0,
    showMonthAfterYear: false,
    dateFormat: 'mm/dd/yy',
    weak: 'Weak',
    medium: 'Medium',
    strong: 'Strong',
    passwordPrompt: 'Enter a password',
    emptyFilterMessage: 'No results found',
    searchMessage: '{0} results are available',
    selectionMessage: '{0} items selected',
    emptySelectionMessage: 'No selected item',
    emptySearchMessage: 'No results found',
    fileChosenMessage: '{0} files',
    noFileChosenMessage: 'No file chosen',
    emptyMessage: 'No available options',
    aria: {
      trueLabel: 'True',
      falseLabel: 'False',
      nullLabel: 'Not Selected',
      star: '1 star',
      stars: '{star} stars',
      selectAll: 'All items selected',
      unselectAll: 'All items unselected',
      close: 'Close',
      previous: 'Previous',
      next: 'Next',
      navigation: 'Navigation',
      scrollTop: 'Scroll Top',
      moveTop: 'Move Top',
      moveUp: 'Move Up',
      moveDown: 'Move Down',
      moveBottom: 'Move Bottom',
      moveToTarget: 'Move to Target',
      moveToSource: 'Move to Source',
      moveAllToTarget: 'Move All to Target',
      moveAllToSource: 'Move All to Source',
      pageLabel: 'Page {page}',
      firstPageLabel: 'First Page',
      lastPageLabel: 'Last Page',
      nextPageLabel: 'Next Page',
      prevPageLabel: 'Previous Page',
      rowsPerPageLabel: 'Rows per page',
      jumpToPageDropdownLabel: 'Jump to Page Dropdown',
      jumpToPageInputLabel: 'Jump to Page Input',
      selectRow: 'Row Selected',
      unselectRow: 'Row Unselected',
      expandRow: 'Row Expanded',
      collapseRow: 'Row Collapsed',
      showFilterMenu: 'Show Filter Menu',
      hideFilterMenu: 'Hide Filter Menu',
      filterOperator: 'Filter Operator',
      filterConstraint: 'Filter Constraint',
      editRow: 'Row Edit',
      saveEdit: 'Save Edit',
      cancelEdit: 'Cancel Edit',
      listView: 'List View',
      gridView: 'Grid View',
      slide: 'Slide',
      slideNumber: '{slideNumber}',
      zoomImage: 'Zoom Image',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      rotateRight: 'Rotate Right',
      rotateLeft: 'Rotate Left',
      listLabel: 'Option List',
    },
  },
  filterMatchModeOptions: {
    text: [
      FilterMatchMode.STARTS_WITH,
      FilterMatchMode.CONTAINS,
      FilterMatchMode.NOT_CONTAINS,
      FilterMatchMode.ENDS_WITH,
      FilterMatchMode.EQUALS,
      FilterMatchMode.NOT_EQUALS,
    ],
    numeric: [
      FilterMatchMode.EQUALS,
      FilterMatchMode.NOT_EQUALS,
      FilterMatchMode.LESS_THAN,
      FilterMatchMode.LESS_THAN_OR_EQUAL_TO,
      FilterMatchMode.GREATER_THAN,
      FilterMatchMode.GREATER_THAN_OR_EQUAL_TO,
    ],
    date: [
      FilterMatchMode.DATE_IS,
      FilterMatchMode.DATE_IS_NOT,
      FilterMatchMode.DATE_BEFORE,
      FilterMatchMode.DATE_AFTER,
    ],
  },
  zIndex: {
    modal: 1100,
    overlay: 1000,
    menu: 1000,
    tooltip: 1100,
  },
  theme: undefined,
  unstyled: false,
  pt: undefined,
  ptOptions: {
    mergeSections: true,
    mergeProps: false,
  },
  csp: {
    nonce: undefined,
  },
} as unknown as DiatonicVueConfiguration

const DiatonicVueSymbol = Symbol('DiatonicVue')

export function useDiatonicVue(): { config: DiatonicVueConfiguration } {
  const DiatonicVue = inject(DiatonicVueSymbol)

  if (!DiatonicVue) {
    throw new Error('DiatonicVue is not installed!')
  }

  return DiatonicVue as { config: DiatonicVueConfiguration }
}

export function setup(app: App, options: DiatonicVueConfiguration): { config: DiatonicVueConfiguration } {
  const DiatonicVue = {
    config: reactive(options),
  }

  app.config.globalProperties.$diatonicvue = DiatonicVue
  app.provide(DiatonicVueSymbol, DiatonicVue)

  clearConfig()
  setupConfig(app, DiatonicVue)

  return DiatonicVue
}

let stopWatchers: WatchStopHandle[] = []

export function clearConfig() {
  ThemeService.clear()

  stopWatchers.forEach(fn => fn?.())
  stopWatchers = []
}

export function setupConfig(app: App, DiatonicVue: { config: DiatonicVueConfiguration }) {
  const isThemeChanged = ref(false)

  /** * Methods and Services */
  const loadCommonTheme = () => {
    if (DiatonicVue.config?.theme === 'none')
      return

    // common
    if (!Theme.isStyleNameLoaded('common')) {
      const { primitive, semantic, global, style } = BaseStyle.getCommonTheme?.() || {}
      const styleOptions = { nonce: DiatonicVue.config?.csp?.nonce }

      BaseStyle.load(primitive?.css, { name: 'primitive-variables', ...styleOptions })
      BaseStyle.load(semantic?.css, { name: 'semantic-variables', ...styleOptions })
      BaseStyle.load(global?.css, { name: 'global-variables', ...styleOptions })
      BaseStyle.loadStyle({ name: 'global-style', ...styleOptions }, style)

      Theme.setLoadedStyleName('common')
    }
  }

  ThemeService.on('theme:change', (newTheme) => {
    if (!isThemeChanged.value) {
      app.config.globalProperties.$diatonicvue.config.theme = newTheme as DiatonicUIXTheme | 'none'
      isThemeChanged.value = true
    }
  })

  /** * Watchers */
  const stopConfigWatcher = watch(
    DiatonicVue.config,
    (newValue, oldValue) => {
      DiatonicVueService.emit('config:change', { newValue, oldValue })
    },
    { immediate: true, deep: true },
  )

  const stopRippleWatcher = watch(
    () => DiatonicVue.config.ripple,
    (newValue, oldValue) => {
      DiatonicVueService.emit('config:ripple:change', { newValue, oldValue })
    },
    { immediate: true, deep: true },
  )

  const stopThemeWatcher = watch(
    () => DiatonicVue.config.theme,
    (newValue, oldValue) => {
      if (!isThemeChanged.value) {
        Theme.setTheme(newValue)
      }

      if (!DiatonicVue.config.unstyled) {
        loadCommonTheme()
      }

      isThemeChanged.value = false
      DiatonicVueService.emit('config:theme:change', { newValue, oldValue })
    },
    { immediate: true, deep: false },
  )

  const stopUnstyledWatcher = watch(
    () => DiatonicVue.config.unstyled,
    (newValue, oldValue) => {
      if (!newValue && DiatonicVue.config.theme) {
        loadCommonTheme()
      }

      DiatonicVueService.emit('config:unstyled:change', { newValue, oldValue })
    },
    { immediate: true, deep: true },
  )

  stopWatchers.push(stopConfigWatcher)
  stopWatchers.push(stopRippleWatcher)
  stopWatchers.push(stopThemeWatcher)
  stopWatchers.push(stopUnstyledWatcher)
}

const plugin: Plugin = {
  install: (app, options) => {
    const configOptions = mergeKeys(defaultOptions as unknown as Record<string, unknown>, options)

    setup(app, configOptions as unknown as DiatonicVueConfiguration)
  },
}

export default plugin
