/**
 *
 * Toolbar is a grouping component for buttons and other content.
 *
 * [Live Demo](https://www.primevue.org/toolbar/)
 *
 * @module toolbarstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/toolbar'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ToolbarClasses {
  /**
   * Class name of the root element
   */
  root = 'p-toolbar',
  /**
   * Class name of the start element
   */
  start = 'p-toolbar-start',
  /**
   * Class name of the center element
   */
  center = 'p-toolbar-center',
  /**
   * Class name of the end element
   */
  end = 'p-toolbar-end',
}

export interface ToolbarStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from ToolbarStyle.js.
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

const classes = {
  root: 'p-toolbar p-component',
  start: 'p-toolbar-start',
  center: 'p-toolbar-center',
  end: 'p-toolbar-end',
}

const toolbarStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'toolbar',
  style,
  classes,
})

export default toolbarStyle
