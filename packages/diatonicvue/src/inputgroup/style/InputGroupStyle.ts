/**
 *
 * InputGroup displays text, icon, buttons and other content can be grouped next to an input.
 *
 *
 * @module inputgroupstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'
import BaseStyleRuntime from '@diatonicvue/core/base/style'
import { style } from 'diatonicuix/styles/inputgroup'

export enum InputGroupClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputgroup',
}

export interface InputGroupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InputGroupStyle.js.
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
  root: 'p-inputgroup',
}

const inputGroupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inputgroup',
  style,
  classes,
})

export default inputGroupStyle
