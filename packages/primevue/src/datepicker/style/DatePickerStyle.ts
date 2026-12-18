/**
 *
 * DatePicker is a form component to work with dates.
 *
 * [Live Demo](https://www.primevue.org/datepicker/)
 *
 * @module datepickerstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/datepicker'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DatePickerClasses {
  /**
   * Class name of the root element
   */
  root = 'p-datepicker',
  /**
   * Class name of the input element
   */
  pcInput = 'p-datepicker-input',
  /**
   * Class name of the dropdown element
   */
  dropdown = 'p-datepicker-dropdown',
  /**
   * Class name of the input icon container element
   */
  inputIconContainer = 'p-datepicker-input-icon-container',
  /**
   * Class name of the input icon element
   */
  inputIcon = 'p-datepicker-input-icon',
  /**
   * Class name of the clear icon element
   */
  clearIcon = 'p-datepicker-clear-icon',
  /**
   * Class name of the panel element
   */
  panel = 'p-datepicker-panel',
  /**
   * Class name of the calendar container element
   */
  calendarContainer = 'p-datepicker-calendar-container',
  /**
   * Class name of the calendar element
   */
  calendar = 'p-datepicker-calendar',
  /**
   * Class name of the header element
   */
  header = 'p-datepicker-header',
  /**
   * Class name of the previous button element
   */
  pcPrevButton = 'p-datepicker-prev-button',
  /**
   * Class name of the title element
   */
  title = 'p-datepicker-title',
  /**
   * Class name of the select month element
   */
  selectMonth = 'p-datepicker-select-month',
  /**
   * Class name of the select year element
   */
  selectYear = 'p-datepicker-select-year',
  /**
   * Class name of the decade element
   */
  decade = 'p-datepicker-decade',
  /**
   * Class name of the next button element
   */
  pcNextButton = 'p-datepicker-next-button',
  /**
   * Class name of the day view element
   */
  dayView = 'p-datepicker-day-view',
  /**
   * Class name of the week header element
   */
  weekHeader = 'p-datepicker-weekheader',
  /**
   * Class name of the week number element
   */
  weekNumber = 'p-datepicker-weeknumber',
  /**
   * Class name of the week label container element
   */
  weekLabelContainer = 'p-datepicker-weeklabel-container',
  /**
   * Class name of the week day cell element
   */
  weekDayCell = 'p-datepicker-weekday-cell',
  /**
   * Class name of the week day element
   */
  weekDay = 'p-datepicker-weekday',
  /**
   * Class name of the day cell element
   */
  dayCell = 'p-datepicker-day-cell',
  /**
   * Class name of the day element
   */
  day = 'p-datepicker-day',
  /**
   * Class name of the month view element
   */
  monthView = 'p-datepicker-month-view',
  /**
   * Class name of the month element
   */
  month = 'p-datepicker-month',
  /**
   * Class name of the year view element
   */
  yearView = 'p-datepicker-year-view',
  /**
   * Class name of the year element
   */
  year = 'p-datepicker-year',
  /**
   * Class name of the time picker element
   */
  timePicker = 'p-datepicker-time-picker',
  /**
   * Class name of the hour picker element
   */
  hourPicker = 'p-datepicker-hour-picker',
  /**
   * Class name of the increment button element
   */
  pcIncrementButton = 'p-datepicker-increment-button',
  /**
   * Class name of the decrement button element
   */
  pcDecrementButton = 'p-datepicker-decrement-button',
  /**
   * Class name of the separator element
   */
  separator = 'p-datepicker-separator',
  /**
   * Class name of the minute picker element
   */
  minutePicker = 'p-datepicker-minute-picker',
  /**
   * Class name of the second picker element
   */
  secondPicker = 'p-datepicker-second-picker',
  /**
   * Class name of the ampm picker element
   */
  ampmPicker = 'p-datepicker-ampm-picker',
  /**
   * Class name of the buttonbar element
   */
  buttonbar = 'p-datepicker-buttonbar',
  /**
   * Class name of the today button element
   */
  pcTodayButton = 'p-datepicker-today-button',
  /**
   * Class name of the clear button element
   */
  pcClearButton = 'p-datepicker-clear-button',
}

export interface DatePickerStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from DatePickerStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

interface ClassParams {
  props: Record<string, unknown>
  instance: {
    $invalid: unknown
    $filled: unknown
    $fluid: unknown
    isRangeSelection: (...args: unknown[]) => unknown
    isSelected: (...args: unknown[]) => unknown
    parseValue: (...args: unknown[]) => unknown[]
    isDateEquals: (...args: unknown[]) => unknown
    isMonthSelected: (...args: unknown[]) => unknown
    isYearSelected: (...args: unknown[]) => unknown
  }
  state: {
    focused: unknown
    overlayVisible: unknown
    rawValue: unknown[]
  }
  date: {
    otherMonth: unknown
    today: unknown
    selectable: unknown
  }
  month: {
    selectable: unknown
  }
  year: {
    value: unknown
    selectable: unknown
  }
  index: unknown
}

