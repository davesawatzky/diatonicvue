/**
 *
 * Dialog is a container to display content in an overlay window.
 *
 * [Live Demo](https://www.primevue.org/dialog)
 *
 * @module dialogstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/dialog'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DialogClasses {
  /**
   * Class name of the mask element
   */
  mask = 'p-dialog-mask',
  /**
   * Class name of the root element
   */
  root = 'p-dialog',
  /**
   * Class name of the header element
   */
  header = 'p-dialog-header',
  /**
   * Class name of the title element
   */
  title = 'p-dialog-title',
  /**
   * Class name of the header actions element
   */
  headerActions = 'p-dialog-header-actions',
  /**
   * Class name of the maximize button element
   */
  pcMaximizeButton = 'p-dialog-maximize-button',
  /**
   * Class name of the close button element
   */
  pcCloseButton = 'p-dialog-close-button',
  /**
   * Class name of the content element
   */
  content = 'p-dialog-content',
  /**
   * Class name of the footer element
   */
  footer = 'p-dialog-footer',
}

export interface DialogStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from DialogStyle.js.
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
    maximized: unknown
  }
  position: unknown
  modal: unknown
}

/* Position */
const inlineStyles = {
  mask: ({ position, modal }: ClassParams) => ({
    position: 'fixed',
    height: '100%',
    width: '100%',
    left: 0,
    top: 0,
    display: 'flex',
    justifyContent: position === 'left' || position === 'topleft' || position === 'bottomleft'
      ? 'flex-start'
      : position === 'right' || position === 'topright' || position === 'bottomright'
        ? 'flex-end'
        : 'center',
    alignItems: position === 'top' || position === 'topleft' || position === 'topright'
      ? 'flex-start'
      : position === 'bottom' || position === 'bottomleft' || position === 'bottomright'
        ? 'flex-end'
        : 'center',
    pointerEvents: modal ? 'auto' : 'none',
  }),
  root: {
    display: 'flex',
    flexDirection: 'column',
    pointerEvents: 'auto',
  },
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  mask: ({ props }) => {
    const positions = [
      'left',
      'right',
      'top',
      'topleft',
      'topright',
      'bottom',
      'bottomleft',
      'bottomright',
    ]
    const pos = positions.find(item => item === props.position)

    return [
      'p-dialog-mask',
      {
        'p-overlay-mask p-overlay-mask-enter-active': props.modal,
      },
      pos
        ? `p-dialog-${pos}`
        : '',
    ]
  },
  root: ({ props, instance }) => [
    'p-dialog p-component',
    {
      'p-dialog-maximized': props.maximizable && instance.maximized,
    },
  ],
  header: 'p-dialog-header',
  title: 'p-dialog-title',
  headerActions: 'p-dialog-header-actions',
  pcMaximizeButton: 'p-dialog-maximize-button',
  pcCloseButton: 'p-dialog-close-button',
  content: 'p-dialog-content',
  footer: 'p-dialog-footer',
}

const dialogStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'dialog',
  style,
  classes,
  inlineStyles,
})

export default dialogStyle
