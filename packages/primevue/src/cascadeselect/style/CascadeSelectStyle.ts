/**
 *
 * CascadeSelect is a form component to select a value from a nested structure of options.
 *
 * [Live Demo](https://www.primevue.org/cascadeselect/)
 *
 * @module cascadeselectstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/cascadeselect'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum CascadeSelectClasses {
  /**
   * Class name of the root element
   */
  root = 'p-cascadeselect',
  /**
   * Class name of the label element
   */
  label = 'p-cascadeselect-label',
  /**
   * Class name of the dropdown element
   */
  dropdown = 'p-cascadeselect-dropdown',
  /**
   * Class name of the loading icon element
   */
  loadingIcon = 'p-cascadeselect-loading-icon',
  /**
   * Class name of the dropdown icon element
   */
  clearIcon = 'p-cascadeselect-clear-icon',
  /**
   * Class name of the dropdown icon element
   */
  dropdownIcon = 'p-cascadeselect-dropdown-icon',
  /**
   * Class name of the overlay element
   */
  overlay = 'p-cascadeselect-overlay',
  /**
   * Class name of the list container element
   */
  listContainer = 'p-cascadeselect-list-container',
  /**
   * Class name of the list element
   */
  list = 'p-cascadeselect-list',
  /**
   * Class name of the item element
   */
  item = 'p-cascadeselect-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-cascadeselect-item-content',
  /**
   * Class name of the item text element
   */
  itemText = 'p-cascadeselect-item-text',
  /**
   * Class name of the group icon element
   */
  groupIcon = 'p-cascadeselect-group-icon',
  /**
   * Class name of the item list element
   */
  itemList = 'p-cascadeselect-item-list',
}

export interface CascadeSelectStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from CascadeSelectStyle.js.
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
    queryMatches: unknown
    $invalid: unknown
    $variant: unknown
    focused: unknown
    $filled: unknown
    overlayVisible: unknown
    $fluid: unknown
    $slots: Record<string, unknown>
    label?: string
    isOptionActive: (...args: unknown[]) => unknown
    isOptionSelected: (...args: unknown[]) => unknown
    isOptionFocused: (...args: unknown[]) => unknown
    isOptionDisabled: (...args: unknown[]) => unknown
  }
  processedOption: unknown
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
    'p-cascadeselect p-component p-inputwrapper',
    {
      'p-cascadeselect-mobile': instance.queryMatches,
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
      'p-variant-filled': instance.$variant === 'filled',
      'p-focus': instance.focused,
      'p-inputwrapper-filled': instance.$filled,
      'p-inputwrapper-focus': instance.focused || instance.overlayVisible,
      'p-cascadeselect-open': instance.overlayVisible,
      'p-cascadeselect-fluid': instance.$fluid,
      'p-cascadeselect-sm p-inputfield-sm': props.size === 'small',
      'p-cascadeselect-lg p-inputfield-lg': props.size === 'large',
    },
  ],
  label: ({ instance, props }) => [
    'p-cascadeselect-label',
    {
      'p-placeholder': instance.label === props.placeholder,
      'p-cascadeselect-label-empty': !instance.$slots.value && (instance.label === 'p-emptylabel' || instance.label?.length === 0),
    },
  ],
  clearIcon: 'p-cascadeselect-clear-icon',
  dropdown: 'p-cascadeselect-dropdown',
  loadingIcon: 'p-cascadeselect-loading-icon',
  dropdownIcon: 'p-cascadeselect-dropdown-icon',
  overlay: ({ instance }) => [
    'p-cascadeselect-overlay p-component',
    {
      'p-cascadeselect-mobile-active': instance.queryMatches,
    },
  ],
  listContainer: 'p-cascadeselect-list-container',
  list: 'p-cascadeselect-list',
  option: ({ instance, processedOption }) => [
    'p-cascadeselect-option',
    {
      'p-cascadeselect-option-active': instance.isOptionActive(processedOption),
      'p-cascadeselect-option-selected': instance.isOptionSelected(processedOption),
      'p-focus': instance.isOptionFocused(processedOption),
      'p-disabled': instance.isOptionDisabled(processedOption),
    },
  ],
  optionContent: 'p-cascadeselect-option-content',
  optionText: 'p-cascadeselect-option-text',
  groupIconContainer: 'p-cascadeselect-group-icon-container',
  groupIcon: 'p-cascadeselect-group-icon',
  optionList: 'p-cascadeselect-overlay p-cascadeselect-option-list',
}

const cascadeSelectStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'cascadeselect',
  style,
  classes,
  inlineStyles,
})

export default cascadeSelectStyle
