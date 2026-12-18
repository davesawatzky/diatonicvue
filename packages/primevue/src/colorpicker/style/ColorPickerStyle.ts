/**
 *
 * ColorPicker groups a collection of contents in tabs.
 *
 * [Live Demo](https://www.primevue.org/colorpicker/)
 *
 * @module colorpickerstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/colorpicker'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ColorPickerClasses {
  /**
   * Class name of the root element
   */
  root = 'p-colorpicker',
  /**
   * Class name of the preview element
   */
  preview = 'p-colorpicker-preview',
  /**
   * Class name of the panel element
   */
  panel = 'p-colorpicker-panel',
  /**
   * Class name of the color selector element
   */
  colorSelector = 'p-colorpicker-color-selector',
  /**
   * Class name of the color background element
   */
  colorBackground = 'p-colorpicker-color-background',
  /**
   * Class name of the color handle element
   */
  colorHandle = 'p-colorpicker-color-handle',
  /**
   * Class name of the hue element
   */
  hue = 'p-colorpicker-hue',
  /**
   * Class name of the hue handle element
   */
  hueHandle = 'p-colorpicker-hue-handle',
}

export interface ColorPickerStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ColorPickerStyle.js.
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
  instance: Record<string, unknown>
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: 'p-colorpicker p-component',
  preview: ({ props }) => [
    'p-colorpicker-preview',
    { 'p-disabled': props.disabled },
  ],
  panel: ({ instance, props }) => [
    'p-colorpicker-panel',
    {
      'p-colorpicker-panel-inline': props.inline,
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
    },
  ],
  colorSelector: 'p-colorpicker-color-selector',
  colorBackground: 'p-colorpicker-color-background',
  colorHandle: 'p-colorpicker-color-handle',
  hue: 'p-colorpicker-hue',
  hueHandle: 'p-colorpicker-hue-handle',
}

const colorPickerStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'colorpicker',
  style,
  classes,
})

export default colorPickerStyle
