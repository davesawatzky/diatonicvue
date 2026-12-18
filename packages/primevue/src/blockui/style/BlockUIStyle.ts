/**
 *
 * BlockUI represents people using icons, labels and images.
 *
 * [Live Demo](https://www.primevue.org/blockui)
 *
 * @module blockuistyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/blockui'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum BlockUIClasses {
  /**
   * Class name of the root element
   */
  root = 'p-blockui',
}

export interface BlockUIStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from BlockUIStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-blockui',
}

const blockUIStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'blockui',
  style,
  classes,
})

export default blockUIStyle
