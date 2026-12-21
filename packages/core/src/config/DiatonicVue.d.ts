import type { Theme as DiatonicUIXTheme } from 'diatonicuix/themes/types'
import type { App, Plugin } from 'vue'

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
export declare const defaultOptions: DiatonicVueConfiguration
export declare function useDiatonicVue(): {
  config: DiatonicVueConfiguration
}
export declare function setup(app: App, options: DiatonicVueConfiguration): {
  config: DiatonicVueConfiguration
}
export declare function clearConfig(): void
export declare function setupConfig(app: App, DiatonicVue: {
  config: DiatonicVueConfiguration
}): void
declare const plugin: Plugin
export default plugin
