/**
 *
 * Knob is a form component to define number inputs with a dial.
 *
 * [Live Demo](https://www.primevue.org/knob/)
 *
 * @module knobstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/knob'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum KnobClasses {
  /**
   * Class name of the root element
   */
  root = 'p-knob',
  /**
   * Class name of the range element
   */
  range = 'p-knob-range',
  /**
   * Class name of the value element
   */
  value = 'p-knob-value',
  /**
   * Class name of the text element
   */
  text = 'p-knob-text',
}

export interface KnobStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from KnobStyle.js.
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

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-knob p-component',
    {
      'p-disabled': props.disabled,
      'p-invalid': instance.$invalid,
    },
  ],
  range: 'p-knob-range',
  value: 'p-knob-value',
  text: 'p-knob-text',
}

const knobStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'knob',
  style,
  classes,
})

export default knobStyle
