/**
 *
 * OverlayBadge wraps an input and an icon.
 *
 * [Live Demo](https://www.primevue.org/badge/)
 *
 * @module overlaybadgestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/overlaybadge'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum OverlayBadgeClasses {
  /**
   * Class name of the root element
   */
  root = 'p-overlaybadge',
}

export interface OverlayBadgeStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from OverlayBadgeStyle.js.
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
  root: 'p-overlaybadge',
}

const overlayBadgeStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'overlaybadge',
  style,
  classes,
})

export default overlayBadgeStyle
