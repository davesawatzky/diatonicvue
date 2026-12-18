/**
 *
 * ScrollTop gets displayed after a certain scroll position and used to navigates to the top of the page quickly.
 *
 * [Live Demo](https://www.primevue.org/scrolltop/)
 *
 * @module scrolltopstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/scrolltop'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ScrollTopClasses {
  /**
   * Class name of the root element
   */
  root = 'p-scrolltop',
  /**
   * Class name of the icon element
   */
  icon = 'p-scrolltop-icon',
}

export interface ScrollTopStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from ScrollTopStyle.js.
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
    'p-scrolltop',
    { 'p-scrolltop-sticky': props.target !== 'window' },
  ],
  icon: 'p-scrolltop-icon',
}

const scrollTopStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'scrolltop',
  style,
  classes,
})

export default scrollTopStyle
