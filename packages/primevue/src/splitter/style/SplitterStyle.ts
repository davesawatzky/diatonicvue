/**
 *
 * Splitter is utilized to separate and resize panels.
 *
 * [Live Demo](https://www.primevue.org/splitter/)
 *
 * @module splitterstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/splitter'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SplitterClasses {
  /**
   * Class name of the root element
   */
  root = 'p-splitter',
  /**
   * Class name of the gutter element
   */
  gutter = 'p-splitter-gutter',
  /**
   * Class name of the gutter handle element
   */
  gutterHandle = 'p-splitter-gutter-handle',
}

export interface SplitterStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from SplitterStyle.js.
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
  root: ({ props }) => ['p-splitter p-component', `p-splitter-${props.layout}`],
  gutter: 'p-splitter-gutter',
  gutterHandle: 'p-splitter-gutter-handle',
}

const splitterStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'splitter',
  style,
  classes,
})

export default splitterStyle
