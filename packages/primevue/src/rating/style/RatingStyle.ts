/**
 *
 * Rating component is a star based selection input.
 *
 * [Live Demo](https://www.primevue.org/rating/)
 *
 * @module ratingstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/rating'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum RatingClasses {
  /**
   * Class name of the root element
   */
  root = 'p-rating',
  /**
   * Class name of the option element
   */
  option = 'p-rating-option',
  /**
   * Class name of the on icon element
   */
  onIcon = 'p-rating-on-icon',
  /**
   * Class name of the off icon element
   */
  offIcon = 'p-rating-off-icon',
}

export interface RatingStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from RatingStyle.js.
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
    d_value: number
    focusedOptionIndex: unknown
    $invalid: unknown
    isFocusVisibleItem: unknown
  }
  value: number
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-rating',
    {
      'p-readonly': props.readonly,
      'p-disabled': props.disabled,
    },
  ],
  option: ({ instance, value }) => [
    'p-rating-option',
    {
      'p-rating-option-active': value <= instance.d_value,
      'p-focus-visible': value === instance.focusedOptionIndex && instance.isFocusVisibleItem,
    },
  ],
  onIcon: ({ instance }) => [
    'p-rating-icon p-rating-on-icon',
    {
      'p-invalid': instance.$invalid,
    },
  ],
  offIcon: ({ instance }) => [
    'p-rating-icon p-rating-off-icon',
    {
      'p-invalid': instance.$invalid,
    },
  ],
}

const ratingStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'rating',
  style,
  classes,
})

export default ratingStyle
