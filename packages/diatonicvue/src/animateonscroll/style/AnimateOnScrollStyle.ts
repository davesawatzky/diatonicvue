/**
 *
 *  AnimateOnScroll manages CSS classes declaratively to during enter/leave animations on scroll or on page load.
 *
 *
 * @module animateonscrollstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'
import BaseStyleRuntime from '@diatonicvue/core/base/style'

export enum AnimateOnScrollClasses {}

export interface AnimateOnScrollStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from AnimateOnScrollStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const animateOnScrollStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'animateonscroll-directive',
})

export default animateOnScrollStyle
