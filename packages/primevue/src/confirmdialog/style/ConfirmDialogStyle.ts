/**
 *
 * ConfirmDialog uses a Dialog UI with confirmDialog method or <ConfirmDialog> tag.
 *
 * [Live Demo](https://www.primevue.org/confirmdialog)
 *
 * @module confirmdialogstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/confirmdialog'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ConfirmDialogClasses {
  /**
   * Class name of the root element
   */
  root = 'p-confirmdialog',
  /**
   * Class name of the icon element
   */
  icon = 'p-confirmdialog-icon',
  /**
   * Class name of the message element
   */
  message = 'p-confirmdialog-message',
  /**
   * Class name of the reject button element
   */
  pcRejectButton = 'p-confirmdialog-reject-button',
  /**
   * Class name of the accept button element
   */
  pcAcceptButton = 'p-confirmdialog-accept-button',
}

export interface ConfirmDialogStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ConfirmDialogStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-confirmdialog',
  icon: 'p-confirmdialog-icon',
  message: 'p-confirmdialog-message',
  pcRejectButton: 'p-confirmdialog-reject-button',
  pcAcceptButton: 'p-confirmdialog-accept-button',
}

const confirmDialogStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'confirmdialog',
  style,
  classes,
})

export default confirmDialogStyle
