/**
 *
 * AutoComplete is an input component that provides real-time suggestions while being typed.
 *
 * [Live Demo](https://www.primevue.org/autocomplete/)
 *
 * @module autocompletestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/autocomplete'
import { isNotEmpty } from '@primeuix/utils/object'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum AutoCompleteClasses {
  /**
   * Class name of the root element
   */
  root = 'p-autocomplete',
  /**
   * Class name of the input element
   */
  pcInput = 'p-autocomplete-input',
  /**
   * Class name of the input multiple element
   */
  inputMultiple = 'p-autocomplete-input-multiple',
  /**
   * Class name of the clear icon element
   */
  clearIcon = 'p-autocomplete-clear-icon',
  /**
   * Class name of the chip item element
   */
  chipItem = 'p-autocomplete-chip-item',
  /**
   * Class name of the chip element
   */
  pcChip = 'p-autocomplete-chip',
  /**
   * Class name of the chip icon element
   */
  chipIcon = 'p-autocomplete-chip-icon',
  /**
   * Class name of the input chip element
   */
  inputChip = 'p-autocomplete-input-chip',
  /**
   * Class name of the loader element
   */
  loader = 'p-autocomplete-loader',
  /**
   * Class name of the dropdown element
   */
  dropdown = 'p-autocomplete-dropdown',
  /**
   * Class name of the panel element
   */
  panel = 'p-autocomplete-overlay',
  /**
   * Class name of the list element
   */
  list = 'p-autocomplete-list',
  /**
   * Class name of the list container element
   */
  listContainer = 'p-autocomplete-list-container',
  /**
   * Class name of the option group element
   */
  optionGroup = 'p-autocomplete-option-group',
  /**
   * Class name of the option element
   */
  option = 'p-autocomplete-option',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-autocomplete-empty-message',
}

export interface AutoCompleteStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from AutoCompleteStyle.js.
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
    focused: unknown
    $filled: unknown
    inputValue: unknown
    overlayVisible: unknown
    $fluid: unknown
    isClearIconVisible: unknown
    $variant: unknown
    focusedMultipleOptionIndex: unknown
    focusedOptionIndex: unknown
    isSelected: (...args: unknown[]) => unknown
    getOptionIndex: (...args: unknown[]) => unknown
    isOptionDisabled: (...args: unknown[]) => unknown
  }
  i: unknown
  option: unknown
  getItemOptions: unknown
}

const inlineStyles = {
  root: { position: 'relative' },
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-autocomplete p-component p-inputwrapper',
    {
      'p-invalid': instance.$invalid,
      'p-focus': instance.focused,
      'p-inputwrapper-filled': instance.$filled || isNotEmpty(instance.inputValue),
      'p-inputwrapper-focus': instance.focused,
      'p-autocomplete-open': instance.overlayVisible,
      'p-autocomplete-fluid': instance.$fluid,
      'p-autocomplete-clearable': instance.isClearIconVisible,
    },
  ],
  pcInputText: 'p-autocomplete-input',
  inputMultiple: ({ instance, props }) => [
    'p-autocomplete-input-multiple',
    {
      'p-variant-filled': instance.$variant === 'filled',
      'p-disabled': props.disabled,
    },
  ],
  clearIcon: 'p-autocomplete-clear-icon',
  chipItem: ({ instance, i }) => [
    'p-autocomplete-chip-item',
    {
      'p-focus': instance.focusedMultipleOptionIndex === i,
    },
  ],
  pcChip: 'p-autocomplete-chip',
  chipIcon: 'p-autocomplete-chip-icon',
  inputChip: 'p-autocomplete-input-chip',
  loader: 'p-autocomplete-loader',
  dropdown: 'p-autocomplete-dropdown',
  overlay: 'p-autocomplete-overlay p-component',
  listContainer: 'p-autocomplete-list-container',
  list: 'p-autocomplete-list',
  optionGroup: 'p-autocomplete-option-group',
  option: ({ instance, option, i, getItemOptions }) => [
    'p-autocomplete-option',
    {
      'p-autocomplete-option-selected': instance.isSelected(option),
      'p-focus': instance.focusedOptionIndex === instance.getOptionIndex(i, getItemOptions),
      'p-disabled': instance.isOptionDisabled(option),
    },
  ],
  emptyMessage: 'p-autocomplete-empty-message',
}

const autoCompleteStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'autocomplete',
  style,
  classes,
  inlineStyles,
})

export default autoCompleteStyle
