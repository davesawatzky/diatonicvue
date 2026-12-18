/**
 *
 * ContextMenu displays an overlay menu on right click of its target. Note that components like DataTable has special integration with ContextMenu.
 * Refer to documentation of the individual documentation of the with context menu support.
 *
 * [Live Demo](https://www.primevue.org/contextmenu/)
 *
 * @module contextmenustyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/contextmenu'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ContextMenuClasses {
  /**
   * Class name of the root element
   */
  root = 'p-contextmenu',
  /**
   * Class name of the root list element
   */
  rootList = 'p-contextmenu-root-list',
  /**
   * Class name of the item element
   */
  item = 'p-contextmenu-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-contextmenu-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-contextmenu-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-contextmenu-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-contextmenu-item-label',
  /**
   * Class name of the submenu icon element
   */
  submenuIcon = 'p-contextmenu-submenu-icon',
  /**
   * Class name of the submenu element
   */
  submenu = 'p-contextmenu-submenu',
  /**
   * Class name of the separator element
   */
  separator = 'p-contextmenu-separator',
}

export interface ContextMenuStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ContextMenuStyle.js.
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
    isItemActive: (...args: unknown[]) => unknown
    isItemFocused: (...args: unknown[]) => unknown
    isItemDisabled: (...args: unknown[]) => unknown
  }
  processedItem: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-contextmenu p-component',
    {
      'p-contextmenu-mobile': instance.queryMatches,
    },
  ],
  rootList: 'p-contextmenu-root-list',
  item: ({ instance, processedItem }) => [
    'p-contextmenu-item',
    {
      'p-contextmenu-item-active': instance.isItemActive(processedItem),
      'p-focus': instance.isItemFocused(processedItem),
      'p-disabled': instance.isItemDisabled(processedItem),
    },
  ],
  itemContent: 'p-contextmenu-item-content',
  itemLink: 'p-contextmenu-item-link',
  itemIcon: 'p-contextmenu-item-icon',
  itemLabel: 'p-contextmenu-item-label',
  submenuIcon: 'p-contextmenu-submenu-icon',
  submenu: 'p-contextmenu-submenu',
  separator: 'p-contextmenu-separator',
}

const contextMenuStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'contextmenu',
  style,
  classes,
})

export default contextMenuStyle