const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  root: ({ props }) => ({
    position: props.appendTo === 'self' || props.showClear
      ? 'relative'
      : undefined,
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, state }) => [
    'p-datepicker p-component p-inputwrapper',
    {
      'p-invalid': instance.$invalid,
      'p-inputwrapper-filled': instance.$filled,
      'p-inputwrapper-focus': state.focused || state.overlayVisible,
      'p-focus': state.focused || state.overlayVisible,
      'p-datepicker-fluid': instance.$fluid,
    },
  ],
  pcInputText: 'p-datepicker-input',
  clearIcon: 'p-datepicker-clear-icon',
  dropdown: 'p-datepicker-dropdown',
  inputIconContainer: 'p-datepicker-input-icon-container',
  inputIcon: 'p-datepicker-input-icon',
  panel: ({ props }) => [
    'p-datepicker-panel p-component',
    {
      'p-datepicker-panel-inline': props.inline,
      'p-disabled': props.disabled,
      'p-datepicker-timeonly': props.timeOnly,
    },
  ],
  calendarContainer: 'p-datepicker-calendar-container',
  calendar: 'p-datepicker-calendar',
  header: 'p-datepicker-header',
  pcPrevButton: 'p-datepicker-prev-button',
  title: 'p-datepicker-title',
  selectMonth: 'p-datepicker-select-month',
  selectYear: 'p-datepicker-select-year',
  decade: 'p-datepicker-decade',
  pcNextButton: 'p-datepicker-next-button',
  dayView: 'p-datepicker-day-view',
  weekHeader: 'p-datepicker-weekheader p-disabled',
  weekNumber: 'p-datepicker-weeknumber',
  weekLabelContainer: 'p-datepicker-weeklabel-container p-disabled',
  weekDayCell: 'p-datepicker-weekday-cell',
  weekDay: 'p-datepicker-weekday',
  dayCell: ({ date }) => [
    'p-datepicker-day-cell',
    {
      'p-datepicker-other-month': date.otherMonth,
      'p-datepicker-today': date.today,
    },
  ],
  day: ({ instance, props, state, date }) => {
    let selectedDayClass = ''

    if (instance.isRangeSelection() && instance.isSelected(date) && date.selectable) {
      const start = typeof state.rawValue[0] === 'string'
        ? instance.parseValue(state.rawValue[0])[0]
        : state.rawValue[0]
      const end = typeof state.rawValue[1] === 'string'
        ? instance.parseValue(state.rawValue[1])[0]
        : state.rawValue[1]

      selectedDayClass = instance.isDateEquals(start, date) || instance.isDateEquals(end, date)
        ? 'p-datepicker-day-selected'
        : 'p-datepicker-day-selected-range'
    }

    return [
      'p-datepicker-day',
      {
        'p-datepicker-day-selected': !instance.isRangeSelection() && instance.isSelected(date) && date.selectable,
        'p-disabled': props.disabled || !date.selectable,
      },
      selectedDayClass,
    ]
  },
  monthView: 'p-datepicker-month-view',
  month: ({ instance, props, month, index }) => [
    'p-datepicker-month',
    {
      'p-datepicker-month-selected': instance.isMonthSelected(index),
      'p-disabled': props.disabled || !month.selectable,
    },
  ],
  yearView: 'p-datepicker-year-view',
  year: ({ instance, props, year }) => [
    'p-datepicker-year',
    {
      'p-datepicker-year-selected': instance.isYearSelected(year.value),
      'p-disabled': props.disabled || !year.selectable,
    },
  ],
  timePicker: 'p-datepicker-time-picker',
  hourPicker: 'p-datepicker-hour-picker',
  pcIncrementButton: 'p-datepicker-increment-button',
  pcDecrementButton: 'p-datepicker-decrement-button',
  separator: 'p-datepicker-separator',
  minutePicker: 'p-datepicker-minute-picker',
  secondPicker: 'p-datepicker-second-picker',
  ampmPicker: 'p-datepicker-ampm-picker',
  buttonbar: 'p-datepicker-buttonbar',
  pcTodayButton: 'p-datepicker-today-button',
  pcClearButton: 'p-datepicker-clear-button',
}

const datePickerStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'datepicker',
  style,
  classes,
  inlineStyles,
})

export default datePickerStyle
