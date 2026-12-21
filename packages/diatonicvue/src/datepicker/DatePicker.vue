<script setup lang="ts">
import type { HintedString } from '@diatonicvue/core'
import type { ComponentPublicInstance, PropType } from 'vue'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps } from '@diatonicvue/core/usebaseeditableholder'
import { baseInputProps, useBaseInput } from '@diatonicvue/core/usebaseinput'
import { ConnectedOverlayScrollHandler } from '@diatonicvue/core/utils'
import CalendarIcon from '@diatonicvue/icons/calendar'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronLeftIcon from '@diatonicvue/icons/chevronleft'
import ChevronRightIcon from '@diatonicvue/icons/chevronright'
import ChevronUpIcon from '@diatonicvue/icons/chevronup'
import TimesIcon from '@diatonicvue/icons/times'
import { cn } from 'diatonicuix/utils'
import { absolutePosition, addStyle, find, findSingle, getAttribute, getFocusableElements, getIndex, getOuterWidth, isTouchDevice, relativePosition, setAttribute } from 'diatonicuix/utils/dom'
import { isDate, isEmpty, isNotEmpty, localeComparator } from 'diatonicuix/utils/object'
import { ZIndex } from 'diatonicuix/utils/zindex'
import Button from 'diatonicvue/button'
import DatePickerStyle from 'diatonicvue/datepicker/style'
import InputText from 'diatonicvue/inputtext'
import OverlayEventBus from 'diatonicvue/overlayeventbus'
import Portal from 'diatonicvue/portal'
import vRipple from 'diatonicvue/ripple'
import { computed, onBeforeUnmount, onMounted, onUpdated, provide, reactive, ref, watch } from 'vue'

// Picker cell descriptor shared by the template v-for loops, the selection
// handlers and the ptmi options (the original Options API code had no type
// for these literals; some omit otherMonth/today).
interface DateMeta {
  day: number
  month: number
  year: number
  otherMonth?: boolean
  today?: boolean
  selectable: boolean
}

defineOptions({
  name: 'DatePicker',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  ...baseInputProps,
  // BaseDatePicker.vue props (verbatim — <script setup> has no props
  // inheritance; the `value: null` keys on min/max/disabled props are the
  // original's typo quirk — an invalid prop option Vue ignores, kept as-is)
  selectionMode: {
    type: String,
    default: 'single',
  },
  dateFormat: {
    type: String,
    default: null,
  },
  updateModelType: {
    type: String,
    default: 'date',
  },
  inline: {
    type: Boolean,
    default: false,
  },
  showOtherMonths: {
    type: Boolean,
    default: true,
  },
  selectOtherMonths: {
    type: Boolean,
    default: false,
  },
  showIcon: {
    type: Boolean,
    default: false,
  },
  iconDisplay: {
    type: String,
    default: 'button',
  },
  icon: {
    type: String,
    default: undefined,
  },
  prevIcon: {
    type: String,
    default: undefined,
  },
  nextIcon: {
    type: String,
    default: undefined,
  },
  incrementIcon: {
    type: String,
    default: undefined,
  },
  decrementIcon: {
    type: String,
    default: undefined,
  },
  numberOfMonths: {
    type: Number,
    default: 1,
  },
  responsiveOptions: Array,
  breakpoint: {
    type: String,
    default: '769px',
  },
  view: {
    type: String,
    default: 'date',
  },
  minDate: {
    type: Date,
    value: null,
  },
  maxDate: {
    type: Date,
    value: null,
  },
  disabledDates: {
    type: Array as PropType<Date[]>,
    value: null,
  },
  disabledDays: {
    type: Array,
    value: null,
  },
  maxDateCount: {
    type: Number,
    value: null,
  },
  showOnFocus: {
    type: Boolean,
    default: true,
  },
  autoZIndex: {
    type: Boolean,
    default: true,
  },
  baseZIndex: {
    type: Number,
    default: 0,
  },
  showButtonBar: {
    type: Boolean,
    default: false,
  },
  shortYearCutoff: {
    type: String,
    default: '+10',
  },
  showTime: {
    type: Boolean,
    default: false,
  },
  timeOnly: {
    type: Boolean,
    default: false,
  },
  hourFormat: {
    type: String,
    default: '24',
  },
  stepHour: {
    type: Number,
    default: 1,
  },
  stepMinute: {
    type: Number,
    default: 1,
  },
  stepSecond: {
    type: Number,
    default: 1,
  },
  showSeconds: {
    type: Boolean,
    default: false,
  },
  hideOnDateTimeSelect: {
    type: Boolean,
    default: false,
  },
  hideOnRangeSelection: {
    type: Boolean,
    default: false,
  },
  timeSeparator: {
    type: String,
    default: ':',
  },
  showWeek: {
    type: Boolean,
    default: false,
  },
  manualInput: {
    type: Boolean,
    default: true,
  },
  showClear: {
    type: Boolean,
    default: false,
  },
  appendTo: {
    type: [String, Object] as PropType<HintedString<'body' | 'self'> | HTMLElement>,
    default: 'body',
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: null,
  },
  required: {
    type: Boolean,
    default: null,
  },
  inputId: {
    type: String,
    default: null,
  },
  inputClass: {
    type: [String, Object],
    default: null,
  },
  inputStyle: {
    type: Object,
    default: null,
  },
  panelClass: {
    type: [String, Object],
    default: null,
  },
  panelStyle: {
    type: Object,
    default: null,
  },
  todayButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary', text: true, size: 'small' }
    },
  },
  clearButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary', text: true, size: 'small' }
    },
  },
  navigatorButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary', text: true, rounded: true }
    },
  },
  timepickerButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary', text: true, rounded: true }
    },
  },
  ariaLabelledby: {
    type: String,
    default: null,
  },
  ariaLabel: {
    type: String,
    default: null,
  },
})

// Union of DatePicker's emits and BaseEditableHolder's
// ['update:modelValue', 'value-change'] — Vue merges `emits` across the
// extends chain, so the effective declaration is the union (base first).
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'show',
  'hide',
  'input',
  'month-change',
  'year-change',
  'date-select',
  'today-click',
  'clear-click',
  'focus',
  'blur',
  'keydown',
])

// The original's instance-level (non-reactive) fields — Options API custom
// options (declared at the component-definition level) plus undeclared
// assignments. Per-instance closure state, exactly like the original's
// non-reactive instance fields.
let navigationState: { backward?: boolean, button?: boolean } | null = null
// Declared as a custom option field in the original; write-only (dead) there too — kept verbatim
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
let timePickerChange = false
let scrollHandler: ConnectedOverlayScrollHandler | null = null
let outsideClickListener: ((event: Event) => void) | null = null
let resizeListener: (() => void) | null = null
let matchMediaListener: (() => void) | null = null
let matchMediaOrientationListener: (() => void) | null = null
let overlay: HTMLElement | null = null
let input: HTMLInputElement | null | undefined = null
let previousButton: HTMLElement | null | undefined = null
let nextButton: HTMLElement | null | undefined = null
let timePickerTimer: ReturnType<typeof setTimeout> | null = null
let preventFocus = false
let typeUpdate = false
// Undeclared instance fields (never in data()) — same closure treatment.
// Write-only (dead) in the original too — kept verbatim
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
let mobileActive = false
let selectionStart: number | null = null
let selectionEnd: number | null = null
let responsiveStyleElement: HTMLStyleElement | null = null

// The original's reactive state (data()), one top-level ref per key so the
// template, the listeners and the facade's `state` share the same bindings.
// updateCurrentMetaData() runs synchronously below, so these are always
// numbers after setup — the `!` at arithmetic/relational sites encodes that
// invariant (equality comparisons need no assertion).
const currentMonth = ref<number | null>(null)
const currentYear = ref<number | null>(null)
const currentHour = ref<number | null>(null)
const currentMinute = ref<number | null>(null)
const currentSecond = ref<number | null>(null)
const pm = ref<boolean | null>(null)
const focused = ref(false)
const overlayVisible = ref(false)
const currentView = ref(props.view)
const query = ref<MediaQueryList | null>(null)
const queryMatches = ref(false)
const queryOrientation = ref<MediaQueryList | null>(null)
const focusedDateIndex = ref(0)
// Mirrors the published modelValue contract (DatePicker.ts) plus `string`,
// which enters via onInput when updateModelType === 'string'.
const rawValue = ref<Date | Date[] | Array<Date | null> | string | null | undefined>(null)

// Template refs keep their ORIGINAL names — `ref="container"`/`ref="clearIcon"`
// set both the setup binding and `$refs.*` (the facade's dynamic `$refs`
// getter keeps them visible to PT consumers). The root span is both
// `$refs.container` and the original's root element.
const container = ref<HTMLElement | null>(null)
const clearIcon = ref<{ $el: HTMLElement } | null>(null)

// Style callbacks read $invalid/$filled/$fluid/isRangeSelection/isSelected/
// parseValue/isDateEquals/isMonthSelected/isYearSelected through the facade;
// the exposed object is filled AFTER the methods exist (the facade reads
// `options.exposed` lazily, unwrapping refs).
const styleExposed: Record<string, unknown> = {}

// `$data`/`$params.state`: the original merged data was { d_value
// (BaseEditableHolder), currentMonth, … } — the extends merge enumerates the
// base keys FIRST. d_value is declared up front (undefined until the
// composable call fills it — assigning into an existing key keeps its
// position) so the enumeration order matches the original byte-for-byte.
const state = reactive({
  d_value: undefined,
  currentMonth,
  currentYear,
  currentHour,
  currentMinute,
  currentSecond,
  pm,
  focused,
  overlayVisible,
  currentView,
  query,
  queryMatches,
  queryOrientation,
  focusedDateIndex,
  rawValue,
})

const base = useBaseInput(props, {
  style: DatePickerStyle,
  exposed: styleExposed,
  state,
})

state.d_value = base.d_value

