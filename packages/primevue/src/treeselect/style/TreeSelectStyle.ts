/**
 *
 * TreeSelect is a form component to choose from hierarchical data.
 *
 * [Live Demo](https://www.primevue.org/treeselect/)
 *
 * @module treeselectstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/treeselect'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TreeSelectClasses {
  /**
   * Class name of the root element
   */
  root = 'p-treeselect',
  /**
   * Class name of the label container element
   */
  labelContainer = 'p-treeselect-label-container',
  /**
   * Class name of the label element
   */
  label = 'p-treeselect-label',
  /**
   * Class name of the clear icon element
   */
  clearIcon = 'p-select-clear-icon',
  /**
   * Class name of the chip item element
   */
  chipItem = 'p-treeselect-chip-item',
  /**
   * Class name of the chip element
   */
  pcChip = 'p-treeselect-chip',
  /**
   * Class name of the dropdown element
   */
  dropdown = 'p-treeselect-dropdown',
  /**
   * Class name of the dropdown icon element
   */
  dropdownIcon = 'p-treeselect-dropdown-icon',
  /**
   * Class name of the panel element
   */
  panel = 'p-treeselect-overlay',
  /**
   * Class name of the tree container element
   */
  treeContainer = 'p-treeselect-tree-container',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-treeselect-empty-message',
}

export interface TreeSelectStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TreeSelectStyle.js.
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
    $variant: unknown
    $filled: unknown
    overlayVisible: unknown
    $fluid: unknown
    label: unknown
    emptyValue: unknown
  }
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
    'p-treeselect p-component p-inputwrapper',
    {
      'p-treeselect-display-chip': props.display === 'chip',
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
      'p-focus': instance.focused,
      'p-variant-filled': instance.$variant === 'filled',
      'p-inputwrapper-filled': instance.$filled,
      'p-inputwrapper-focus': instance.focused || instance.overlayVisible,
      'p-treeselect-open': instance.overlayVisible,
      'p-treeselect-fluid': instance.$fluid,
      'p-treeselect-sm p-inputfield-sm': props.size === 'small',
      'p-treeselect-lg p-inputfield-lg': props.size === 'large',
    },
  ],
  labelContainer: 'p-treeselect-label-container',
  label: ({ instance, props }) => [
    'p-treeselect-label',
    {
      'p-placeholder': instance.label === props.placeholder,
      'p-treeselect-label-empty': !props.placeholder && instance.emptyValue,
    },
  ],
  clearIcon: 'p-treeselect-clear-icon',
  chip: 'p-treeselect-chip-item',
  pcChip: 'p-treeselect-chip',
  dropdown: 'p-treeselect-dropdown',
  dropdownIcon: 'p-treeselect-dropdown-icon',
  panel: 'p-treeselect-overlay p-component',
  treeContainer: 'p-treeselect-tree-container',
  emptyMessage: 'p-treeselect-empty-message',
}

const treeSelectStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'treeselect',
  style,
  classes,
  inlineStyles,
})

export default treeSelectStyle
