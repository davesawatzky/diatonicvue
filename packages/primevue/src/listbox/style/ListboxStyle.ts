/**
 *
 * ListBox is used to select one or more values from a list of items.
 *
 * [Live Demo](https://www.primevue.org/listbox/)
 *
 * @module listboxstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/listbox'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ListboxClasses {
  /**
   * Class name of the root element
   */
  root = 'p-listbox',
  /**
   * Class name of the header element
   */
  header = 'p-listbox-header',
  /**
   * Class name of the filter element
   */
  pcFilter = 'p-listbox-filter',
  /**
   * Class name of the list container element
   */
  listContainer = 'p-listbox-list-container',
  /**
   * Class name of the list element
   */
  list = 'p-listbox-list',
  /**
   * Class name of the option group element
   */
  optionGroup = 'p-listbox-option-group',
  /**
   * Class name of the option element
   */
  option = 'p-listbox-option',
  /**
   * Class name of the option check icon element
   */
  optionCheckIcon = 'p-listbox-option-check-icon',
  /**
   * Class name of the option blank icon element
   */
  optionBlankIcon = 'p-listbox-option-blank-icon',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-listbox-empty-message',
}

export interface ListboxStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from ListboxStyle.js.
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
    focusedOptionIndex: unknown
    isSelected: (...args: unknown[]) => unknown
    getOptionIndex: (...args: unknown[]) => unknown
    isOptionDisabled: (...args: unknown[]) => unknown
  }
  option: unknown
  index: unknown
  getItemOptions: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-listbox p-component',
    {
      'p-listbox-striped': props.striped,
      'p-disabled': props.disabled,
      'p-listbox-fluid': props.fluid,
      'p-invalid': instance.$invalid,
    },
  ],
  header: 'p-listbox-header',
  pcFilter: 'p-listbox-filter',
  listContainer: 'p-listbox-list-container',
  list: 'p-listbox-list',
  optionGroup: 'p-listbox-option-group',
  option: ({ instance, props, option, index, getItemOptions }) => [
    'p-listbox-option',
    {
      'p-listbox-option-selected': instance.isSelected(option) && props.highlightOnSelect,
      'p-focus': instance.focusedOptionIndex === instance.getOptionIndex(index, getItemOptions),
      'p-disabled': instance.isOptionDisabled(option),
    },
  ],
  optionCheckIcon: 'p-listbox-option-check-icon',
  optionBlankIcon: 'p-listbox-option-blank-icon',
  emptyMessage: 'p-listbox-empty-message',
}

const listboxStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'listbox',
  style,
  classes,
})

export default listboxStyle