// Provide $pcDatePicker and $parentInstance (mirroring BaseDatePicker's
// provide topology)
provide('$pcDatePicker', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const { $filled, $fluid, $id, formField, isUnstyled, writeValue } = base

const viewDate = computed(() => {
  let propValue = rawValue.value

  if (propValue && Array.isArray(propValue)) {
    if (isRangeSelection()) {
      if (propValue.length === 0) {
        propValue = null
      }
      else if (propValue.length === 1) {
        propValue = propValue[0]
      }
      else {
        const start = parseValueForComparison(propValue[0])
        const lastVisibleMonth = new Date(start!.getFullYear(), start!.getMonth() + props.numberOfMonths, 1)

        if (!propValue[1] || propValue[1] < lastVisibleMonth) {
          propValue = propValue[0]
        }
        else {
          const end = parseValueForComparison(propValue[1])

          propValue = new Date(end!.getFullYear(), end!.getMonth() - props.numberOfMonths + 1, 1)
        }
      }
    }
    else if (isMultipleSelection()) {
      propValue = propValue[propValue.length - 1]
    }
  }

  if (propValue && typeof propValue !== 'string') {
    return propValue
  }
  else {
    const today = new Date()

    if (props.maxDate && props.maxDate < today) {
      return props.maxDate
    }

    if (props.minDate && props.minDate > today) {
      return props.minDate
    }

    return today
  }
})
const inputFieldValue = computed(() => {
  return formatValue(rawValue.value)
})
const months = computed(() => {
  const months = []

  for (let i = 0; i < props.numberOfMonths; i++) {
    let month = currentMonth.value! + i
    let year = currentYear.value!

    if (month > 11) {
      month = (month % 11) - 1
      year = year + 1
    }

    const dates = []
    const firstDay = getFirstDayOfMonthIndex(month, year)
    const daysLength = getDaysCountInMonth(month, year)
    const prevMonthDaysLength = getDaysCountInPrevMonth(month, year)
    let dayNo = 1
    const today = new Date()
    const weekNumbers = []
    const monthRows = Math.ceil((daysLength + firstDay) / 7)

    for (let i = 0; i < monthRows; i++) {
      const week = []

      if (i == 0) {
        for (let j = prevMonthDaysLength - firstDay + 1; j <= prevMonthDaysLength; j++) {
          const prev = getPreviousMonthAndYear(month, year)

          week.push({
            day: j,
            month: prev.month,
            year: prev.year,
            otherMonth: true,
            today: isToday(today, j, prev.month, prev.year),
            selectable: isSelectable(j, prev.month, prev.year, true),
          })
        }

        const remainingDaysLength = 7 - week.length

        for (let j = 0; j < remainingDaysLength; j++) {
          week.push({
            day: dayNo,
            month,
            year,
            today: isToday(today, dayNo, month, year),
            selectable: isSelectable(dayNo, month, year, false),
          })
          dayNo++
        }
      }
      else {
        for (let j = 0; j < 7; j++) {
          if (dayNo > daysLength) {
            const next = getNextMonthAndYear(month, year)

            week.push({
              day: dayNo - daysLength,
              month: next.month,
              year: next.year,
              otherMonth: true,
              today: isToday(today, dayNo - daysLength, next.month, next.year),
              selectable: isSelectable(dayNo - daysLength, next.month, next.year, true),
            })
          }
          else {
            week.push({
              day: dayNo,
              month,
              year,
              today: isToday(today, dayNo, month, year),
              selectable: isSelectable(dayNo, month, year, false),
            })
          }

          dayNo++
        }
      }

      if (props.showWeek) {
        weekNumbers.push(getWeekNumber(new Date(week[0].year, week[0].month, week[0].day)))
      }

      dates.push(week)
    }

    months.push({
      month,
      year,
      dates,
      weekNumbers,
    })
  }

  return months
})
const weekDays = computed(() => {
  const weekDays = []
  let dayIndex = base.hostInstance.$diatonicvue.config.locale.firstDayOfWeek

  for (let i = 0; i < 7; i++) {
    weekDays.push(base.hostInstance.$diatonicvue.config.locale.dayNamesMin[dayIndex])
    dayIndex = dayIndex == 6
      ? 0
      : ++dayIndex
  }

  return weekDays
})
const ticksTo1970 = computed(() => {
  return ((1970 - 1) * 365 + Math.floor(1970 / 4) - Math.floor(1970 / 100) + Math.floor(1970 / 400)) * 24 * 60 * 60 * 10000000
})
const sundayIndex = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.firstDayOfWeek > 0
    ? 7 - base.hostInstance.$diatonicvue.config.locale.firstDayOfWeek
    : 0
})
const datePattern = computed(() => {
  return props.dateFormat || base.hostInstance.$diatonicvue.config.locale.dateFormat
})
const monthPickerValues = computed(() => {
  const monthPickerValues = []

  const isSelectableMonth = (baseMonth: number) => {
    if (props.minDate) {
      const minMonth = props.minDate.getMonth()
      const minYear = props.minDate.getFullYear()

      if (currentYear.value! < minYear || (currentYear.value === minYear && baseMonth < minMonth)) {
        return false
      }
    }

    if (props.maxDate) {
      const maxMonth = props.maxDate.getMonth()
      const maxYear = props.maxDate.getFullYear()

      if (currentYear.value! > maxYear || (currentYear.value === maxYear && baseMonth > maxMonth)) {
        return false
      }
    }

    return true
  }

  for (let i = 0; i <= 11; i++) {
    monthPickerValues.push({
      value: base.hostInstance.$diatonicvue.config.locale.monthNamesShort[i],
      selectable: isSelectableMonth(i),
    })
  }

  return monthPickerValues
})
const yearPickerValues = computed(() => {
  const yearPickerValues = []
  const base = currentYear.value! - (currentYear.value! % 10)

  const isSelectableYear = (baseYear: number) => {
    if (props.minDate) {
      if (props.minDate.getFullYear() > baseYear)
        return false
    }

    if (props.maxDate) {
      if (props.maxDate.getFullYear() < baseYear)
        return false
    }

    return true
  }

  for (let i = 0; i < 10; i++) {
    yearPickerValues.push({
      value: base + i,
      selectable: isSelectableYear(base + i),
    })
  }

  return yearPickerValues
})
const formattedCurrentHour = computed(() => {
  if (currentHour.value == 0 && props.hourFormat == '12') {
    return currentHour.value + 12
  }

  return currentHour.value! < 10
    ? `0${currentHour.value}`
    : currentHour.value
})
const formattedCurrentMinute = computed(() => {
  return currentMinute.value! < 10
    ? `0${currentMinute.value}`
    : currentMinute.value
})
const formattedCurrentSecond = computed(() => {
  return currentSecond.value! < 10
    ? `0${currentSecond.value}`
    : currentSecond.value
})
const todayLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.today
})
const clearLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.clear
})
const weekHeaderLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.weekHeader
})
// Dead in the original too — kept for API parity (public computed on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
const monthNames = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.monthNames
})
const switchViewButtonDisabled = computed(() => {
  return props.numberOfMonths > 1 || props.disabled
})
// Dead in the original too — kept for API parity (public computed on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
const isClearIconVisible = computed(() => {
  return props.showClear && rawValue.value != null && !props.disabled
})
const panelId = computed(() => {
  return `${$id.value}_panel`
})
const containerDataP = computed(() => {
  return cn({
    fluid: $fluid.value,
  })
})
const panelDataP = computed(() => {
  return cn({
    inline: props.inline,
    [`portal-${props.appendTo}`]: `portal-${props.appendTo}`,
  })
})
const inputIconDataP = computed(() => {
  return cn({
    [props.size]: props.size,
  })
})
const timePickerDataP = computed(() => {
  return cn({
    'time-only': props.timeOnly,
  })
})
const hourIncrementCallbacks = computed(() => {
  return {
    mousedown: (event: Event) => onTimePickerElementMouseDown(event, 0, 1),
    mouseup: (event: Event) => onTimePickerElementMouseUp(event),
    mouseleave: () => onTimePickerElementMouseLeave(),
    keydown: (event: KeyboardEvent) => onTimePickerElementKeyDown(event, 0, 1),
    keyup: (event: KeyboardEvent) => onTimePickerElementKeyUp(event),
  }
})
const hourDecrementCallbacks = computed(() => {
  return {
    mousedown: (event: Event) => onTimePickerElementMouseDown(event, 0, -1),
    mouseup: (event: Event) => onTimePickerElementMouseUp(event),
    mouseleave: () => onTimePickerElementMouseLeave(),
    keydown: (event: KeyboardEvent) => onTimePickerElementKeyDown(event, 0, -1),
    keyup: (event: KeyboardEvent) => onTimePickerElementKeyUp(event),
  }
})
const minuteIncrementCallbacks = computed(() => {
  return {
    mousedown: (event: Event) => onTimePickerElementMouseDown(event, 1, 1),
    mouseup: (event: Event) => onTimePickerElementMouseUp(event),
    mouseleave: () => onTimePickerElementMouseLeave(),
    keydown: (event: KeyboardEvent) => onTimePickerElementKeyDown(event, 1, 1),
    keyup: (event: KeyboardEvent) => onTimePickerElementKeyUp(event),
  }
})
const minuteDecrementCallbacks = computed(() => {
  return {
    mousedown: (event: Event) => onTimePickerElementMouseDown(event, 1, -1),
    mouseup: (event: Event) => onTimePickerElementMouseUp(event),
    mouseleave: () => onTimePickerElementMouseLeave(),
    keydown: (event: KeyboardEvent) => onTimePickerElementKeyDown(event, 1, -1),
    keyup: (event: KeyboardEvent) => onTimePickerElementKeyUp(event),
  }
})
const secondIncrementCallbacks = computed(() => {
  return {
    mousedown: (event: Event) => onTimePickerElementMouseDown(event, 2, 1),
    mouseup: (event: Event) => onTimePickerElementMouseUp(event),
    mouseleave: () => onTimePickerElementMouseLeave(),
    keydown: (event: KeyboardEvent) => onTimePickerElementKeyDown(event, 2, 1),
    keyup: (event: KeyboardEvent) => onTimePickerElementKeyUp(event),
  }
})
const secondDecrementCallbacks = computed(() => {
  return {
    mousedown: (event: Event) => onTimePickerElementMouseDown(event, 2, -1),
    mouseup: (event: Event) => onTimePickerElementMouseUp(event),
    mouseleave: () => onTimePickerElementMouseLeave(),
    keydown: (event: KeyboardEvent) => onTimePickerElementKeyDown(event, 2, -1),
    keyup: (event: KeyboardEvent) => onTimePickerElementKeyUp(event),
  }
})

watch(() => props.modelValue, (newValue: Date | Date[] | Array<Date | null> | undefined | null) => {
  rawValue.value = typeof newValue === 'string'
    ? safeParse(newValue)
    : newValue
  updateCurrentMetaData()

  if (!typeUpdate && !props.inline && input) {
    input.value = formatValue(rawValue.value)
  }

  typeUpdate = false

  if (clearIcon.value?.$el?.style) {
    clearIcon.value.$el.style.display = isEmpty(newValue)
      ? 'none'
      : 'block'
  }
}, { immediate: true })

watch(() => props.showTime, () => {
  updateCurrentMetaData()
})

watch(() => props.minDate, () => {
  updateCurrentMetaData()
})

watch(() => props.maxDate, () => {
  updateCurrentMetaData()
})

watch(months, () => {
  if (overlay) {
    if (!focused.value) {
      if (props.inline) {
        preventFocus = true
      }

      setTimeout(updateFocus, 0)
    }
  }
})

watch(() => props.numberOfMonths, () => {
  destroyResponsiveStyleElement()
  createResponsiveStyle()
})

watch(() => props.responsiveOptions, () => {
  destroyResponsiveStyleElement()
  createResponsiveStyle()
})

watch(currentView, () => {
  Promise.resolve(null).then(() => alignOverlay())
})

watch(() => props.view, (newValue: string) => {
  currentView.value = newValue
})

// created()
updateCurrentMetaData()

onMounted(() => {
  createResponsiveStyle()
  bindMatchMediaListener()
  bindMatchMediaOrientationListener()

  if (props.inline) {
    if (!props.disabled) {
      preventFocus = true
      initFocusableCell()
    }
  }
  else {
    input!.value = inputFieldValue.value

    if (clearIcon.value?.$el?.style) {
      clearIcon.value.$el.style.display = !$filled.value
        ? 'none'
        : 'block'
    }
  }
})

onUpdated(() => {
  if (overlay) {
    preventFocus = true
    setTimeout(updateFocus, 0)
  }

  if (input && selectionStart != null && selectionEnd != null) {
    input.selectionStart = selectionStart
    input.selectionEnd = selectionEnd
    selectionStart = null
    selectionEnd = null
  }
})

onBeforeUnmount(() => {
  if (timePickerTimer) {
    clearTimeout(timePickerTimer)
  }

  destroyResponsiveStyleElement()

  unbindOutsideClickListener()
  unbindResizeListener()
  unbindMatchMediaListener()
  unbindMatchMediaOrientationListener()

  if (scrollHandler) {
    scrollHandler.destroy()
    scrollHandler = null
  }

  if (overlay && props.autoZIndex) {
    ZIndex.clear(overlay)
  }

  overlay = null
})

