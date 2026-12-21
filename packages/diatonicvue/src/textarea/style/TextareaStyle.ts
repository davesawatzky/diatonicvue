/**
 *
 * Textarea is a multi-line text input element.
 *
 *
 * @module textareastyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'
import BaseStyleRuntime from '@diatonicvue/core/base/style'
import { style } from 'diatonicuix/styles/textarea'

export enum TextareaClasses {
  /**
   * Class name of the root element
   */
  root = 'p-textarea',
}

export interface TextareaStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TextareaStyle.js.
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
    $filled: unknown
    $invalid: unknown
    $variant: unknown
    $fluid: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-textarea p-component',
    {
      'p-filled': instance.$filled,
      'p-textarea-resizable ': props.autoResize,
      'p-textarea-sm p-inputfield-sm': props.size === 'small',
      'p-textarea-lg p-inputfield-lg': props.size === 'large',
      'p-invalid': instance.$invalid,
      'p-variant-filled': instance.$variant === 'filled',
      'p-textarea-fluid': instance.$fluid,
    },
  ],
}

const textareaStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'textarea',
  style,
  classes,
})

export default textareaStyle
