/**
 *
 * MultiSelect is used to select multiple items from a collection.
 *
 * [Live Demo](https://www.primevue.org/multiselect/)
 *
 * @module multiselectstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/multiselect'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum MultiSelectClasses {
  /**
   * Class name of the root element
   */
  root = 'p-multiselect',
  /**
   * Class name of the label container element
   */
  labelContainer = 'p-multiselect-label-container',
  /**
   * Class name of the label element
   */
  label = 'p-multiselect-label',
  /**
   * Class name of the clear icon element
   */
  clearIcon = 'p-multiselect-clear-icon',
  /**
   * Class name of the chip item element
   */
  chipItem = 'p-multiselect-chip-item',
  /**
   * Class name of the chip element
   */
  pcChip = 'p-multiselect-chip',
  /**
   * Class name of the chip icon element
   */
  chipIcon = 'p-multiselect-chip-icon',
  /**
   * Class name of the dropdown element
   */
  dropdown = 'p-multiselect-dropdown',
  /**
   * Class name of the loading icon element
   */
  loadingIcon = 'p-multiselect-loading-icon',
  /**
   * Class name of the dropdown icon element
   */
  dropdownIcon = 'p-multiselect-dropdown-icon',
  /**
   * Class name of the overlay element
   */
  overlay = 'p-multiselect-overlay',
  /**
   * Class name of the header element
   */
  header = 'p-multiselect-header',
  /**
   * Class name of the filter container element
   */
  pcFilterContainer = 'p-multiselect-filter-container',
  /**
   * Class name of the filter element
   */
  pcFilter = 'p-multiselect-filter',
  /**
   * Class name of the list container element
   */
  listContainer = 'p-multiselect-list-container',
  /**
   * Class name of the list element
   */
  list = 'p-multiselect-list',
  /**
   * Class name of the option group element
   */
  optionGroup = 'p-multiselect-option-group',
  /**
   * Class name of the option element
   */
  option = 'p-multiselect-option',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-multiselect-empty-message',
}

export interface MultiSelectStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from MultiSelectStyle.js.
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
    focused: unknown
    overlayVisible: unknown
    focusedOptionIndex: unknown
    label: unknown
    isSelected: (...args: unknown[]) => unknown
    getOptionIndex: (...args: unknown[]) => unknown
    isOptionDisabled: (...args: unknown[]) => unknown
  }
  option: unknown
  index: unknown
  getItemOptions: unknown
}

const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  root: ({ props }) => ({
    position: props.appendTo === 'self'
      ? 'relative'
      : undefined,
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-multiselect p-component p-inputwrapper',
    {
      'p-multiselect-display-chip': props.display === 'chip',
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
      'p-variant-filled': instance.$variant === 'filled',
      'p-focus': instance.focused,
      'p-inputwrapper-filled': instance.$filled,
      'p-inputwrapper-focus': instance.focused || instance.overlayVisible,
      'p-multiselect-open': instance.overlayVisible,
      'p-multiselect-fluid': instance.$fluid,
      'p-multiselect-sm p-inputfield-sm': props.size === 'small',
      'p-multiselect-lg p-inputfield-lg': props.size === 'large',
    },
  ],
  labelContainer: 'p-multiselect-label-container',
  label: ({ instance, props }) => [
    'p-multiselect-label',
    {
      'p-placeholder': instance.label === props.placeholder,
      'p-multiselect-label-empty': !props.placeholder && !instance.$filled,
    },
  ],
  clearIcon: 'p-multiselect-clear-icon',
  chipItem: 'p-multiselect-chip-item',
  pcChip: 'p-multiselect-chip',
  chipIcon: 'p-multiselect-chip-icon',
  dropdown: 'p-multiselect-dropdown',
  loadingIcon: 'p-multiselect-loading-icon',
  dropdownIcon: 'p-multiselect-dropdown-icon',
  overlay: 'p-multiselect-overlay p-component',
  header: 'p-multiselect-header',
  pcFilterContainer: 'p-multiselect-filter-container',
  pcFilter: 'p-multiselect-filter',
  listContainer: 'p-multiselect-list-container',
  list: 'p-multiselect-list',
  optionGroup: 'p-multiselect-option-group',
  option: ({ instance, option, index, getItemOptions, props }) => [
    'p-multiselect-option',
    {
      'p-multiselect-option-selected': instance.isSelected(option) && props.highlightOnSelect,
      'p-focus': instance.focusedOptionIndex === instance.getOptionIndex(index, getItemOptions),
      'p-disabled': instance.isOptionDisabled(option),
    },
  ],
  emptyMessage: 'p-multiselect-empty-message',
}

const multiSelectStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'multiselect',
  style,
  classes,
  inlineStyles,
})

export default multiSelectStyle
