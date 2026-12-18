/**
 *
 * A keyfilter is a directive used to block individual keystrokes based on a pattern.
 *
 * [Live Demo](https://primevue.org/keyfilter)
 *
 * @module keyfilterstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum KeyFilterClasses {}

export interface KeyFilterStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from KeyFilterStyle.js.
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

const keyFilterStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'keyfilter-directive',
})

export default keyFilterStyle
