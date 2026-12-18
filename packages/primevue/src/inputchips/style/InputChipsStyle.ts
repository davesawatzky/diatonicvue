/**
 *
 * InputChips groups a collection of contents in tabs.
 *
 * [Live Demo](https://www.primevue.org/inputchips/)
 *
 * @module inputchipsstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/inputchips'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum InputChipsClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inputchips',
  /**
   * Class name of the input element
   */
  input = 'p-inputchips-input',
  /**
   * Class name of the chip item element
   */
  chipItem = 'p-inputchips-chip-item',
  /**
   * Class name of the chip element
   */
  pcChip = 'p-inputchips-chip-label',
  /**
   * Class name of the chip icon element
   */
  chipIcon = 'p-inputchips-chip-icon',
  /**
   * Class name of the input item element
   */
  inputItem = 'p-inputchips-input-item',
}

export interface InputChipsStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InputChipsStyle.js.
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
  props: {
    disabled: unknown
    invalid: unknown
    modelValue: { length: unknown } | null
    variant: unknown
  }
  instance: {
    focused: unknown
    inputValue: { length: unknown } | null
    $primevue: {
      config: {
        inputStyle: unknown
        inputVariant: unknown
      }
    }
  }
  state: {
    focusedIndex: unknown
  }
  index: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-inputchips p-component p-inputwrapper',
    {
      'p-disabled': props.disabled,
      'p-invalid': props.invalid,
      'p-focus': instance.focused,
      'p-inputwrapper-filled': (props.modelValue && props.modelValue.length) || (instance.inputValue && instance.inputValue.length),
      'p-inputwrapper-focus': instance.focused,
    },
  ],
  input: ({ props, instance }) => [
    'p-inputchips-input',
    {
      'p-variant-filled': props.variant
        ? props.variant === 'filled'
        : instance.$primevue.config.inputStyle === 'filled' || instance.$primevue.config.inputVariant === 'filled',
    },
  ],
  chipItem: ({ state, index }) => [
    'p-inputchips-chip-item',
    { 'p-focus': state.focusedIndex === index },
  ],
  pcChip: 'p-inputchips-chip',
  chipIcon: 'p-inputchips-chip-icon',
  inputItem: 'p-inputchips-input-item',
}

const inputChipsStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inputchips',
  style,
  classes,
})

export default inputChipsStyle
