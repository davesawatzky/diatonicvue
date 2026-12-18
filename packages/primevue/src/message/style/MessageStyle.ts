/**
 *
 * Message groups a collection of contents in tabs.
 *
 * [Live Demo](https://www.primevue.org/message/)
 *
 * @module messagestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/message'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum MessageClasses {
  /**
   * Class name of the root element
   */
  root = 'p-message',
  /**
   * Class name of the content element
   */
  content = 'p-message-content',
  /**
   * Class name of the icon element
   */
  icon = 'p-message-icon',
  /**
   * Class name of the text element
   */
  text = 'p-message-text',
  /**
   * Class name of the close button element
   */
  closeButton = 'p-message-close-button',
  /**
   * Class name of the close icon element
   */
  closeIcon = 'p-message-close-icon',
}

export interface MessageStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from MessageStyle.js.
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
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    `p-message p-component p-message-${props.severity}`,
    {
      'p-message-outlined': props.variant === 'outlined',
      'p-message-simple': props.variant === 'simple',
      'p-message-sm': props.size === 'small',
      'p-message-lg': props.size === 'large',
    },
  ],
  contentWrapper: 'p-message-content-wrapper',
  content: 'p-message-content',
  icon: 'p-message-icon',
  text: 'p-message-text',
  closeButton: 'p-message-close-button',
  closeIcon: 'p-message-close-icon',
}

const messageStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'message',
  style,
  classes,
})

export default messageStyle
