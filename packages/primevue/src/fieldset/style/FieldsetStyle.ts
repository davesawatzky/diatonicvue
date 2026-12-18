/**
 *
 * Fieldset is a grouping component with the optional content toggle feature.
 *
 * [Live Demo](https://www.primevue.org/fieldset/)
 *
 * @module fieldsetstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/fieldset'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum FieldsetClasses {
  /**
   * Class name of the root element
   */
  root = 'p-fieldset',
  /**
   * Class name of the legend element
   */
  legend = 'p-fieldset-legend',
  /**
   * Class name of the legend label element
   */
  legendLabel = 'p-fieldset-legend-label',
  /**
   * Class name of the toggle icon element
   */
  toggleIcon = 'p-fieldset-toggle-icon',
  /**
   * Class name of the content container element
   */
  contentContainer = 'p-fieldset-content-container',
  /**
   * Class name of the content element
   */
  content = 'p-fieldset-content',
}

export interface FieldsetStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from FieldsetStyle.js.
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
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-fieldset p-component',
    {
      'p-fieldset-toggleable': props.toggleable,
    },
  ],
  legend: 'p-fieldset-legend',
  legendLabel: 'p-fieldset-legend-label',
  toggleButton: 'p-fieldset-toggle-button',
  toggleIcon: 'p-fieldset-toggle-icon',
  contentContainer: 'p-fieldset-content-container',
  contentWrapper: 'p-fieldset-content-wrapper',
  content: 'p-fieldset-content',
}

const fieldsetStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'fieldset',
  style,
  classes,
})

export default fieldsetStyle
