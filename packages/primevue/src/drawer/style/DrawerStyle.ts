/**
 *
 * Drawer is a panel component displayed as an overlay at the edges of the screen.
 *
 * [Live Demo](https://primevue.org/drawer)
 *
 * @module drawerstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/drawer'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DrawerClasses {
  /**
   * Class name of the mask element
   */
  mask = 'p-drawer-mask',
  /**
   * Class name of the root element
   */
  root = 'p-drawer',
  /**
   * Class name of the header element
   */
  header = 'p-drawer-header',
  /**
   * Class name of the title element
   */
  title = 'p-drawer-title',
  /**
   * Class name of the close button element
   */
  pcCloseButton = 'p-drawer-close-button',
  /**
   * Class name of the content element
   */
  content = 'p-drawer-content',
}

export interface DrawerStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from DrawerStyle.js.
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
    containerVisible: unknown
    fullScreen: unknown
  }
  position: unknown
  modal: unknown
}

const inlineStyles = {
  mask: ({ position, modal }: ClassParams) => ({
    position: 'fixed',
    height: '100%',
    width: '100%',
    left: 0,
    top: 0,
    display: 'flex',
    justifyContent: position === 'left'
      ? 'flex-start'
      : position === 'right'
        ? 'flex-end'
        : 'center',
    alignItems: position === 'top'
      ? 'flex-start'
      : position === 'bottom'
        ? 'flex-end'
        : 'center',
    pointerEvents: modal ? 'auto' : 'none',
  }),
  root: {
    pointerEvents: 'auto',
  },
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  mask: ({ instance, props }) => {
    const positions = ['left', 'right', 'top', 'bottom']
    const pos = positions.find(item => item === props.position)

    return [
      'p-drawer-mask',
      {
        'p-overlay-mask p-overlay-mask-enter-active': props.modal,
        'p-drawer-open': instance.containerVisible,
        'p-drawer-full': instance.fullScreen,
      },
      pos
        ? `p-drawer-${pos}`
        : '',
    ]
  },
  root: ({ instance }) => [
    'p-drawer p-component',
    {
      'p-drawer-full': instance.fullScreen,
    },
  ],
  header: 'p-drawer-header',
  title: 'p-drawer-title',
  pcCloseButton: 'p-drawer-close-button',
  content: 'p-drawer-content',
  footer: 'p-drawer-footer',
}

const drawerStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'drawer',
  style,
  classes,
  inlineStyles,
})

export default drawerStyle
