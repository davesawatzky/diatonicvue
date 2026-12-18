/**
 *
 * ConfirmPopup displays a confirmation overlay displayed relatively to its target.
 *
 * [Live Demo](https://www.primevue.org/confirmpopup)
 *
 * @module confirmpopupstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/confirmpopup'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ConfirmPopupClasses {
  /**
   * Class name of the root element
   */
  root = 'p-confirmpopup',
  /**
   * Class name of the content element
   */
  content = 'p-confirmpopup-content',
  /**
   * Class name of the icon element
   */
  icon = 'p-confirmpopup-icon',
  /**
   * Class name of the message element
   */
  message = 'p-confirmpopup-message',
  /**
   * Class name of the footer element
   */
  footer = 'p-confirmpopup-footer',
  /**
   * Class name of the reject button element
   */
  pcRejectButton = 'p-confirmpopup-reject-button',
  /**
   * Class name of the accept button element
   */
  pcAcceptButton = 'p-confirmpopup-accept-button',
}

export interface ConfirmPopupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ConfirmPopupStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-confirmpopup p-component',
  content: 'p-confirmpopup-content',
  icon: 'p-confirmpopup-icon',
  message: 'p-confirmpopup-message',
  footer: 'p-confirmpopup-footer',
  pcRejectButton: 'p-confirmpopup-reject-button',
  pcAcceptButton: 'p-confirmpopup-accept-button',
}

const confirmPopupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'confirmpopup',
  style,
  classes,
})

export default confirmPopupStyle
