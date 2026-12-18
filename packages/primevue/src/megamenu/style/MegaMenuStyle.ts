/**
 *
 * MegaMenu is navigation component that displays submenus together.
 *
 * [Live Demo](https://www.primevue.org/megamenu/)
 *
 * @module megamenustyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/megamenu'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum MegaMenuClasses {
  /**
   * Class name of the root element
   */
  root = 'p-megamenu',
  /**
   * Class name of the start element
   */
  start = 'p-megamenu-start',
  /**
   * Class name of the button element
   */
  button = 'p-megamenu-button',
  /**
   * Class name of the root list element
   */
  rootList = 'p-megamenu-root-list',
  /**
   * Class name of the submenu item element
   */
  submenuItem = 'p-megamenu-submenu-item',
  /**
   * Class name of the item element
   */
  item = 'p-megamenu-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-megamenu-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-megamenu-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-megamenu-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-megamenu-item-label',
  /**
   * Class name of the submenu icon element
   */
  submenuIcon = 'p-megamenu-submenu-icon',
  /**
   * Class name of the panel element
   */
  panel = 'p-megamenu-panel',
  /**
   * Class name of the grid element
   */
  grid = 'p-megamenu-grid',
  /**
   * Class name of the submenu element
   */
  submenu = 'p-megamenu-submenu',
  /**
   * Class name of the submenu item label element
   */
  submenuItemLabel = 'p-megamenu-submenu-item-label',
  /**
   * Class name of the separator element
   */
  separator = 'p-megamenu-separator',
  /**
   * Class name of the end element
   */
  end = 'p-megamenu-end',
}

export interface MegaMenuStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from MegaMenuStyle.js.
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
    queryMatches: unknown
    mobileActive: unknown
    horizontal: unknown
    vertical: unknown
    $parentInstance: {
      queryMatches: unknown
    }
    isItemDisabled: (...args: unknown[]) => unknown
    isItemActive: (...args: unknown[]) => unknown
    isItemFocused: (...args: unknown[]) => unknown
    isItemGroup: (...args: unknown[]) => unknown
  }
  processedItem: {
    items: { length: number }
  }
}

const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  rootList: ({ props }) => ({ 'max-height': props.scrollHeight, 'overflow': 'auto' }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-megamenu p-component',
    {
      'p-megamenu-mobile': instance.queryMatches,
      'p-megamenu-mobile-active': instance.mobileActive,
      'p-megamenu-horizontal': instance.horizontal,
      'p-megamenu-vertical': instance.vertical,
    },
  ],
  start: 'p-megamenu-start',
  button: 'p-megamenu-button',
  rootList: 'p-megamenu-root-list',
  submenuLabel: ({ instance, processedItem }) => [
    'p-megamenu-submenu-label',
    {
      'p-disabled': instance.isItemDisabled(processedItem),
    },
  ],
  item: ({ instance, processedItem }) => [
    'p-megamenu-item',
    {
      'p-megamenu-item-active': instance.isItemActive(processedItem),
      'p-focus': instance.isItemFocused(processedItem),
      'p-disabled': instance.isItemDisabled(processedItem),
    },
  ],
  itemContent: 'p-megamenu-item-content',
  itemLink: 'p-megamenu-item-link',
  itemIcon: 'p-megamenu-item-icon',
  itemLabel: 'p-megamenu-item-label',
  submenuIcon: 'p-megamenu-submenu-icon',
  overlay: 'p-megamenu-overlay',
  grid: 'p-megamenu-grid',
  column: ({ instance, processedItem }) => {
    const length = instance.isItemGroup(processedItem)
      ? processedItem.items.length
      : 0
    let columnClass: string

    if (instance.$parentInstance.queryMatches) {
      columnClass = 'p-megamenu-col-12'
    }
    else {
      switch (length) {
        case 2:
          columnClass = 'p-megamenu-col-6'
          break

        case 3:
          columnClass = 'p-megamenu-col-4'
          break

        case 4:
          columnClass = 'p-megamenu-col-3'
          break

        case 6:
          columnClass = 'p-megamenu-col-2'
          break

        default:
          columnClass = 'p-megamenu-col-12'
          break
      }
    }

    return columnClass
  },
  submenu: 'p-megamenu-submenu',
  separator: 'p-megamenu-separator',
  end: 'p-megamenu-end',
}

const megaMenuStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'megamenu',
  style,
  classes,
  inlineStyles,
})

export default megaMenuStyle
