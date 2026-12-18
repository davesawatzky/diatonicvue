/**
 *
 * Button is an extension to standard button element with icons and theming.
 *
 * [Live Demo](https://www.primevue.org/button/)
 *
 * @module buttonstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/button'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ButtonClasses {
  /**
   * Class name of the root element
   */
  root = 'p-button',
  /**
   * Class name of the loading icon element
   */
  loadingIcon = 'p-button-loading-icon',
  /**
   * Class name of the icon element
   */
  icon = 'p-button-icon',
  /**
   * Class name of the label element
   */
  label = 'p-button-label',
}

export interface ButtonStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ButtonStyle.js.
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
  root: ({ instance, props }) => [
    'p-button p-component',
    {
      'p-button-icon-only': instance.hasIcon && !props.label && !props.badge,
      'p-button-vertical': (props.iconPos === 'top' || props.iconPos === 'bottom') && props.label,
      'p-button-loading': props.loading,
      'p-button-link': props.link || props.variant === 'link',
      [`p-button-${props.severity}`]: props.severity,
      'p-button-raised': props.raised,
      'p-button-rounded': props.rounded,
      'p-button-text': props.text || props.variant === 'text',
      'p-button-outlined': props.outlined || props.variant === 'outlined',
      'p-button-sm': props.size === 'small',
      'p-button-lg': props.size === 'large',
      'p-button-plain': props.plain,
      'p-button-fluid': instance.hasFluid,
    },
  ],
  loadingIcon: 'p-button-loading-icon',
  icon: ({ props }) => [
    'p-button-icon',
    {
      [`p-button-icon-${props.iconPos}`]: props.label,
    },
  ],
  label: 'p-button-label',
}

const buttonStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'button',
  style,
  classes,
})

export default buttonStyle
