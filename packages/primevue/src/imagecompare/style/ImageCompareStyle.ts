/**
 *
 * ImageCompare compares two images side by side with a slider.
 *
 * [Live Demo](https://www.primevue.org/imagecompare/)
 *
 * @module imagecomparestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/imagecompare'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ImageCompareClasses {
  /**
   * Class name of the root element
   */
  root = 'p-imagecompare',
  /**
   * Class name of the slider element
   */
  slider = 'p-imagecompare-slider',
}

export interface ImageCompareStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from ImageCompareStyle.js.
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
  root: 'p-imagecompare',
  slider: 'p-imagecompare-slider',
}

const imageCompareStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'imagecompare',
  style,
  classes,
})

export default imageCompareStyle
