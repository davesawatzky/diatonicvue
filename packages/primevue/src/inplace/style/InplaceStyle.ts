/**
 *
 * Inplace provides an easy to do editing and display at the same time where clicking the output displays the actual content.
 *
 * [Live Demo](https://www.primevue.org/inplace)
 *
 * @module inplacestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/inplace'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum InplaceClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inplace',
  /**
   * Class name of the display element
   */
  display = 'p-inplace-display',
  /**
   * Class name of the content element
   */
  content = 'p-inplace-content',
}

export interface InplaceStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InplaceStyle.js.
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
  root: 'p-inplace p-component',
  display: ({ props }) => [
    'p-inplace-display',
    { 'p-disabled': props.disabled },
  ],
  content: 'p-inplace-content',
}

const inplaceStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inplace',
  style,
  classes,
})

export default inplaceStyle