function isSelected(dateMeta: DateMeta) {
  if (rawValue.value) {
    if (isSingleSelection()) {
      return isDateEquals(parseValueForComparison(rawValue.value as Date), dateMeta)
    }
    else if (isMultipleSelection()) {
      let selected = false

      for (const date of rawValue.value as Date[]) {
        selected = isDateEquals(parseValueForComparison(date), dateMeta)

        if (selected) {
          break
        }
      }

      return selected
    }
    else if (isRangeSelection()) {
      const start = parseValueForComparison((rawValue.value as Date[])[0])

      if ((rawValue.value as Date[])[1]) {
        const end = parseValueForComparison((rawValue.value as Date[])[1])

        return isDateEquals(start, dateMeta) || isDateEquals(end, dateMeta) || isDateBetween(start, end, dateMeta)
      }
      else {
        return isDateEquals(start, dateMeta)
      }
    }
  }

  return false
}
function isMonthSelected(month: number) {
  if (isMultipleSelection()) {
    return (rawValue.value as Date[])?.some((currentValue) => {
      const parsedDate = parseValueForComparison(currentValue)

      return parsedDate!.getMonth() === month && parsedDate!.getFullYear() === currentYear.value
    })
  }
  else if (isRangeSelection()) {
    const parsedStart = (rawValue.value as Date[])?.[0]
      ? parseValueForComparison((rawValue.value as Date[])[0])
      : null
    const parsedEnd = (rawValue.value as Date[])?.[1]
      ? parseValueForComparison((rawValue.value as Date[])[1])
      : null

    if (!parsedEnd) {
      return parsedStart?.getFullYear() === currentYear.value && parsedStart?.getMonth() === month
    }
    else {
      const currentDate = new Date(currentYear.value!, month, 1)
      const startDate = new Date(parsedStart!.getFullYear(), parsedStart!.getMonth(), 1)
      const endDate = new Date(parsedEnd.getFullYear(), parsedEnd.getMonth(), 1)
      return currentDate >= startDate && currentDate <= endDate
    }
  }
  else {
    return (rawValue.value as Date)?.getMonth() === month && (rawValue.value as Date)?.getFullYear() === currentYear.value
  }
}
function isYearSelected(year: number) {
  if (isMultipleSelection()) {
    return (rawValue.value as Date[])?.some((currentValue) => {
      const parsedDate = parseValueForComparison(currentValue)

      return parsedDate!.getFullYear() === year
    })
  }
  else if (isRangeSelection()) {
    const parsedStart = (rawValue.value as Date[])?.[0]
      ? parseValueForComparison((rawValue.value as Date[])[0])
      : null
    const parsedEnd = (rawValue.value as Date[])?.[1]
      ? parseValueForComparison((rawValue.value as Date[])[1])
      : null

    const start = parsedStart
      ? parsedStart.getFullYear()
      : null
    const end = parsedEnd
      ? parsedEnd.getFullYear()
      : null

    return start === year || end === year || (start! < year && end! > year)
  }
  else {
    return (rawValue.value as Date)?.getFullYear() === year
  }
}
function isDateEquals(value: Date | null | undefined, dateMeta: DateMeta) {
  if (value)
    return value.getDate() === dateMeta.day && value.getMonth() === dateMeta.month && value.getFullYear() === dateMeta.year
  else return false
}
function isDateBetween(start: Date | null | undefined, end: Date | null | undefined, dateMeta: DateMeta) {
  const between = false
  const parsedStart = parseValueForComparison(start)
  const parsedEnd = parseValueForComparison(end)

  if (parsedStart && parsedEnd) {
    const date = new Date(dateMeta.year, dateMeta.month, dateMeta.day)

    return parsedStart.getTime() <= date.getTime() && parsedEnd.getTime() >= date.getTime()
  }

  return between
}
function getFirstDayOfMonthIndex(month: number, year: number) {
  const day = new Date()

  day.setDate(1)
  day.setMonth(month)
  day.setFullYear(year)

  const dayIndex = day.getDay() + sundayIndex.value

  return dayIndex >= 7
    ? dayIndex - 7
    : dayIndex
}
function getDaysCountInMonth(month: number, year: number) {
  return 32 - daylightSavingAdjust(new Date(year, month, 32))!.getDate()
}
function getDaysCountInPrevMonth(month: number, year: number) {
  const prev = getPreviousMonthAndYear(month, year)

  return getDaysCountInMonth(prev.month, prev.year)
}
function getPreviousMonthAndYear(month: number, year: number) {
  let m, y

  if (month === 0) {
    m = 11
    y = year - 1
  }
  else {
    m = month - 1
    y = year
  }

  return { month: m, year: y }
}
function getNextMonthAndYear(month: number, year: number) {
  let m, y

  if (month === 11) {
    m = 0
    y = year + 1
  }
  else {
    m = month + 1
    y = year
  }

  return { month: m, year: y }
}
function daylightSavingAdjust(date: Date | null): Date | null {
  if (!date) {
    return null
  }

  date.setHours(date.getHours() > 12
    ? date.getHours() + 2
    : 0)

  return date
}
function isToday(today: Date, day: number, month: number, year: number) {
  return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year
}
function isSelectable(day: number, month: number, year: number, otherMonth: boolean) {
  let validMin = true
  let validMax = true
  let validDate = true
  let validDay = true

  if (otherMonth && !props.selectOtherMonths) {
    return false
  }

  if (props.minDate) {
    if (props.minDate.getFullYear() > year) {
      validMin = false
    }
    else if (props.minDate.getFullYear() === year) {
      if (props.minDate.getMonth() > month) {
        validMin = false
      }
      else if (props.minDate.getMonth() === month) {
        if (props.minDate.getDate() > day) {
          validMin = false
        }
      }
    }
  }

  if (props.maxDate) {
    if (props.maxDate.getFullYear() < year) {
      validMax = false
    }
    else if (props.maxDate.getFullYear() === year) {
      if (props.maxDate.getMonth() < month) {
        validMax = false
      }
      else if (props.maxDate.getMonth() === month) {
        if (props.maxDate.getDate() < day) {
          validMax = false
        }
      }
    }
  }

  if (props.disabledDates) {
    validDate = !isDateDisabled(day, month, year)
  }

  if (props.disabledDays) {
    validDay = !isDayDisabled(day, month, year)
  }

  return validMin && validMax && validDate && validDay
}
function onOverlayEnter(el: Element) {
  const styles = !props.inline
    ? { position: 'absolute', top: '0' }
    : undefined

  addStyle(el as HTMLElement, styles!)

  if (props.autoZIndex) {
    ZIndex.set('overlay', el as HTMLElement, props.baseZIndex || base.hostInstance.$diatonicvue.config.zIndex.overlay)
  }

  // Issue: #7508
  base.$attrSelector && el.setAttribute(base.$attrSelector, '')

  alignOverlay()
  emit('show')
}
function onOverlayEnterComplete() {
  bindOutsideClickListener()
  bindScrollListener()
  bindResizeListener()
}
function onOverlayAfterLeave(el: Element) {
  if (props.autoZIndex) {
    ZIndex.clear(el as HTMLElement)
  }
}
function onOverlayLeave() {
  currentView.value = props.view
  unbindOutsideClickListener()
  unbindScrollListener()
  unbindResizeListener()
  emit('hide')

  overlay = null
}
function onPrevButtonClick(event: MouseEvent) {
  navigationState = { backward: true, button: true }
  navBackward(event)
}
function onNextButtonClick(event: MouseEvent) {
  navigationState = { backward: false, button: true }
  navForward(event)
}
function navBackward(event: MouseEvent | KeyboardEvent) {
  event.preventDefault()

  if (!isEnabled()) {
    return
  }

  if (currentView.value === 'month') {
    decrementYear()
    emit('year-change', { month: currentMonth.value, year: currentYear.value })
  }
  else if (currentView.value === 'year') {
    decrementDecade()
  }
  else {
    if (event.shiftKey) {
      decrementYear()
    }
    else {
      if (currentMonth.value === 0) {
        currentMonth.value = 11
        decrementYear()
      }
      else {
        currentMonth.value!--
      }

      emit('month-change', { month: currentMonth.value! + 1, year: currentYear.value })
    }
  }
}
function navForward(event: MouseEvent | KeyboardEvent) {
  event.preventDefault()

  if (!isEnabled()) {
    return
  }

  if (currentView.value === 'month') {
    incrementYear()
    emit('year-change', { month: currentMonth.value, year: currentYear.value })
  }
  else if (currentView.value === 'year') {
    incrementDecade()
  }
  else {
    if (event.shiftKey) {
      incrementYear()
    }
    else {
      if (currentMonth.value === 11) {
        currentMonth.value = 0
        incrementYear()
      }
      else {
        currentMonth.value!++
      }

      emit('month-change', { month: currentMonth.value! + 1, year: currentYear.value })
    }
  }
}
function decrementYear() {
  currentYear.value!--
}
function decrementDecade() {
  currentYear.value = currentYear.value! - 10
}
function incrementYear() {
  currentYear.value!++
}
function incrementDecade() {
  currentYear.value = currentYear.value! + 10
}
function switchToMonthView(event: Event) {
  currentView.value = 'month'
  setTimeout(updateFocus, 0)
  event.preventDefault()
}
function switchToYearView(event: Event) {
  currentView.value = 'year'
  setTimeout(updateFocus, 0)
  event.preventDefault()
}
function isEnabled() {
  return !props.disabled && !props.readonly
}
function updateCurrentTimeMeta(date: Date) {
  let hour = date.getHours()

  if (props.hourFormat === '12') {
    pm.value = hour > 11

    if (hour >= 12) {
      hour = hour == 12
        ? 12
        : hour - 12
    }
  }

  currentHour.value = Math.floor(hour / props.stepHour) * props.stepHour
  currentMinute.value = Math.floor(date.getMinutes() / props.stepMinute) * props.stepMinute
  currentSecond.value = Math.floor(date.getSeconds() / props.stepSecond) * props.stepSecond
}
function bindOutsideClickListener() {
  if (!outsideClickListener) {
    outsideClickListener = (event: Event) => {
      if (overlayVisible.value && isOutsideClicked(event)) {
        overlayVisible.value = false
      }
    }

    document.addEventListener('mousedown', outsideClickListener)
  }
}
function unbindOutsideClickListener() {
  if (outsideClickListener) {
    document.removeEventListener('mousedown', outsideClickListener)
    outsideClickListener = null
  }
}
function bindScrollListener() {
  if (!scrollHandler) {
    scrollHandler = new ConnectedOverlayScrollHandler(container.value, () => {
      if (overlayVisible.value) {
        overlayVisible.value = false
      }
    })
  }

  scrollHandler.bindScrollListener()
}
function unbindScrollListener() {
  if (scrollHandler) {
    scrollHandler.unbindScrollListener()
  }
}
function bindResizeListener() {
  if (!resizeListener) {
    resizeListener = () => {
      if (overlayVisible.value && !isTouchDevice()) {
        overlayVisible.value = false
      }
    }

    window.addEventListener('resize', resizeListener)
  }
}
function unbindResizeListener() {
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
}
function bindMatchMediaListener() {
  if (!matchMediaListener) {
    const mql = matchMedia(`(max-width: ${props.breakpoint})`)

    query.value = mql
    queryMatches.value = mql.matches

    matchMediaListener = () => {
      queryMatches.value = mql.matches
      mobileActive = false
    }

    query.value.addEventListener('change', matchMediaListener)
  }
}
function unbindMatchMediaListener() {
  if (matchMediaListener) {
    query.value!.removeEventListener('change', matchMediaListener)
    matchMediaListener = null
  }
}
function bindMatchMediaOrientationListener() {
  if (!matchMediaOrientationListener) {
    const mql = matchMedia(`(orientation: portrait)`)

    queryOrientation.value = mql

    matchMediaOrientationListener = () => {
      alignOverlay()
    }

    queryOrientation.value.addEventListener('change', matchMediaOrientationListener)
  }
}
function unbindMatchMediaOrientationListener() {
  if (matchMediaOrientationListener) {
    queryOrientation.value!.removeEventListener('change', matchMediaOrientationListener)
    queryOrientation.value = null
    matchMediaOrientationListener = null
  }
}
function isOutsideClicked(event: Event) {
  const composedPath = event.composedPath()
  return !(container.value!.isSameNode(event.target as Node) || isNavIconClicked(event) || composedPath.includes(container.value as HTMLElement) || composedPath.includes(overlay!))
}
function isNavIconClicked(event: Event) {
  return (previousButton && (previousButton.isSameNode(event.target as Node) || previousButton.contains(event.target as Node))) || (nextButton && (nextButton.isSameNode(event.target as Node) || nextButton.contains(event.target as Node)))
}
function alignOverlay() {
  if (overlay) {
    if (props.appendTo === 'self' || props.inline) {
      relativePosition(overlay, container.value!)
    }
    else {
      if (props.view === 'date') {
        overlay.style.width = `${getOuterWidth(overlay)}px`
        overlay.style.minWidth = `${getOuterWidth(container.value)}px`
      }
      else {
        overlay.style.width = `${getOuterWidth(container.value)}px`
      }

      absolutePosition(overlay, container.value!)
    }
  }
}
function onButtonClick() {
  if (isEnabled()) {
    if (!overlayVisible.value) {
      input!.focus()
      overlayVisible.value = true
    }
    else {
      overlayVisible.value = false
    }
  }
}
function isDateDisabled(day: number, month: number, year: number) {
  if (props.disabledDates) {
    for (const disabledDate of props.disabledDates) {
      if (disabledDate.getFullYear() === year && disabledDate.getMonth() === month && disabledDate.getDate() === day) {
        return true
      }
    }
  }

  return false
}
function isDayDisabled(day: number, month: number, year: number) {
  if (props.disabledDays) {
    const weekday = new Date(year, month, day)
    const weekdayNumber = weekday.getDay()

    return props.disabledDays.includes(weekdayNumber)
  }

  return false
}
// Dead in the original too — kept for API parity (public methods on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function onMonthDropdownChange(value: string) {
  currentMonth.value = parseInt(value)
  emit('month-change', { month: currentMonth.value + 1, year: currentYear.value })
}
// Dead in the original too — kept for API parity (public methods on the original instance)
// eslint-disable-next-line no-unused-vars, unused-imports/no-unused-vars
function onYearDropdownChange(value: string) {
  currentYear.value = parseInt(value)
  emit('year-change', { month: currentMonth.value, year: currentYear.value })
}
function onDateSelect(event: Event | null, dateMeta: DateMeta) {
  if (props.disabled || !dateMeta.selectable) {
    return
  }

  find(overlay!, 'table td span:not([data-p-disabled="true"])').forEach(cell => ((cell as HTMLElement).tabIndex = -1))

  if (event) {
    (event.currentTarget as HTMLElement).focus()
  }

  if (isMultipleSelection() && isSelected(dateMeta)) {
    const newValue = (rawValue.value as Date[]).filter(date => !isDateEquals(parseValueForComparison(date), dateMeta))

    updateModel(newValue)
  }
  else {
    if (shouldSelectDate()) {
      if (dateMeta.otherMonth) {
        currentMonth.value = dateMeta.month
        currentYear.value = dateMeta.year
        selectDate(dateMeta)
      }
      else {
        selectDate(dateMeta)
      }
    }
  }

  if (isSingleSelection() && (!props.showTime || props.hideOnDateTimeSelect)) {
    if (input) {
      input.focus()
    }

    setTimeout(() => {
      overlayVisible.value = false
    }, 150)
  }
}
function selectDate(dateMeta: DateMeta) {
  let date = new Date(dateMeta.year, dateMeta.month, dateMeta.day)

  if (props.showTime) {
    props.hourFormat === '12' && currentHour.value !== 12 && pm.value
      ? date.setHours(currentHour.value! + 12)
      : date.setHours(currentHour.value!)

    date.setMinutes(currentMinute.value!)
    date.setSeconds(props.showSeconds ? currentSecond.value! : 0)
  }

  if (props.minDate && props.minDate > date) {
    date = props.minDate
    currentHour.value = date.getHours()
    currentMinute.value = date.getMinutes()
    currentSecond.value = date.getSeconds()
  }

  if (props.maxDate && props.maxDate < date) {
    date = props.maxDate
    currentHour.value = date.getHours()
    currentMinute.value = date.getMinutes()
    currentSecond.value = date.getSeconds()
  }

  let modelVal: Date | Date[] | Array<Date | null> | null = null

  if (isSingleSelection()) {
    modelVal = date
  }
  else if (isMultipleSelection()) {
    modelVal = rawValue.value
      ? [...(rawValue.value as Date[]), date]
      : [date]
  }
  else if (isRangeSelection()) {
    if (rawValue.value && (rawValue.value as Date[]).length) {
      let startDate = parseValueForComparison((rawValue.value as Date[])[0])
      let endDate: Date | null = (rawValue.value as Date[])[1]
      if (!endDate && date.getTime() >= startDate!.getTime()) {
        endDate = date
        focusedDateIndex.value = 1
      }
      else {
        startDate = date
        endDate = null
        focusedDateIndex.value = 0
      }
      modelVal = [startDate!, endDate]
    }
    else {
      modelVal = [date, null]
      focusedDateIndex.value = 0
    }
  }

  if (modelVal !== null) {
    updateModel(modelVal)
  }

  if (isRangeSelection() && props.hideOnRangeSelection && (modelVal as Array<Date | null>)[1] !== null) {
    setTimeout(() => {
      overlayVisible.value = false
    }, 150)
  }

  emit('date-select', date)
}
function updateModel(value: Date | Date[] | Array<Date | null> | string | null | undefined) {
  rawValue.value = value

  if (props.updateModelType === 'date') {
    if (isSingleSelection()) {
      writeValue(value)
    }
    else {
      let stringArrValue = null

      if (Array.isArray(value)) {
        stringArrValue = value.map(date => parseValueForComparison(date))
      }

      writeValue(stringArrValue)
    }
  }
  else if (props.updateModelType == 'string') {
    if (isSingleSelection()) {
      writeValue(formatDateTime(value as Date | string))
    }
    else if (isMultipleSelection()) {
      let stringArrValue = null

      if (Array.isArray(value)) {
        stringArrValue = value.map(date => formatDateTime(date))
      }

      writeValue(stringArrValue)
    }
    else if (isRangeSelection()) {
      let stringArrValue = null

      if (Array.isArray(value)) {
        stringArrValue = value.map((date) => {
          if (date === null || date === undefined) {
            return null
          }
          return typeof date === 'string'
            ? date
            : formatDateTime(date)
        })
      }

      writeValue(stringArrValue)
    }
  }
}
function shouldSelectDate() {
  if (isMultipleSelection()) {
    return props.maxDateCount != null
      ? props.maxDateCount > (rawValue.value ? (rawValue.value as Date[]).length : 0)
      : true
  }
  else {
    return true
  }
}
function isSingleSelection() {
  return props.selectionMode === 'single'
}
function isRangeSelection() {
  return props.selectionMode === 'range'
}
function isMultipleSelection() {
  return props.selectionMode === 'multiple'
}
function formatValue(value: Date | Date[] | Array<Date | null> | string | null | undefined): string {
  if (typeof value === 'string') {
    return props.dateFormat
      ? (isNaN(new Date(value).getTime())
          ? value
          : formatDate(new Date(value), props.dateFormat))
      : value
  }

  let formattedValue = ''

  if (value) {
    try {
      if (isSingleSelection()) {
        formattedValue = formatDateTime(value as Date)!
      }
      else if (isMultipleSelection()) {
        for (let i = 0; i < (value as Date[]).length; i++) {
          const dateAsString = typeof (value as Date[])[i] === 'string'
            ? formatDateTime(parseValueForComparison((value as Date[])[i]))
            : formatDateTime((value as Date[])[i])

          formattedValue += dateAsString

          if (i !== (value as Date[]).length - 1) {
            formattedValue += ', '
          }
        }
      }
      else if (isRangeSelection()) {
        if (value && (value as Date[]).length) {
          const startDate = parseValueForComparison((value as Date[])[0])
          const endDate = parseValueForComparison((value as Date[])[1])

          formattedValue = formatDateTime(startDate)!

          if (endDate) {
            formattedValue += ` - ${formatDateTime(endDate)}`
          }
        }
      }
    }
    catch (err) {
      formattedValue = value as unknown as string
    }
  }

  return formattedValue
}
function formatDateTime(date: Date | string | null | undefined) {
  let formattedValue = null

  if (isDate(date) && isNotEmpty(date)) {
    if (props.timeOnly) {
      formattedValue = formatTime(date)
    }
    else {
      formattedValue = formatDate(date, datePattern.value)

      if (props.showTime) {
        formattedValue += ` ${formatTime(date)}`
      }
    }
  }
  else if (props.updateModelType === 'string') {
    formattedValue = date as string
  }

  return formattedValue
}
function formatDate(date: Date, format: string) {
  if (!date) {
    return ''
  }

  let iFormat: number

  const lookAhead = (match: string) => {
    const matches = iFormat + 1 < format.length && format.charAt(iFormat + 1) === match

    if (matches) {
      iFormat++
    }

    return matches
  }
  const formatNumber = (match: string, value: number, len: number) => {
    let num = `${value}`

    if (lookAhead(match)) {
      while (num.length < len) {
        num = `0${num}`
      }
    }

    return num
  }
  const formatName = (match: string, value: number, shortNames: string[], longNames: string[]) => {
    return lookAhead(match)
      ? longNames[value]
      : shortNames[value]
  }

  let output = ''
  let literal = false

  if (date) {
    for (iFormat = 0; iFormat < format.length; iFormat++) {
      if (literal) {
        if (format.charAt(iFormat) === '\'' && !lookAhead('\'')) {
          literal = false
        }
        else {
          output += format.charAt(iFormat)
        }
      }
      else {
        switch (format.charAt(iFormat)) {
          case 'd':
            output += formatNumber('d', date.getDate(), 2)
            break
          case 'D':
            output += formatName('D', date.getDay(), base.hostInstance.$diatonicvue.config.locale.dayNamesShort, base.hostInstance.$diatonicvue.config.locale.dayNames)
            break
          case 'o':
            output += formatNumber('o', Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000), 3)
            break
          case 'm':
            output += formatNumber('m', date.getMonth() + 1, 2)
            break
          case 'M':
            output += formatName('M', date.getMonth(), base.hostInstance.$diatonicvue.config.locale.monthNamesShort, base.hostInstance.$diatonicvue.config.locale.monthNames)
            break
          case 'y':
            output += lookAhead('y')
              ? date.getFullYear()
              : (date.getFullYear() % 100 < 10
                  ? '0'
                  : '') + (date.getFullYear() % 100)
            break
          case '@':
            output += date.getTime()
            break
          case '!':
            output += date.getTime() * 10000 + ticksTo1970.value
            break
          case '\'':
            if (lookAhead('\'')) {
              output += '\''
            }
            else {
              literal = true
            }

            break
          default:
            output += format.charAt(iFormat)
        }
      }
    }
  }

  return output
}
function formatTime(date: Date) {
  if (!date) {
    return ''
  }

  let output = ''
  let hours = date.getHours()
  const minutes = date.getMinutes()
  const seconds = date.getSeconds()

  if (props.hourFormat === '12' && hours > 11 && hours !== 12) {
    hours -= 12
  }

  if (props.hourFormat === '12') {
    output += hours === 0
      ? 12
      : hours < 10
        ? `0${hours}`
        : hours
  }
  else {
    output += hours < 10
      ? `0${hours}`
      : hours
  }

  output += ':'
  output += minutes < 10
    ? `0${minutes}`
    : minutes

  if (props.showSeconds) {
    output += ':'
    output += seconds < 10
      ? `0${seconds}`
      : seconds
  }

  if (props.hourFormat === '12') {
    output += date.getHours() > 11
      ? ` ${base.hostInstance.$diatonicvue.config.locale.pm}`
      : ` ${base.hostInstance.$diatonicvue.config.locale.am}`
  }

  return output
}
function onTodayButtonClick(event: Event) {
  const date = new Date()
  const dateMeta = {
    day: date.getDate(),
    month: date.getMonth(),
    year: date.getFullYear(),
    otherMonth: date.getMonth() !== currentMonth.value || date.getFullYear() !== currentYear.value,
    today: true,
    selectable: true,
  }

  onDateSelect(null, dateMeta)
  emit('today-click', date)
  event.preventDefault()
}
function onClearButtonClick(event: Event) {
  updateModel(null)
  overlayVisible.value = false
  emit('clear-click', event)
  event.preventDefault()
}
function onTimePickerElementMouseDown(event: Event, type: number, direction: number) {
  if (isEnabled()) {
    repeat(event, null, type, direction)
    event.preventDefault()
  }
}
function onTimePickerElementMouseUp(event: Event) {
  if (isEnabled()) {
    clearTimePickerTimer()
    updateModelTime()
    event.preventDefault()
  }
}
function onTimePickerElementMouseLeave() {
  clearTimePickerTimer()
}
function onTimePickerElementKeyDown(event: KeyboardEvent, type: number, direction: number) {
  switch (event.code) {
    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      if (isEnabled()) {
        repeat(event, null, type, direction)
        event.preventDefault()
      }
      break
  }
}
function onTimePickerElementKeyUp(event: KeyboardEvent) {
  switch (event.code) {
    case 'Enter':
    case 'NumpadEnter':
    case 'Space':
      if (isEnabled()) {
        clearTimePickerTimer()
        updateModelTime()
        event.preventDefault()
      }
      break
  }
}
function repeat(event: Event, interval: number | null, type: number, direction: number) {
  const i = interval || 500

  clearTimePickerTimer()
  timePickerTimer = setTimeout(() => {
    repeat(event, 100, type, direction)
  }, i)

  switch (type) {
    case 0:
      if (direction === 1)
        incrementHour(event)
      else decrementHour(event)
      break

    case 1:
      if (direction === 1)
        incrementMinute(event)
      else decrementMinute(event)
      break

    case 2:
      if (direction === 1)
        incrementSecond(event)
      else decrementSecond(event)
      break
  }
}
function convertTo24Hour(hours: number, pm: boolean) {
  if (props.hourFormat == '12') {
    if (hours === 12) {
      return pm ? 12 : 0
    }
    else {
      return pm
        ? hours + 12
        : hours
    }
  }

  return hours
}
function validateTime(hour: number, minute: number, second: number, pm: boolean) {
  let value = viewDate.value
  const convertedHour = convertTo24Hour(hour, pm)

  if (isRangeSelection()) {
    value = rawValue.value
      ? (rawValue.value as Date[])[1] || (rawValue.value as Date[])[0]
      : value
  }

  if (isMultipleSelection()) {
    value = rawValue.value
      ? (rawValue.value as Date[])[(rawValue.value as Date[]).length - 1]
      : value
  }

  const valueDateString = value
    ? (value as Date).toDateString()
    : null

  if (props.minDate && valueDateString && props.minDate.toDateString() === valueDateString) {
    if (props.minDate.getHours() > convertedHour) {
      return false
    }

    if (props.minDate.getHours() === convertedHour) {
      if (props.minDate.getMinutes() > minute) {
        return false
      }

      if (props.minDate.getMinutes() === minute) {
        if (props.minDate.getSeconds() > second) {
          return false
        }
      }
    }
  }

  if (props.maxDate && valueDateString && props.maxDate.toDateString() === valueDateString) {
    if (props.maxDate.getHours() < convertedHour) {
      return false
    }

    if (props.maxDate.getHours() === convertedHour) {
      if (props.maxDate.getMinutes() < minute) {
        return false
      }

      if (props.maxDate.getMinutes() === minute) {
        if (props.maxDate.getSeconds() < second) {
          return false
        }
      }
    }
  }

  return true
}
function incrementHour(event: Event) {
  const prevHour = currentHour.value!
  let newHour = currentHour.value! + Number(props.stepHour)
  let newPM = pm.value!

  if (props.hourFormat == '24') {
    newHour = newHour >= 24
      ? newHour - 24
      : newHour
  }
  else if (props.hourFormat == '12') {
    // Before the AM/PM break, now after
    if (prevHour < 12 && newHour > 11) {
      newPM = !pm.value
    }

    newHour = newHour >= 13
      ? newHour - 12
      : newHour
  }

  if (validateTime(newHour, currentMinute.value!, currentSecond.value!, newPM)) {
    currentHour.value = newHour
    pm.value = newPM
  }

  event.preventDefault()
}
function decrementHour(event: Event) {
  let newHour = currentHour.value! - props.stepHour
  let newPM = pm.value!

  if (props.hourFormat == '24') {
    newHour = newHour < 0
      ? 24 + newHour
      : newHour
  }
  else if (props.hourFormat == '12') {
    // If we were at noon/midnight, then switch
    if (currentHour.value === 12) {
      newPM = !pm.value
    }

    newHour = newHour <= 0
      ? 12 + newHour
      : newHour
  }

  if (validateTime(newHour, currentMinute.value!, currentSecond.value!, newPM)) {
    currentHour.value = newHour
    pm.value = newPM
  }

  event.preventDefault()
}
function incrementMinute(event: Event) {
  const newMinute = currentMinute.value! + Number(props.stepMinute)

  if (validateTime(currentHour.value!, newMinute, currentSecond.value!, pm.value!)) {
    currentMinute.value = newMinute > 59
      ? newMinute - 60
      : newMinute
  }

  event.preventDefault()
}
function decrementMinute(event: Event) {
  let newMinute = currentMinute.value! - props.stepMinute

  newMinute = newMinute < 0
    ? 60 + newMinute
    : newMinute

  if (validateTime(currentHour.value!, newMinute, currentSecond.value!, pm.value!)) {
    currentMinute.value = newMinute
  }

  event.preventDefault()
}
function incrementSecond(event: Event) {
  const newSecond = currentSecond.value! + Number(props.stepSecond)

  if (validateTime(currentHour.value!, currentMinute.value!, newSecond, pm.value!)) {
    currentSecond.value = newSecond > 59
      ? newSecond - 60
      : newSecond
  }

  event.preventDefault()
}
function decrementSecond(event: Event) {
  let newSecond = currentSecond.value! - props.stepSecond

  newSecond = newSecond < 0
    ? 60 + newSecond
    : newSecond

  if (validateTime(currentHour.value!, currentMinute.value!, newSecond, pm.value!)) {
    currentSecond.value = newSecond
  }

  event.preventDefault()
}
function updateModelTime() {
  timePickerChange = true
  let value = viewDate.value

  if (isRangeSelection()) {
    value = rawValue.value
      ? (rawValue.value as Date[])[focusedDateIndex.value] || (rawValue.value as Date[])[0]
      : value
  }

  if (isMultipleSelection()) {
    value = rawValue.value
      ? (rawValue.value as Date[])[(rawValue.value as Date[]).length - 1]
      : value
  }

  value = value
    ? new Date((value as Date).getTime())
    : new Date()

  if (props.hourFormat == '12') {
    if (currentHour.value === 12) {
      value.setHours(pm.value ? 12 : 0)
    }
    else {
      value.setHours(pm.value
        ? currentHour.value! + 12
        : currentHour.value!)
    }
  }
  else {
    value.setHours(currentHour.value!)
  }

  value.setMinutes(currentMinute.value!)
  value.setSeconds(currentSecond.value!)

  if (isRangeSelection()) {
    if (rawValue.value && focusedDateIndex.value === 1 && (rawValue.value as Date[])[1]) {
      value = [(rawValue.value as Date[])[0], value]
    }
    else if (rawValue.value && focusedDateIndex.value === 0) {
      value = [value, (rawValue.value as Date[])[1]]
    }
    else {
      value = [value, null]
    }
  }

  if (isMultipleSelection()) {
    value = rawValue.value
      ? [
          ...(rawValue.value as Date[]).slice(0, -1),
          value as Date,
        ]
      : [value as Date]
  }

  updateModel(value)
  emit('date-select', value)
  setTimeout(() => (timePickerChange = false), 0)
}
function toggleAMPM(event: Event) {
  const validHour = validateTime(currentHour.value!, currentMinute.value!, currentSecond.value!, !pm.value)

  if (!validHour && (props.maxDate || props.minDate))
    return

  pm.value = !pm.value
  updateModelTime()
  event.preventDefault()
}
function clearTimePickerTimer() {
  if (timePickerTimer) {
    clearInterval(timePickerTimer)
  }
}
function onMonthSelect(event: Event, { month, index }: { month: { value: string, selectable: boolean }, index: number }) {
  if (props.view === 'month') {
    onDateSelect(event, {
      year: currentYear.value!,
      month: index,
      day: 1,
      selectable: true,
    })
  }
  else {
    currentMonth.value = index
    currentView.value = 'date'
    emit('month-change', { month: currentMonth.value + 1, year: currentYear.value })
  }

  setTimeout(updateFocus, 0)
}
function onYearSelect(event: Event, year: { value: number }) {
  if (props.view === 'year') {
    onDateSelect(event, {
      year: year.value,
      month: 0,
      day: 1,
      selectable: true,
    })
  }
  else {
    currentYear.value = year.value
    currentView.value = 'month'
    emit('year-change', { month: currentMonth.value, year: currentYear.value })
  }

  setTimeout(updateFocus, 0)
}
function updateCurrentMetaData() {
  const currentDate = viewDate.value as Date

  currentMonth.value = currentDate.getMonth()
  currentYear.value = currentDate.getFullYear()

  if (props.showTime || props.timeOnly) {
    let timeDate = currentDate

    if (isRangeSelection() && rawValue.value && (rawValue.value as Date[])[focusedDateIndex.value]) {
      timeDate = (rawValue.value as Date[])[focusedDateIndex.value]
    }

    updateCurrentTimeMeta(timeDate)
  }
}
function isValidSelection(value: Date | (Date | null)[] | null | undefined) {
  if (value == null) {
    return true
  }

  let isValid = true

  if (isSingleSelection()) {
    if (!isSelectable((value as Date).getDate(), (value as Date).getMonth(), (value as Date).getFullYear(), false)) {
      isValid = false
    }
  }
  else if ((value as Date[]).every(v => isSelectable(v.getDate(), v.getMonth(), v.getFullYear(), false))) {
    if (isRangeSelection()) {
      isValid = (value as Date[]).length > 1 && (value as Date[])[1] >= (value as Date[])[0]
    }
  }

  return isValid
}
function parseValue(text: string) {
  if (!text || text.trim().length === 0) {
    return null
  }

  let value

  if (isSingleSelection()) {
    value = parseDateTime(text)
  }
  else if (isMultipleSelection()) {
    const tokens = text.split(',')

    value = []

    for (const token of tokens) {
      value.push(parseDateTime(token.trim()))
    }
  }
  else if (isRangeSelection()) {
    const tokens = text.split(' - ')

    value = []

    for (let i = 0; i < tokens.length; i++) {
      value[i] = parseDateTime(tokens[i].trim())
    }
  }

  return value
}
function safeParse(value: string) {
  try {
    return parseValue(value)
  }
  catch (e) {
    const date = new Date(value)

    return !isNaN(date.getTime())
      ? (isSingleSelection()
          ? date
          : [date])
      : null
  }
}
function parseValueForComparison(value: Date | string | null | undefined): Date | null | undefined {
  if (typeof value === 'string') {
    const parsedValue = parseValue(value)

    return isSingleSelection()
      ? (parsedValue as Date | null | undefined)
      : (parsedValue as Date[])[0]
  }

  return value
}
function parseDateTime(text: string) {
  let date
  const amLabel = base.hostInstance.$diatonicvue.config.locale.am
  const pmLabel = base.hostInstance.$diatonicvue.config.locale.pm
  const ampmPattern = `${amLabel}|${pmLabel}|am|pm`
  const parts = text.match(new RegExp(`(?:(.+?) )?(\\d{2}:\\d{2}(?::\\d{2})?)(?:\\s+(${ampmPattern}))?`, 'i')) as RegExpMatchArray

  if (props.timeOnly) {
    date = new Date()
    populateTime(date, parts[2], parts[3])
  }
  else {
    const dateFormat = datePattern.value

    if (props.showTime) {
      date = parseDate(parts[1], dateFormat)
      populateTime(date!, parts[2], parts[3])
    }
    else {
      date = parseDate(text, dateFormat)
    }
  }

  return date
}
function populateTime(value: Date, timeString: string, ampm: string) {
  if (props.hourFormat == '12' && !ampm) {
    throw new Error('Invalid time')
  }

  pm.value = ampm.toLowerCase() === base.hostInstance.$diatonicvue.config.locale.pm.toLowerCase() || ampm.toLowerCase() === 'pm'
  const time = parseTime(timeString)

  value.setHours(time.hour)
  value.setMinutes(time.minute)
  value.setSeconds(time.second ?? 0)
}
function parseTime(value: string) {
  const tokens = value.split(':')
  const validTokenLength = props.showSeconds ? 3 : 2
  const regex = /^\d\d$/

  if (tokens.length !== validTokenLength || !regex.test(tokens[0]) || !regex.test(tokens[1]) || (props.showSeconds && !regex.test(tokens[2]))) {
    throw new Error('Invalid time')
  }

  let h = parseInt(tokens[0])
  const m = parseInt(tokens[1])
  const s = props.showSeconds
    ? parseInt(tokens[2])
    : null

  if (isNaN(h) || isNaN(m) || h > 23 || m > 59 || (props.hourFormat == '12' && h > 12) || (props.showSeconds && (isNaN(s!) || s! > 59))) {
    throw new Error('Invalid time')
  }
  else {
    if (props.hourFormat == '12' && h !== 12 && pm.value) {
      h += 12
    }
    else if (props.hourFormat == '12' && h == 12 && !pm.value) {
      h = 0
    }

    return { hour: h, minute: m, second: s }
  }
}
function parseDate(value: string | Date | null, format: string) {
  if (format == null || value == null) {
    throw new Error('Invalid arguments')
  }

  value = typeof value === 'object'
    ? value.toString()
    : `${value}`

  if (value === '') {
    return null
  }

  let iFormat: number
  let dim
  let extra
  let iValue = 0
  const shortYearCutoff = typeof props.shortYearCutoff !== 'string'
    ? props.shortYearCutoff
    : (new Date().getFullYear() % 100) + parseInt(props.shortYearCutoff, 10)
  let year = -1
  let month = -1
  let day = -1
  let doy = -1
  let literal = false
  let date
  const lookAhead = (match: string) => {
    const matches = iFormat + 1 < format.length && format.charAt(iFormat + 1) === match

    if (matches) {
      iFormat++
    }

    return matches
  }
  const getNumber = (match: string) => {
    const isDoubled = lookAhead(match)
    const size = match === '@'
      ? 14
      : match === '!'
        ? 20
        : match === 'y' && isDoubled
          ? 4
          : match === 'o'
            ? 3
            : 2
    const minSize = match === 'y'
      ? size
      : 1
    const digits = new RegExp(`^\\d{${minSize},${size}}`)
    const num = value.substring(iValue).match(digits)

    if (!num) {
      throw new Error(`Missing number at position ${iValue}`)
    }

    iValue += num[0].length

    return parseInt(num[0], 10)
  }
  const getName = (match: string, shortNames: string[], longNames: string[]) => {
    let index = -1
    const arr = lookAhead(match)
      ? longNames
      : shortNames
    const names: [number, string][] = []

    for (let i = 0; i < arr.length; i++) {
      names.push([i, arr[i]])
    }

    names.sort((a, b) => {
      return -(a[1].length - b[1].length)
    })

    for (let i = 0; i < names.length; i++) {
      const name = names[i][1]

      if (value.substr(iValue, name.length).toLowerCase() === name.toLowerCase()) {
        index = names[i][0]
        iValue += name.length
        break
      }
    }

    if (index !== -1) {
      return index + 1
    }
    else {
      throw new Error(`Unknown name at position ${iValue}`)
    }
  }
  const checkLiteral = () => {
    if (value.charAt(iValue) !== format.charAt(iFormat)) {
      throw new Error(`Unexpected literal at position ${iValue}`)
    }

    iValue++
  }

  if (currentView.value === 'month') {
    day = 1
  }

  if (currentView.value === 'year') {
    day = 1
    month = 1
  }

  for (iFormat = 0; iFormat < format.length; iFormat++) {
    if (literal) {
      if (format.charAt(iFormat) === '\'' && !lookAhead('\'')) {
        literal = false
      }
      else {
        checkLiteral()
      }
    }
    else {
      switch (format.charAt(iFormat)) {
        case 'd':
          day = getNumber('d')
          break
        case 'D':
          getName('D', base.hostInstance.$diatonicvue.config.locale.dayNamesShort, base.hostInstance.$diatonicvue.config.locale.dayNames)
          break
        case 'o':
          doy = getNumber('o')
          break
        case 'm':
          month = getNumber('m')
          break
        case 'M':
          month = getName('M', base.hostInstance.$diatonicvue.config.locale.monthNamesShort, base.hostInstance.$diatonicvue.config.locale.monthNames)
          break
        case 'y':
          year = getNumber('y')
          break
        case '@':
          date = new Date(getNumber('@'))
          year = date.getFullYear()
          month = date.getMonth() + 1
          day = date.getDate()
          break
        case '!':
          date = new Date((getNumber('!') - ticksTo1970.value) / 10000)
          year = date.getFullYear()
          month = date.getMonth() + 1
          day = date.getDate()
          break
        case '\'':
          if (lookAhead('\'')) {
            checkLiteral()
          }
          else {
            literal = true
          }

          break
        default:
          checkLiteral()
      }
    }
  }

  if (iValue < value.length) {
    extra = value.substr(iValue)

    if (!/^\s+/.test(extra)) {
      throw new Error(`Extra/unparsed characters found in date: ${extra}`)
    }
  }

  if (year === -1) {
    year = new Date().getFullYear()
  }
  else if (year < 100) {
    year += new Date().getFullYear() - (new Date().getFullYear() % 100) + (year <= shortYearCutoff
      ? 0
      : -100)
  }

  if (doy > -1) {
    month = 1
    day = doy

    do {
      dim = getDaysCountInMonth(month - 1, year)

      if (day <= dim) {
        break
      }

      month++
      day -= dim
    } while (true)
  }

  date = daylightSavingAdjust(new Date(year, month - 1, day))!

  if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
    throw new Error('Invalid date') // E.g. 31/02/00
  }

  return date
}
function getWeekNumber(date: Date) {
  const checkDate = new Date(date.getTime())

  checkDate.setDate(checkDate.getDate() + 4 - (checkDate.getDay() || 7))
  const time = checkDate.getTime()

  checkDate.setMonth(0)
  checkDate.setDate(1)

  return Math.floor(Math.round((time - checkDate.getTime()) / 86400000) / 7) + 1
}
function onDateCellKeydown(event: KeyboardEvent, date: DateMeta, groupIndex: number) {
  event.preventDefault()
  const cellContent = event.currentTarget as HTMLElement
  const cell = cellContent.parentElement as HTMLElement

  const cellIndex = getIndex(cell)

  switch (event.code) {
    case 'ArrowDown': {
      cellContent.tabIndex = -1

      const nextRow = cell.parentElement!.nextElementSibling

      if (nextRow) {
        const tableRowIndex = getIndex(cell.parentElement!)
        const tableRows = Array.from(cell.parentElement!.parentElement!.children)
        const nextTableRows = tableRows.slice(tableRowIndex + 1)

        const hasNextFocusableDate = nextTableRows.find((el) => {
          const focusCell = el.children[cellIndex].children[0]

          return !getAttribute(focusCell, 'data-p-disabled')
        })

        if (hasNextFocusableDate) {
          const focusCell = hasNextFocusableDate.children[cellIndex].children[0] as HTMLElement

          focusCell.tabIndex = 0
          focusCell.focus()
        }
        else {
          navigationState = { backward: false }
          navForward(event)
        }
      }
      else {
        navigationState = { backward: false }
        navForward(event)
      }

      event.preventDefault()
      break
    }

    case 'ArrowUp': {
      cellContent.tabIndex = -1

      if (event.altKey) {
        overlayVisible.value = false
        focused.value = true
      }
      else {
        const prevRow = cell.parentElement!.previousElementSibling

        if (prevRow) {
          const tableRowIndex = getIndex(cell.parentElement!)
          const tableRows = Array.from(cell.parentElement!.parentElement!.children)
          const prevTableRows = tableRows.slice(0, tableRowIndex).reverse()

          const hasNextFocusableDate = prevTableRows.find((el) => {
            const focusCell = el.children[cellIndex].children[0]

            return !getAttribute(focusCell, 'data-p-disabled')
          })

          if (hasNextFocusableDate) {
            const focusCell = hasNextFocusableDate.children[cellIndex].children[0] as HTMLElement

            focusCell.tabIndex = 0
            focusCell.focus()
          }
          else {
            navigationState = { backward: true }
            navBackward(event)
          }
        }
        else {
          navigationState = { backward: true }
          navBackward(event)
        }
      }

      event.preventDefault()
      break
    }

    case 'ArrowLeft': {
      cellContent.tabIndex = -1
      const prevCell = cell.previousElementSibling

      if (prevCell) {
        const cells = Array.from(cell.parentElement!.children)
        const prevCells = cells.slice(0, cellIndex).reverse()

        const hasNextFocusableDate = prevCells.find((el) => {
          const focusCell = el.children[0]

          return !getAttribute(focusCell, 'data-p-disabled')
        })

        if (hasNextFocusableDate) {
          const focusCell = hasNextFocusableDate.children[0] as HTMLElement

          focusCell.tabIndex = 0
          focusCell.focus()
        }
        else {
          navigateToMonth(event, true, groupIndex)
        }
      }
      else {
        navigateToMonth(event, true, groupIndex)
      }

      event.preventDefault()
      break
    }

    case 'ArrowRight': {
      cellContent.tabIndex = -1
      const nextCell = cell.nextElementSibling

      if (nextCell) {
        const cells = Array.from(cell.parentElement!.children)
        const nextCells = cells.slice(cellIndex + 1)
        const hasNextFocusableDate = nextCells.find((el) => {
          const focusCell = el.children[0]

          return !getAttribute(focusCell, 'data-p-disabled')
        })

        if (hasNextFocusableDate) {
          const focusCell = hasNextFocusableDate.children[0] as HTMLElement

          focusCell.tabIndex = 0
          focusCell.focus()
        }
        else {
          navigateToMonth(event, false, groupIndex)
        }
      }
      else {
        navigateToMonth(event, false, groupIndex)
      }

      event.preventDefault()
      break
    }

    case 'Enter':
    case 'NumpadEnter':

    case 'Space': {
      onDateSelect(event, date)
      event.preventDefault()
      break
    }

    case 'Escape': {
      overlayVisible.value = false
      event.preventDefault()
      break
    }

    case 'Tab': {
      if (!props.inline) {
        trapFocus(event)
      }

      break
    }

    case 'Home': {
      cellContent.tabIndex = -1
      const currentRow = cell.parentElement!
      const focusCell = currentRow.children[0].children[0] as HTMLElement

      if (getAttribute(focusCell, 'data-p-disabled')) {
        navigateToMonth(event, true, groupIndex)
      }
      else {
        focusCell.tabIndex = 0
        focusCell.focus()
      }

      event.preventDefault()
      break
    }

    case 'End': {
      cellContent.tabIndex = -1
      const currentRow = cell.parentElement!
      const focusCell = currentRow.children[currentRow.children.length - 1].children[0] as HTMLElement

      if (getAttribute(focusCell, 'data-p-disabled')) {
        navigateToMonth(event, false, groupIndex)
      }
      else {
        focusCell.tabIndex = 0
        focusCell.focus()
      }

      event.preventDefault()
      break
    }

    case 'PageUp': {
      cellContent.tabIndex = -1
      if (event.shiftKey) {
        navigationState = { backward: true }
        navBackward(event)
      }
      else {
        navigateToMonth(event, true, groupIndex)
      }

      event.preventDefault()
      break
    }

    case 'PageDown': {
      cellContent.tabIndex = -1
      if (event.shiftKey) {
        navigationState = { backward: false }
        navForward(event)
      }
      else {
        navigateToMonth(event, false, groupIndex)
      }

      event.preventDefault()
      break
    }

    default:
      // no op
      break
  }
}
function navigateToMonth(event: KeyboardEvent, prev: boolean, groupIndex: number) {
  if (prev) {
    if (props.numberOfMonths === 1 || groupIndex === 0) {
      navigationState = { backward: true }
      navBackward(event)
    }
    else {
      const prevMonthContainer = overlay!.children[groupIndex - 1]
      const cells = find(prevMonthContainer, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])') as HTMLElement[]
      const focusCell = cells[cells.length - 1]

      focusCell.tabIndex = 0
      focusCell.focus()
    }
  }
  else {
    if (props.numberOfMonths === 1 || groupIndex === props.numberOfMonths - 1) {
      navigationState = { backward: false }
      navForward(event)
    }
    else {
      const nextMonthContainer = overlay!.children[groupIndex + 1]
      const focusCell = findSingle(nextMonthContainer, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])') as HTMLElement

      focusCell.tabIndex = 0
      focusCell.focus()
    }
  }
}
function onMonthCellKeydown(event: KeyboardEvent, index: { month: { value: string, selectable: boolean }, index: number }) {
  const cell = event.currentTarget as HTMLElement

  switch (event.code) {
    case 'ArrowUp':

    case 'ArrowDown': {
      cell.tabIndex = -1
      const cells = cell.parentElement!.children
      const cellIndex = getIndex(cell)
      const nextCell = cells[event.code === 'ArrowDown'
        ? cellIndex + 3
        : cellIndex - 3] as HTMLElement

      if (nextCell) {
        nextCell.tabIndex = 0
        nextCell.focus()
      }

      event.preventDefault()
      break
    }

    case 'ArrowLeft': {
      cell.tabIndex = -1
      const prevCell = cell.previousElementSibling as HTMLElement

      if (prevCell) {
        prevCell.tabIndex = 0
        prevCell.focus()
      }
      else {
        navigationState = { backward: true }
        navBackward(event)
      }

      event.preventDefault()
      break
    }

    case 'ArrowRight': {
      cell.tabIndex = -1
      const nextCell = cell.nextElementSibling as HTMLElement

      if (nextCell) {
        nextCell.tabIndex = 0
        nextCell.focus()
      }
      else {
        navigationState = { backward: false }
        navForward(event)
      }

      event.preventDefault()
      break
    }

    case 'PageUp': {
      if (event.shiftKey)
        return
      navigationState = { backward: true }
      navBackward(event)

      break
    }

    case 'PageDown': {
      if (event.shiftKey)
        return
      navigationState = { backward: false }
      navForward(event)

      break
    }

    case 'Enter':
    case 'NumpadEnter':

    case 'Space': {
      onMonthSelect(event, index)
      event.preventDefault()
      break
    }

    case 'Escape': {
      overlayVisible.value = false
      event.preventDefault()
      break
    }

    case 'Tab': {
      trapFocus(event)
      break
    }

    default:
      // no op
      break
  }
}
function onYearCellKeydown(event: KeyboardEvent, index: { value: number }) {
  const cell = event.currentTarget as HTMLElement

  switch (event.code) {
    case 'ArrowUp':

    case 'ArrowDown': {
      cell.tabIndex = -1
      const cells = cell.parentElement!.children
      const cellIndex = getIndex(cell)
      const nextCell = cells[event.code === 'ArrowDown'
        ? cellIndex + 2
        : cellIndex - 2] as HTMLElement

      if (nextCell) {
        nextCell.tabIndex = 0
        nextCell.focus()
      }

      event.preventDefault()
      break
    }

    case 'ArrowLeft': {
      cell.tabIndex = -1
      const prevCell = cell.previousElementSibling as HTMLElement

      if (prevCell) {
        prevCell.tabIndex = 0
        prevCell.focus()
      }
      else {
        navigationState = { backward: true }
        navBackward(event)
      }

      event.preventDefault()
      break
    }

    case 'ArrowRight': {
      cell.tabIndex = -1
      const nextCell = cell.nextElementSibling as HTMLElement

      if (nextCell) {
        nextCell.tabIndex = 0
        nextCell.focus()
      }
      else {
        navigationState = { backward: false }
        navForward(event)
      }

      event.preventDefault()
      break
    }

    case 'PageUp': {
      if (event.shiftKey)
        return
      navigationState = { backward: true }
      navBackward(event)

      break
    }

    case 'PageDown': {
      if (event.shiftKey)
        return
      navigationState = { backward: false }
      navForward(event)

      break
    }

    case 'Enter':
    case 'NumpadEnter':

    case 'Space': {
      onYearSelect(event, index)
      event.preventDefault()
      break
    }

    case 'Escape': {
      overlayVisible.value = false
      event.preventDefault()
      break
    }

    case 'Tab': {
      trapFocus(event)
      break
    }

    default:
      // no op
      break
  }
}
function updateFocus() {
  let cell

  if (navigationState) {
    if (navigationState.button) {
      initFocusableCell()

      if (navigationState.backward) {
        previousButton && previousButton.focus()
      }
      else {
        nextButton && nextButton.focus()
      }
    }
    else {
      if (navigationState.backward) {
        let cells

        if (currentView.value === 'month') {
          cells = find(overlay!, '[data-pc-section="monthview"] [data-pc-section="month"]:not([data-p-disabled="true"])')
        }
        else if (currentView.value === 'year') {
          cells = find(overlay!, '[data-pc-section="yearview"] [data-pc-section="year"]:not([data-p-disabled="true"])')
        }
        else {
          cells = find(overlay!, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])')
        }

        if (cells && cells.length > 0) {
          cell = cells[cells.length - 1]
        }
      }
      else {
        if (currentView.value === 'month') {
          cell = findSingle(overlay!, '[data-pc-section="monthview"] [data-pc-section="month"]:not([data-p-disabled="true"])')
        }
        else if (currentView.value === 'year') {
          cell = findSingle(overlay!, '[data-pc-section="yearview"] [data-pc-section="year"]:not([data-p-disabled="true"])')
        }
        else {
          cell = findSingle(overlay!, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])')
        }
      }

      if (cell) {
        const cellEl = cell as HTMLElement
        cellEl.tabIndex = 0
        cellEl.focus()
      }
    }

    navigationState = null
  }
  else {
    initFocusableCell()
  }
}
function initFocusableCell() {
  let cell

  if (currentView.value === 'month') {
    const cells = find(overlay!, '[data-pc-section="monthview"] [data-pc-section="month"]') as HTMLElement[]
    const selectedCell = findSingle(overlay!, '[data-pc-section="monthview"] [data-pc-section="month"][data-p-selected="true"]')

    cells.forEach(cell => (cell.tabIndex = -1))
    cell = selectedCell || cells[0]
  }
  else if (currentView.value === 'year') {
    const cells = find(overlay!, '[data-pc-section="yearview"] [data-pc-section="year"]') as HTMLElement[]
    const selectedCell = findSingle(overlay!, '[data-pc-section="yearview"] [data-pc-section="year"][data-p-selected="true"]')

    cells.forEach(cell => (cell.tabIndex = -1))
    cell = selectedCell || cells[0]
  }
  else {
    cell = findSingle(overlay!, 'span[data-p-selected="true"]')

    if (!cell) {
      const todayCell = findSingle(overlay!, 'td[data-p-today="true"] span:not([data-p-disabled="true"]):not([data-p-ink="true"])')

      if (todayCell)
        cell = todayCell
      else cell = findSingle(overlay!, '.p-datepicker-calendar td span:not([data-p-disabled="true"]):not([data-p-ink="true"])')
    }
  }

  if (cell) {
    const cellEl = cell as HTMLElement
    cellEl.tabIndex = 0

    if (!preventFocus && overlay && !overlay.contains(document.activeElement)) {
      cellEl.focus()
    }

    preventFocus = false
  }
}
function trapFocus(event: KeyboardEvent) {
  event.preventDefault()
  const focusableElements = getFocusableElements(overlay!) as HTMLElement[]

  if (focusableElements && focusableElements.length > 0) {
    if (!document.activeElement) {
      focusableElements[0].focus()
    }
    else {
      const focusedIndex = focusableElements.indexOf(document.activeElement as HTMLElement)

      if (event.shiftKey) {
        if (focusedIndex === -1 || focusedIndex === 0)
          focusableElements[focusableElements.length - 1].focus()
        else focusableElements[focusedIndex - 1].focus()
      }
      else {
        if (focusedIndex === -1) {
          if (props.timeOnly) {
            focusableElements[0].focus()
          }
          else {
            let elementIndex = focusableElements.findIndex(el => el.tagName === 'SPAN')

            if (elementIndex === -1) {
              elementIndex = focusableElements.findIndex(el => el.tagName === 'BUTTON')
            }

            if (elementIndex !== -1) {
              focusableElements[elementIndex].focus()
            }
            else {
              focusableElements[0].focus()
            }
          }
        }
        else if (focusedIndex === focusableElements.length - 1) {
          focusableElements[0].focus()
        }
        else {
          focusableElements[focusedIndex + 1].focus()
        }
      }
    }
  }
}
function onContainerButtonKeydown(event: KeyboardEvent) {
  switch (event.code) {
    case 'Tab':
      trapFocus(event)
      break

    case 'Escape':
      overlayVisible.value = false
      event.preventDefault()
      break

    default:
      // Noop
      break
  }

  emit('keydown', event)
}
function onInput(event: Event) {
  try {
    selectionStart = input!.selectionStart
    selectionEnd = input!.selectionEnd

    if (clearIcon.value?.$el?.style) {
      clearIcon.value.$el.style.display = isEmpty((event.target as HTMLInputElement).value)
        ? 'none'
        : 'block'
    }

    const value = parseValue((event.target as HTMLInputElement).value)

    if (isValidSelection(value)) {
      typeUpdate = true
      updateModel(props.updateModelType === 'string'
        ? formatValue(value)
        : value)
      updateCurrentMetaData()
    }
  }
  catch (err) {
    /* NoOp */
  }

  emit('input', event)
}
function onInputClick() {
  if (props.showOnFocus && isEnabled() && !overlayVisible.value) {
    overlayVisible.value = true
  }
}
function onFocus(event: Event) {
  if (props.showOnFocus && isEnabled()) {
    overlayVisible.value = true
  }

  focused.value = true
  emit('focus', event)
}
function onBlur(event: Event) {
  const inputEl = event.target as HTMLInputElement

  emit('blur', { originalEvent: event, value: inputEl.value })
  formField.value.onBlur?.()

  focused.value = false
  inputEl.value = formatValue(rawValue.value)

  if (clearIcon.value?.$el?.style) {
    clearIcon.value.$el.style.display = isEmpty(inputEl.value)
      ? 'none'
      : 'block'
  }
}
function onKeyDown(event: KeyboardEvent) {
  if (event.code === 'ArrowDown' && overlay) {
    trapFocus(event)
  }
  else if (event.code === 'ArrowDown' && !overlay) {
    overlayVisible.value = true
  }
  else if (event.code === 'Escape') {
    if (overlayVisible.value) {
      overlayVisible.value = false
      event.preventDefault()
      event.stopPropagation()
    }
  }
  else if (event.code === 'Tab') {
    if (overlay) {
      getFocusableElements(overlay).forEach(el => ((el as HTMLElement).tabIndex = -1))
    }

    if (overlayVisible.value) {
      overlayVisible.value = false
    }
  }
  else if (event.code === 'Enter') {
    if (props.manualInput && (event.target as HTMLInputElement).value !== null && (event.target as HTMLInputElement).value?.trim() !== '') {
      try {
        const value = parseValue((event.target as HTMLInputElement).value)

        if (isValidSelection(value)) {
          overlayVisible.value = false
        }
      }
      catch (err) {
        /* NoOp */
      }
    }

    emit('keydown', event)
  }
}
function overlayRef(el: Element | ComponentPublicInstance | null) {
  overlay = el as HTMLElement | null
}
function inputRef(el: Element | ComponentPublicInstance | null) {
  // :ref on <InputText> — a component instance at runtime; $el is its
  // root <input> (the original's `this.$refs.input.$el`).
  input = el ? (el as ComponentPublicInstance).$el : undefined
}
function previousButtonRef(el: Element | ComponentPublicInstance | null) {
  previousButton = el ? (el as ComponentPublicInstance).$el : undefined
}
function nextButtonRef(el: Element | ComponentPublicInstance | null) {
  nextButton = el ? (el as ComponentPublicInstance).$el : undefined
}
function getMonthName(index: number) {
  return base.hostInstance.$diatonicvue.config.locale.monthNames[index]
}
function getYear(month: { month: number, year: number }) {
  return currentView.value === 'month'
    ? currentYear.value
    : month.year
}
function onClearClick() {
  updateModel(null)
  overlayVisible.value = false
}
function onOverlayClick(event: Event) {
  event.stopPropagation()

  if (!props.inline) {
    OverlayEventBus.emit('overlay-click', {
      originalEvent: event,
      target: container.value,
    })
  }
}
function onOverlayKeyDown(event: KeyboardEvent) {
  switch (event.code) {
    case 'Escape':
      if (!props.inline) {
        input!.focus()
        overlayVisible.value = false
        event.stopPropagation()
      }

      break

    default:
      break
  }
}
function onOverlayMouseUp(event: MouseEvent) {
  onOverlayClick(event)
}
function createResponsiveStyle() {
  if (props.numberOfMonths > 1 && props.responsiveOptions && !isUnstyled.value) {
    if (!responsiveStyleElement) {
      responsiveStyleElement = document.createElement('style')
      responsiveStyleElement.type = 'text/css'
      setAttribute(responsiveStyleElement, 'nonce', base.hostInstance.$diatonicvue?.config?.csp?.nonce)
      document.body.appendChild(responsiveStyleElement)
    }

    let innerHTML = ''

    if (props.responsiveOptions) {
      const comparer = localeComparator()
      const responsiveOptions = [...(props.responsiveOptions as { breakpoint: string, numMonths: number }[])].filter(o => !!(o.breakpoint && o.numMonths)).sort((o1, o2) => -1 * comparer(o1.breakpoint, o2.breakpoint))

      for (let i = 0; i < responsiveOptions.length; i++) {
        const { breakpoint, numMonths } = responsiveOptions[i]
        let styles = `
                            .p-datepicker-panel[${base.$attrSelector}] .p-datepicker-calendar:nth-child(${numMonths}) .p-datepicker-next-button {
                                display: inline-flex;
                            }
                        `

        for (let j = numMonths; j < props.numberOfMonths; j++) {
          styles += `
                                .p-datepicker-panel[${base.$attrSelector}] .p-datepicker-calendar:nth-child(${j + 1}) {
                                    display: none;
                                }
                            `
        }

        innerHTML += `
                            @media screen and (max-width: ${breakpoint}) {
                                ${styles}
                            }
                        `
      }
    }

    responsiveStyleElement.innerHTML = innerHTML
  }
}
function destroyResponsiveStyleElement() {
  if (responsiveStyleElement) {
    responsiveStyleElement.remove()
    responsiveStyleElement = null
  }
}
function dayDataP(date: DateMeta) {
  return cn({
    'today': date.today,
    'other-month': date.otherMonth,
    'selected': isSelected(date),
    'disabled': !date.selectable,
  })
}

