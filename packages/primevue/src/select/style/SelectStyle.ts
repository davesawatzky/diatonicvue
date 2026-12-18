/**
 *
 * Select also known as Select, is used to choose an item from a collection of options.
 *
 * [Live Demo](https://www.primevue.org/select/)
 *
 * @module selectstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/select'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SelectClasses {
  /**
   * Class name of the root element
   */
  root = 'p-select',
  /**
   * Class name of the label element
   */
  label = 'p-select-label',
  /**
   * Class name of the clear icon element
   */
  clearIcon = 'p-select-clear-icon',
  /**
   * Class name of the dropdown element
   */
  dropdown = 'p-select-dropdown',
  /**
   * Class name of the loadingicon element
   */
  loadingicon = 'p-select-loading-icon',
  /**
   * Class name of the dropdown icon element
   */
  dropdownIcon = 'p-select-dropdown-icon',
  /**
   * Class name of the overlay element
   */
  overlay = 'p-select-overlay',
  /**
   * Class name of the header element
   */
  header = 'p-select-header',
  /**
   * Class name of the filter element
   */
  pcFilter = 'p-select-filter',
  /**
   * Class name of the list container element
   */
  listContainer = 'p-select-list-container',
  /**
   * Class name of the list element
   */
  list = 'p-select-list',
  /**
   * Class name of the option group element
   */
  optionGroup = 'p-select-option-group',
  /**
   * Class name of the option group label element
   */
  optionGroupLabel = 'p-select-option-group-label',
  /**
   * Class name of the option element
   */
  option = 'p-select-option',
  /**
   * Class name of the option label element
   */
  optionLabel = 'p-select-option-label',
  /**
   * Class name of the option check icon element
   */
  optionCheckIcon = 'p-select-option-check-icon',
  /**
   * Class name of the option blank icon element
   */
  optionBlankIcon = 'p-select-option-blank-icon',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-select-empty-message',
}

export interface SelectStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from SelectStyle.js.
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
    $variant: unknown
    $filled: unknown
    $fluid: unknown
    label?: string
    $slots: {
      value: unknown
    }
    isSelected: (...args: unknown[]) => unknown
    isOptionDisabled: (...args: unknown[]) => unknown
  }
  state: Record<string, unknown>
  option: unknown
  focusedOption: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props, state }) => [
    'p-select p-component p-inputwrapper',
    {
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
      'p-variant-filled': instance.$variant === 'filled',
      'p-focus': state.focused,
      'p-inputwrapper-filled': instance.$filled,
      'p-inputwrapper-focus': state.focused || state.overlayVisible,
      'p-select-open': state.overlayVisible,
      'p-select-fluid': instance.$fluid,
      'p-select-sm p-inputfield-sm': props.size === 'small',
      'p-select-lg p-inputfield-lg': props.size === 'large',
    },
  ],
  label: ({ instance, props }) => [
    'p-select-label',
    {
      'p-placeholder': !props.editable && instance.label === props.placeholder,
      'p-select-label-empty': !props.editable && !instance.$slots.value && (instance.label === 'p-emptylabel' || instance.label?.length === 0),
    },
  ],
  clearIcon: 'p-select-clear-icon',
  dropdown: 'p-select-dropdown',
  loadingicon: 'p-select-loading-icon',
  dropdownIcon: 'p-select-dropdown-icon',
  overlay: 'p-select-overlay p-component',
  header: 'p-select-header',
  pcFilter: 'p-select-filter',
  listContainer: 'p-select-list-container',
  list: 'p-select-list',
  optionGroup: 'p-select-option-group',
  optionGroupLabel: 'p-select-option-group-label',
  option: ({ instance, props, state, option, focusedOption }) => [
    'p-select-option',
    {
      'p-select-option-selected': instance.isSelected(option) && props.highlightOnSelect,
      'p-focus': state.focusedOptionIndex === focusedOption,
      'p-disabled': instance.isOptionDisabled(option),
    },
  ],
  optionLabel: 'p-select-option-label',
  optionCheckIcon: 'p-select-option-check-icon',
  optionBlankIcon: 'p-select-option-blank-icon',
  emptyMessage: 'p-select-empty-message',
}

const selectStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'select',
  style,
  classes,
})

export default selectStyle
