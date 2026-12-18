/**
 *
 * Popover is a container component positioned as connected to its target.
 *
 * [Live Demo](https://primevue.org/popover)
 *
 * @module popoverstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/popover'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum PopoverClasses {
  /**
   * Class name of the root element
   */
  root = 'p-popover',
  /**
   * Class name of the content element
   */
  content = 'p-popover-content',
}

export interface PopoverStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from PopoverStyle.js.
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
  root: 'p-popover p-component',
  content: 'p-popover-content',
}

const popoverStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'popover',
  style,
  classes,
})

export default popoverStyle