// Style-callback surface — filled once every member exists (hoisted function
// declarations above; the facade reads `options.exposed` lazily, unwrapping
// refs).
Object.assign(styleExposed, {
  $invalid: base.$invalid,
  $filled: base.$filled,
  $fluid: base.$fluid,
  isRangeSelection,
  isSelected,
  parseValue,
  isDateEquals,
  isMonthSelected,
  isYearSelected,
})
</script>

<template>
  <span :id="$id" ref="container" :class="base.cx('root')" :style="base.sx('root')" :data-p="containerDataP" v-bind="base.ptmi('root')">
    <InputText
      v-if="!inline"
      :id="inputId"
      :ref="inputRef"
      role="combobox"
      :class="[inputClass, base.cx('pcInputText')]"
      :style="inputStyle"
      :default-value="inputFieldValue"
      :placeholder="placeholder"
      :name="name"
      :size="size"
      :invalid="invalid"
      :variant="variant"
      :fluid="fluid"
      :required="required"
      :unstyled="unstyled"
      autocomplete="off"
      aria-autocomplete="none"
      aria-haspopup="dialog"
      :aria-expanded="overlayVisible"
      :aria-controls="overlayVisible ? panelId : undefined"
      :aria-labelledby="ariaLabelledby"
      :aria-label="ariaLabel"
      inputmode="none"
      :disabled="disabled"
      :readonly="!manualInput || readonly"
      :tabindex="0"
      :data-p-has-dropdown="showIcon && iconDisplay === 'button' && !inline"
      :data-p-has-e-icon="showIcon && iconDisplay === 'input' && !inline"
      :pt="base.ptm('pcInputText')"
      @input="onInput"
      @click="onInputClick"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeyDown"
    />
    <slot v-if="showClear && !inline" name="clearicon" :class="base.cx('clearIcon')" :clearCallback="onClearClick">
      <TimesIcon ref="clearIcon" :class="[base.cx('clearIcon')]" v-bind="base.ptm('clearIcon')" @click="onClearClick" />
    </slot>
    <slot v-if="showIcon && iconDisplay === 'button' && !inline" name="dropdownbutton" :toggleCallback="onButtonClick">
      <button
        :class="base.cx('dropdown')"
        :disabled="disabled"
        type="button"
        :aria-label="$diatonicvue.config.locale.chooseDate"
        aria-haspopup="dialog"
        :aria-expanded="overlayVisible"
        :aria-controls="panelId"
        v-bind="base.ptm('dropdown')"
        @click="onButtonClick"
      >
        <slot name="dropdownicon" :class="icon">
          <component :is="icon ? 'span' : CalendarIcon" :class="icon" v-bind="base.ptm('dropdownIcon')" />
        </slot>
      </button>
    </slot>
    <template v-else-if="showIcon && iconDisplay === 'input' && !inline">
      <span v-if="$slots.inputicon || showIcon" :class="base.cx('inputIconContainer')" :data-p="inputIconDataP" v-bind="base.ptm('inputIconContainer')">
        <slot name="inputicon" :class="base.cx('inputIcon')" :clickCallback="onButtonClick">
          <component :is="icon ? 'i' : CalendarIcon" :class="[icon, base.cx('inputIcon')]" v-bind="base.ptm('inputicon')" @click="onButtonClick" />
        </slot>
      </span>
    </template>
    <Portal :append-to="appendTo" :disabled="inline">
      <transition name="p-anchored-overlay" v-bind="base.ptm('transition')" @enter="onOverlayEnter($event)" @after-enter="onOverlayEnterComplete" @after-leave="onOverlayAfterLeave" @leave="onOverlayLeave">
        <div
          v-if="inline || overlayVisible"
          :id="panelId"
          :ref="overlayRef"
          :class="[base.cx('panel'), panelClass]"
          :style="panelStyle"
          :role="inline ? null : 'dialog'"
          :aria-modal="inline ? null : 'true'"
          :aria-label="$diatonicvue.config.locale.chooseDate"
          :data-p="panelDataP"
          v-bind="base.ptm('panel')"
          @click="onOverlayClick"
          @keydown="onOverlayKeyDown"
          @mouseup="onOverlayMouseUp"
        >
          <template v-if="!timeOnly">
            <div :class="base.cx('calendarContainer')" v-bind="base.ptm('calendarContainer')">
              <div v-for="(month, groupIndex) of months" :key="month.month + month.year" :class="base.cx('calendar')" v-bind="base.ptm('calendar')">
                <div :class="base.cx('header')" v-bind="base.ptm('header')">
                  <slot name="header" />
                  <slot name="prevbutton" :actionCallback="(event: MouseEvent) => onPrevButtonClick(event)" :keydownCallback="(event: KeyboardEvent) => onContainerButtonKeydown(event)">
                    <Button
                      v-show="groupIndex === 0"
                      :ref="previousButtonRef"
                      :class="base.cx('pcPrevButton')"
                      :disabled="disabled"
                      :aria-label="currentView === 'year' ? $diatonicvue.config.locale.prevDecade : currentView === 'month' ? $diatonicvue.config.locale.prevYear : $diatonicvue.config.locale.prevMonth"
                      :unstyled="unstyled"
                      v-bind="navigatorButtonProps"
                      :pt="base.ptm('pcPrevButton')"
                      data-pc-group-section="navigator"
                      @click="onPrevButtonClick"
                      @keydown="onContainerButtonKeydown"
                    >
                      <template #icon="slotProps">
                        <slot name="previcon">
                          <component :is="prevIcon ? 'span' : ChevronLeftIcon" :class="[prevIcon, slotProps.class]" v-bind="base.ptm('pcPrevButton').icon" />
                        </slot>
                      </template>
                    </Button>
                  </slot>
                  <div :class="base.cx('title')" v-bind="base.ptm('title')">
                    <template v-if="$diatonicvue.config.locale.showMonthAfterYear">
                      <button
                        v-if="currentView !== 'year'"
                        type="button"
                        :class="base.cx('selectYear')"
                        :disabled="switchViewButtonDisabled"
                        :aria-label="$diatonicvue.config.locale.chooseYear"
                        v-bind="base.ptm('selectYear')"
                        data-pc-group-section="view"
                        @click="switchToYearView"
                        @keydown="onContainerButtonKeydown"
                      >
                        {{ getYear(month) }}
                      </button>
                      <button
                        v-if="currentView === 'date'"
                        type="button"
                        :class="base.cx('selectMonth')"
                        :disabled="switchViewButtonDisabled"
                        :aria-label="$diatonicvue.config.locale.chooseMonth"
                        v-bind="base.ptm('selectMonth')"
                        data-pc-group-section="view"
                        @click="switchToMonthView"
                        @keydown="onContainerButtonKeydown"
                      >
                        {{ getMonthName(month.month) }}
                      </button>
                    </template>
                    <template v-else>
                      <button
                        v-if="currentView === 'date'"
                        type="button"
                        :class="base.cx('selectMonth')"
                        :disabled="switchViewButtonDisabled"
                        :aria-label="$diatonicvue.config.locale.chooseMonth"
                        v-bind="base.ptm('selectMonth')"
                        data-pc-group-section="view"
                        @click="switchToMonthView"
                        @keydown="onContainerButtonKeydown"
                      >
                        {{ getMonthName(month.month) }}
                      </button>
                      <button
                        v-if="currentView !== 'year'"
                        type="button"
                        :class="base.cx('selectYear')"
                        :disabled="switchViewButtonDisabled"
                        :aria-label="$diatonicvue.config.locale.chooseYear"
                        v-bind="base.ptm('selectYear')"
                        data-pc-group-section="view"
                        @click="switchToYearView"
                        @keydown="onContainerButtonKeydown"
                      >
                        {{ getYear(month) }}
                      </button>
                    </template>
                    <span v-if="currentView === 'year'" :class="base.cx('decade')" v-bind="base.ptm('decade')">
                      <slot name="decade" :years="yearPickerValues"> {{ yearPickerValues[0].value }} - {{ yearPickerValues[yearPickerValues.length - 1].value }} </slot>
                    </span>
                  </div>
                  <slot name="nextbutton" :actionCallback="(event: MouseEvent) => onNextButtonClick(event)" :keydownCallback="(event: KeyboardEvent) => onContainerButtonKeydown(event)">
                    <Button
                      v-show="numberOfMonths === 1 ? true : groupIndex === numberOfMonths - 1"
                      :ref="nextButtonRef"
                      :class="base.cx('pcNextButton')"
                      :disabled="disabled"
                      :aria-label="currentView === 'year' ? $diatonicvue.config.locale.nextDecade : currentView === 'month' ? $diatonicvue.config.locale.nextYear : $diatonicvue.config.locale.nextMonth"
                      :unstyled="unstyled"
                      v-bind="navigatorButtonProps"
                      :pt="base.ptm('pcNextButton')"
                      data-pc-group-section="navigator"
                      @click="onNextButtonClick"
                      @keydown="onContainerButtonKeydown"
                    >
                      <template #icon="slotProps">
                        <slot name="nexticon">
                          <component :is="nextIcon ? 'span' : ChevronRightIcon" :class="[nextIcon, slotProps.class]" v-bind="base.ptm('pcNextButton').icon" />
                        </slot>
                      </template>
                    </Button>
                  </slot>
                </div>
                <table v-if="currentView === 'date'" :class="base.cx('dayView')" role="grid" v-bind="base.ptm('dayView')">
                  <thead v-bind="base.ptm('tableHeader')">
                    <tr v-bind="base.ptm('tableHeaderRow')">
                      <th v-if="showWeek" scope="col" :class="base.cx('weekHeader')" v-bind="base.ptm('weekHeader', { context: { disabled: showWeek } })" :data-p-disabled="showWeek" data-pc-group-section="tableheadercell">
                        <slot name="weekheaderlabel">
                          <span v-bind="base.ptm('weekHeaderLabel', { context: { disabled: showWeek } })" data-pc-group-section="tableheadercelllabel">
                            {{ weekHeaderLabel }}
                          </span>
                        </slot>
                      </th>
                      <th v-for="weekDay of weekDays" :key="weekDay" scope="col" :abbr="weekDay" v-bind="base.ptm('tableHeaderCell')" data-pc-group-section="tableheadercell" :class="base.cx('weekDayCell')">
                        <span :class="base.cx('weekDay')" v-bind="base.ptm('weekDay')" data-pc-group-section="tableheadercelllabel">{{ weekDay }}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody v-bind="base.ptm('tableBody')">
                    <tr v-for="(week, i) of month.dates" :key="`${week[0].day}${week[0].month}`" v-bind="base.ptm('tableBodyRow')">
                      <td v-if="showWeek" :class="base.cx('weekNumber')" v-bind="base.ptm('weekNumber')" data-pc-group-section="tablebodycell">
                        <span :class="base.cx('weekLabelContainer')" v-bind="base.ptm('weekLabelContainer', { context: { disabled: showWeek } })" :data-p-disabled="showWeek" data-pc-group-section="tablebodycelllabel">
                          <slot name="weeklabel" :weekNumber="month.weekNumbers[i]">
                            <span v-if="month.weekNumbers[i] < 10" style="visibility: hidden" v-bind="base.ptm('weekLabel')">0</span>
                            {{ month.weekNumbers[i] }}
                          </slot>
                        </span>
                      </td>
                      <td
                        v-for="date of week"
                        :key="`${date.day}${date.month}`"
                        :aria-label="date.day"
                        :class="base.cx('dayCell', { date })"
                        v-bind="
                          base.ptm('dayCell', {
                            context: {
                              date,
                              today: date.today,
                              otherMonth: date.otherMonth,
                              selected: isSelected(date),
                              disabled: !date.selectable,
                            },
                          })
                        "
                        :data-p-today="date.today"
                        :data-p-other-month="date.otherMonth"
                        data-pc-group-section="tablebodycell"
                      >
                        <span
                          v-if="showOtherMonths || !date.otherMonth"
                          v-ripple
                          :class="base.cx('day', { date })"
                          draggable="false"
                          :aria-selected="isSelected(date)"
                          :aria-disabled="!date.selectable"
                          v-bind="
                            base.ptm('day', {
                              context: {
                                date,
                                today: date.today,
                                otherMonth: date.otherMonth,
                                selected: isSelected(date),
                                disabled: !date.selectable,
                              },
                            })
                          "
                          :data-p="dayDataP(date)"
                          data-pc-group-section="tablebodycelllabel"
                          @click="onDateSelect($event, date)"
                          @keydown="onDateCellKeydown($event, date, groupIndex)"
                        >
                          <slot name="date" :date="date">{{ date.day }}</slot>
                        </span>
                        <div v-if="isSelected(date)" class="p-hidden-accessible" aria-live="polite" v-bind="base.ptm('hiddenSelectedDay')" :data-p-hidden-accessible="true">
                          {{ date.day }}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div v-if="currentView === 'month'" :class="base.cx('monthView')" v-bind="base.ptm('monthView')">
              <span
                v-for="(m, i) of monthPickerValues"
                :key="m"
                v-ripple
                :class="base.cx('month', { month: m, index: i })"
                v-bind="
                  base.ptm('month', {
                    context: {
                      month: m,
                      monthIndex: i,
                      selected: isMonthSelected(i),
                      disabled: !m.selectable,
                    },
                  })
                "
                :data-p-disabled="!m.selectable"
                :data-p-selected="isMonthSelected(i)"
                @click="onMonthSelect($event, { month: m, index: i })"
                @keydown="onMonthCellKeydown($event, { month: m, index: i })"
              >
                {{ m.value }}
                <div v-if="isMonthSelected(i)" class="p-hidden-accessible" aria-live="polite" v-bind="base.ptm('hiddenMonth')" :data-p-hidden-accessible="true">
                  {{ m.value }}
                </div>
              </span>
            </div>
            <div v-if="currentView === 'year'" :class="base.cx('yearView')" v-bind="base.ptm('yearView')">
              <span
                v-for="y of yearPickerValues"
                :key="y.value"
                v-ripple
                :class="base.cx('year', { year: y })"
                v-bind="
                  base.ptm('year', {
                    context: {
                      year: y,
                      selected: isYearSelected(y.value),
                      disabled: !y.selectable,
                    },
                  })
                "
                :data-p-disabled="!y.selectable"
                :data-p-selected="isYearSelected(y.value)"
                @click="onYearSelect($event, y)"
                @keydown="onYearCellKeydown($event, y)"
              >
                {{ y.value }}
                <div v-if="isYearSelected(y.value)" class="p-hidden-accessible" aria-live="polite" v-bind="base.ptm('hiddenYear')" :data-p-hidden-accessible="true">
                  {{ y.value }}
                </div>
              </span>
            </div>
          </template>
          <div v-if="(showTime || timeOnly) && currentView === 'date'" :class="base.cx('timePicker')" :data-p="timePickerDataP" v-bind="base.ptm('timePicker')">
            <div :class="base.cx('hourPicker')" v-bind="base.ptm('hourPicker')" data-pc-group-section="timepickerContainer">
              <slot name="hourincrementbutton" :callbacks="hourIncrementCallbacks">
                <Button
                  :class="base.cx('pcIncrementButton')"
                  :aria-label="$diatonicvue.config.locale.nextHour"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcIncrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @mousedown="onTimePickerElementMouseDown($event, 0, 1)"
                  @mouseup="onTimePickerElementMouseUp($event)"
                  @keydown="onContainerButtonKeydown"
                  @mouseleave="onTimePickerElementMouseLeave()"
                  @keydown.enter="onTimePickerElementMouseDown($event, 0, 1)"
                  @keydown.space="onTimePickerElementMouseDown($event, 0, 1)"
                  @keyup.enter="onTimePickerElementMouseUp($event)"
                  @keyup.space="onTimePickerElementMouseUp($event)"
                >
                  <template #icon="slotProps">
                    <slot name="incrementicon">
                      <component :is="incrementIcon ? 'span' : ChevronUpIcon" :class="[incrementIcon, slotProps.class]" v-bind="base.ptm('pcIncrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
              <span v-bind="base.ptm('hour')" data-pc-group-section="timepickerlabel">{{ formattedCurrentHour }}</span>
              <slot name="hourdecrementbutton" :callbacks="hourDecrementCallbacks">
                <Button
                  :class="base.cx('pcDecrementButton')"
                  :aria-label="$diatonicvue.config.locale.prevHour"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcDecrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @mousedown="onTimePickerElementMouseDown($event, 0, -1)"
                  @mouseup="onTimePickerElementMouseUp($event)"
                  @keydown="onContainerButtonKeydown"
                  @mouseleave="onTimePickerElementMouseLeave()"
                  @keydown.enter="onTimePickerElementMouseDown($event, 0, -1)"
                  @keydown.space="onTimePickerElementMouseDown($event, 0, -1)"
                  @keyup.enter="onTimePickerElementMouseUp($event)"
                  @keyup.space="onTimePickerElementMouseUp($event)"
                >
                  <template #icon="slotProps">
                    <slot name="decrementicon">
                      <component :is="decrementIcon ? 'span' : ChevronDownIcon" :class="[decrementIcon, slotProps.class]" v-bind="base.ptm('pcDecrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
            </div>
            <div v-bind="base.ptm('separatorContainer')" data-pc-group-section="timepickerContainer">
              <span v-bind="base.ptm('separator')" data-pc-group-section="timepickerlabel">{{ timeSeparator }}</span>
            </div>
            <div :class="base.cx('minutePicker')" v-bind="base.ptm('minutePicker')" data-pc-group-section="timepickerContainer">
              <slot name="minuteincrementbutton" :callbacks="minuteIncrementCallbacks">
                <Button
                  :class="base.cx('pcIncrementButton')"
                  :aria-label="$diatonicvue.config.locale.nextMinute"
                  :disabled="disabled"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcIncrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @mousedown="onTimePickerElementMouseDown($event, 1, 1)"
                  @mouseup="onTimePickerElementMouseUp($event)"
                  @keydown="onContainerButtonKeydown"
                  @mouseleave="onTimePickerElementMouseLeave()"
                  @keydown.enter="onTimePickerElementMouseDown($event, 1, 1)"
                  @keydown.space="onTimePickerElementMouseDown($event, 1, 1)"
                  @keyup.enter="onTimePickerElementMouseUp($event)"
                  @keyup.space="onTimePickerElementMouseUp($event)"
                >
                  <template #icon="slotProps">
                    <slot name="incrementicon">
                      <component :is="incrementIcon ? 'span' : ChevronUpIcon" :class="[incrementIcon, slotProps.class]" v-bind="base.ptm('pcIncrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
              <span v-bind="base.ptm('minute')" data-pc-group-section="timepickerlabel">{{ formattedCurrentMinute }}</span>
              <slot name="minutedecrementbutton" :callbacks="minuteDecrementCallbacks">
                <Button
                  :class="base.cx('pcDecrementButton')"
                  :aria-label="$diatonicvue.config.locale.prevMinute"
                  :disabled="disabled"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcDecrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @mousedown="onTimePickerElementMouseDown($event, 1, -1)"
                  @mouseup="onTimePickerElementMouseUp($event)"
                  @keydown="onContainerButtonKeydown"
                  @mouseleave="onTimePickerElementMouseLeave()"
                  @keydown.enter="onTimePickerElementMouseDown($event, 1, -1)"
                  @keydown.space="onTimePickerElementMouseDown($event, 1, -1)"
                  @keyup.enter="onTimePickerElementMouseUp($event)"
                  @keyup.space="onTimePickerElementMouseUp($event)"
                >
                  <template #icon="slotProps">
                    <slot name="decrementicon">
                      <component :is="decrementIcon ? 'span' : ChevronDownIcon" :class="[decrementIcon, slotProps.class]" v-bind="base.ptm('pcDecrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
            </div>
            <div v-if="showSeconds" :class="base.cx('separatorContainer')" v-bind="base.ptm('separatorContainer')" data-pc-group-section="timepickerContainer">
              <span v-bind="base.ptm('separator')" data-pc-group-section="timepickerlabel">{{ timeSeparator }}</span>
            </div>
            <div v-if="showSeconds" :class="base.cx('secondPicker')" v-bind="base.ptm('secondPicker')" data-pc-group-section="timepickerContainer">
              <slot name="secondincrementbutton" :callbacks="secondIncrementCallbacks">
                <Button
                  :class="base.cx('pcIncrementButton')"
                  :aria-label="$diatonicvue.config.locale.nextSecond"
                  :disabled="disabled"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcIncrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @mousedown="onTimePickerElementMouseDown($event, 2, 1)"
                  @mouseup="onTimePickerElementMouseUp($event)"
                  @keydown="onContainerButtonKeydown"
                  @mouseleave="onTimePickerElementMouseLeave()"
                  @keydown.enter="onTimePickerElementMouseDown($event, 2, 1)"
                  @keydown.space="onTimePickerElementMouseDown($event, 2, 1)"
                  @keyup.enter="onTimePickerElementMouseUp($event)"
                  @keyup.space="onTimePickerElementMouseUp($event)"
                >
                  <template #icon="slotProps">
                    <slot name="incrementicon">
                      <component :is="incrementIcon ? 'span' : ChevronUpIcon" :class="[incrementIcon, slotProps.class]" v-bind="base.ptm('pcIncrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
              <span v-bind="base.ptm('second')" data-pc-group-section="timepickerlabel">{{ formattedCurrentSecond }}</span>
              <slot name="seconddecrementbutton" :callbacks="secondDecrementCallbacks">
                <Button
                  :class="base.cx('pcDecrementButton')"
                  :aria-label="$diatonicvue.config.locale.prevSecond"
                  :disabled="disabled"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcDecrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @mousedown="onTimePickerElementMouseDown($event, 2, -1)"
                  @mouseup="onTimePickerElementMouseUp($event)"
                  @keydown="onContainerButtonKeydown"
                  @mouseleave="onTimePickerElementMouseLeave()"
                  @keydown.enter="onTimePickerElementMouseDown($event, 2, -1)"
                  @keydown.space="onTimePickerElementMouseDown($event, 2, -1)"
                  @keyup.enter="onTimePickerElementMouseUp($event)"
                  @keyup.space="onTimePickerElementMouseUp($event)"
                >
                  <template #icon="slotProps">
                    <slot name="decrementicon">
                      <component :is="decrementIcon ? 'span' : ChevronDownIcon" :class="[decrementIcon, slotProps.class]" v-bind="base.ptm('pcDecrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
            </div>
            <div v-if="hourFormat == '12'" :class="base.cx('separatorContainer')" v-bind="base.ptm('separatorContainer')" data-pc-group-section="timepickerContainer">
              <span v-bind="base.ptm('separator')" data-pc-group-section="timepickerlabel">{{ timeSeparator }}</span>
            </div>
            <div v-if="hourFormat == '12'" :class="base.cx('ampmPicker')" v-bind="base.ptm('ampmPicker')">
              <slot name="ampmincrementbutton" :toggleCallback="(event: Event) => toggleAMPM(event)" :keydownCallback="(event: KeyboardEvent) => onContainerButtonKeydown(event)">
                <Button
                  :class="base.cx('pcIncrementButton')"
                  :aria-label="$diatonicvue.config.locale.am"
                  :disabled="disabled"
                  :unstyled="unstyled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcIncrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @click="toggleAMPM($event)"
                  @keydown="onContainerButtonKeydown"
                >
                  <template #icon="slotProps">
                    <slot name="incrementicon" :class="base.cx('incrementIcon')">
                      <component :is="incrementIcon ? 'span' : ChevronUpIcon" :class="[base.cx('incrementIcon'), slotProps.class]" v-bind="base.ptm('pcIncrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
              <span v-bind="base.ptm('ampm')" data-pc-group-section="timepickerlabel">{{ pm ? $diatonicvue.config.locale.pm : $diatonicvue.config.locale.am }}</span>
              <slot name="ampmdecrementbutton" :toggleCallback="(event: Event) => toggleAMPM(event)" :keydownCallback="(event: KeyboardEvent) => onContainerButtonKeydown(event)">
                <Button
                  :class="base.cx('pcDecrementButton')"
                  :aria-label="$diatonicvue.config.locale.pm"
                  :disabled="disabled"
                  v-bind="timepickerButtonProps"
                  :pt="base.ptm('pcDecrementButton')"
                  data-pc-group-section="timepickerbutton"
                  @click="toggleAMPM($event)"
                  @keydown="onContainerButtonKeydown"
                >
                  <template #icon="slotProps">
                    <slot name="decrementicon" :class="base.cx('decrementIcon')">
                      <component :is="decrementIcon ? 'span' : ChevronDownIcon" :class="[base.cx('decrementIcon'), slotProps.class]" v-bind="base.ptm('pcDecrementButton').icon" data-pc-group-section="timepickerlabel" />
                    </slot>
                  </template>
                </Button>
              </slot>
            </div>
          </div>
          <div v-if="showButtonBar" :class="base.cx('buttonbar')" v-bind="base.ptm('buttonbar')">
            <slot name="buttonbar" :todayCallback="(event: Event) => onTodayButtonClick(event)" :clearCallback="(event: Event) => onClearButtonClick(event)">
              <slot name="todaybutton" :actionCallback="(event: Event) => onTodayButtonClick(event)" :keydownCallback="(event: KeyboardEvent) => onContainerButtonKeydown(event)">
                <Button
                  :label="todayLabel"
                  :class="base.cx('pcTodayButton')"
                  :unstyled="unstyled"
                  v-bind="todayButtonProps"
                  :pt="base.ptm('pcTodayButton')"
                  data-pc-group-section="button"
                  @click="onTodayButtonClick($event)"
                  @keydown="onContainerButtonKeydown"
                />
              </slot>
              <slot name="clearbutton" :actionCallback="(event: Event) => onClearButtonClick(event)" :keydownCallback="(event: KeyboardEvent) => onContainerButtonKeydown(event)">
                <Button
                  :label="clearLabel"
                  :class="base.cx('pcClearButton')"
                  :unstyled="unstyled"
                  v-bind="clearButtonProps"
                  :pt="base.ptm('pcClearButton')"
                  data-pc-group-section="button"
                  @click="onClearButtonClick($event)"
                  @keydown="onContainerButtonKeydown"
                />
              </slot>
            </slot>
          </div>
          <slot name="footer" />
        </div>
      </transition>
    </Portal>
  </span>
</template>
