/**
 *
 * Slider is a component to provide input with a drag handle.
 *
 * [Live Demo](https://www.primevue.org/slider/)
 *
 * @module sliderstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/slider'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SliderClasses {
  /**
   * Class name of the root element
   */
  root = 'p-slider',
  /**
   * Class name of the range element
   */
  range = 'p-slider-range',
  /**
   * Class name of the handle element
   */
  handle = 'p-slider-handle',
}

export interface SliderStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from SliderStyle.js.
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
  instance: {
    $invalid: unknown
  }
}

const inlineStyles = {
  handle: { position: 'absolute' },
  range: { position: 'absolute' },
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-slider p-component',
    {
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
      'p-slider-horizontal': props.orientation === 'horizontal',
      'p-slider-vertical': props.orientation === 'vertical',
    },
  ],
  range: 'p-slider-range',
  handle: 'p-slider-handle',
}

const sliderStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'slider',
  style,
  classes,
  inlineStyles,
})

export default sliderStyle
