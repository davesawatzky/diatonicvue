/**
 *
 * Toast is used to display messages in an overlay.
 *
 * [Live Demo](https://www.primevue.org/toast/)
 *
 * @module toaststyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/toast'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ToastClasses {
  /**
   * Class name of the root element
   */
  root = 'p-toast',
  /**
   * Class name of the message element
   */
  message = 'p-toast-message',
  /**
   * Class name of the message content element
   */
  messageContent = 'p-toast-message-content',
  /**
   * Class name of the message icon element
   */
  messageIcon = 'p-toast-message-icon',
  /**
   * Class name of the message text element
   */
  messageText = 'p-toast-message-text',
  /**
   * Class name of the summary element
   */
  summary = 'p-toast-summary',
  /**
   * Class name of the detail element
   */
  detail = 'p-toast-detail',
  /**
   * Class name of the close button element
   */
  closeButton = 'p-toast-close-button',
  /**
   * Class name of the close icon element
   */
  closeIcon = 'p-toast-close-icon',
}

export interface ToastStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from ToastStyle.js.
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
  position: unknown
  props: {
    message: {
      severity?: string
    }
    position?: unknown
    infoIcon: string
    warnIcon: string
    errorIcon: string
    successIcon: string
  }
}

// Position
const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  root: ({ position }) => ({
    position: 'fixed',
    top: position === 'top-right' || position === 'top-left' || position === 'top-center'
      ? '20px'
      : position === 'center'
        ? '50%'
        : null,
    right: (position === 'top-right' || position === 'bottom-right') && '20px',
    bottom: (position === 'bottom-left' || position === 'bottom-right' || position === 'bottom-center') && '20px',
    left: position === 'top-left' || position === 'bottom-left'
      ? '20px'
      : position === 'center' || position === 'top-center' || position === 'bottom-center'
        ? '50%'
        : null,
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [`p-toast p-component p-toast-${props.position}`],
  message: ({ props }) => [
    'p-toast-message',
    {
      'p-toast-message-info': props.message.severity === 'info' || props.message.severity === undefined,
      'p-toast-message-warn': props.message.severity === 'warn',
      'p-toast-message-error': props.message.severity === 'error',
      'p-toast-message-success': props.message.severity === 'success',
      'p-toast-message-secondary': props.message.severity === 'secondary',
      'p-toast-message-contrast': props.message.severity === 'contrast',
    },
  ],
  messageContent: 'p-toast-message-content',
  messageIcon: ({ props }) => [
    'p-toast-message-icon',
    {
      [props.infoIcon]: props.message.severity === 'info',
      [props.warnIcon]: props.message.severity === 'warn',
      [props.errorIcon]: props.message.severity === 'error',
      [props.successIcon]: props.message.severity === 'success',
    },
  ],
  messageText: 'p-toast-message-text',
  summary: 'p-toast-summary',
  detail: 'p-toast-detail',
  closeButton: 'p-toast-close-button',
  closeIcon: 'p-toast-close-icon',
}

const toastStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'toast',
  style,
  classes,
  inlineStyles,
})

export default toastStyle
