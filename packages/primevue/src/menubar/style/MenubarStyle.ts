/**
 *
 * Menubar is a horizontal menu component.
 *
 * [Live Demo](https://www.primevue.org/menubar/)
 *
 * @module menubarstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/menubar'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum MenubarClasses {
  /**
   * Class name of the root element
   */
  root = 'p-menubar',
  /**
   * Class name of the start element
   */
  start = 'p-menubar-start',
  /**
   * Class name of the button element
   */
  button = 'p-menubar-button',
  /**
   * Class name of the root list element
   */
  rootList = 'p-menubar-root-list',
  /**
   * Class name of the item element
   */
  item = 'p-menubar-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-menubar-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-menubar-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-menubar-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-menubar-item-label',
  /**
   * Class name of the submenu icon element
   */
  submenuIcon = 'p-menubar-submenu-icon',
  /**
   * Class name of the submenu element
   */
  submenu = 'p-menubar-submenu',
  /**
   * Class name of the separator element
   */
  separator = 'p-menubar-separator',
  /**
   * Class name of the end element
   */
  end = 'p-menubar-end',
}

export interface MenubarStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from MenubarStyle.js.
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
  instance: {
    queryMatches: unknown
    mobileActive: unknown
    isItemActive: (...args: unknown[]) => unknown
    isItemFocused: (...args: unknown[]) => unknown
    isItemDisabled: (...args: unknown[]) => unknown
  }
  processedItem: unknown
}

const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  submenu: ({ instance, processedItem }) => ({
    display: instance.isItemActive(processedItem)
      ? 'flex'
      : 'none',
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-menubar p-component',
    {
      'p-menubar-mobile': instance.queryMatches,
      'p-menubar-mobile-active': instance.mobileActive,
    },
  ],
  start: 'p-menubar-start',
  button: 'p-menubar-button',
  rootList: 'p-menubar-root-list',
  item: ({ instance, processedItem }) => [
    'p-menubar-item',
    {
      'p-menubar-item-active': instance.isItemActive(processedItem),
      'p-focus': instance.isItemFocused(processedItem),
      'p-disabled': instance.isItemDisabled(processedItem),
    },
  ],
  itemContent: 'p-menubar-item-content',
  itemLink: 'p-menubar-item-link',
  itemIcon: 'p-menubar-item-icon',
  itemLabel: 'p-menubar-item-label',
  submenuIcon: 'p-menubar-submenu-icon',
  submenu: 'p-menubar-submenu',
  separator: 'p-menubar-separator',
  end: 'p-menubar-end',
}

const menubarStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'menubar',
  style,
  classes,
  inlineStyles,
})

export default menubarStyle
