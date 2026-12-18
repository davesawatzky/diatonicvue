/**
 *
 * TieredMenu displays submenus in nested overlays.
 *
 * [Live Demo](https://www.primevue.org/menu/)
 *
 * @module tieredmenustyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/tieredmenu'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TieredMenuClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tieredmenu',
  /**
   * Class name of the start element
   */
  start = 'p-tieredmenu-start',
  /**
   * Class name of the root list element
   */
  rootList = 'p-tieredmenu-root-list',
  /**
   * Class name of the item element
   */
  item = 'p-tieredmenu-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-tieredmenu-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-tieredmenu-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-tieredmenu-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-tieredmenu-item-label',
  /**
   * Class name of the submenu icon element
   */
  submenuIcon = 'p-tieredmenu-submenu-icon',
  /**
   * Class name of the submenu element
   */
  submenu = 'p-tieredmenu-submenu',
  /**
   * Class name of the separator element
   */
  separator = 'p-tieredmenu-separator',
  /**
   * Class name of the end element
   */
  end = 'p-tieredmenu-end',
}

export interface TieredMenuStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TieredMenuStyle.js.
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
  root: ({ props, instance }) => [
    'p-tieredmenu p-component',
    {
      'p-tieredmenu-overlay': props.popup,
      'p-tieredmenu-mobile': instance.queryMatches,
    },
  ],
  start: 'p-tieredmenu-start',
  rootList: 'p-tieredmenu-root-list',
  item: ({ instance, processedItem }) => [
    'p-tieredmenu-item',
    {
      'p-tieredmenu-item-active': instance.isItemActive(processedItem),
      'p-focus': instance.isItemFocused(processedItem),
      'p-disabled': instance.isItemDisabled(processedItem),
    },
  ],
  itemContent: 'p-tieredmenu-item-content',
  itemLink: 'p-tieredmenu-item-link',
  itemIcon: 'p-tieredmenu-item-icon',
  itemLabel: 'p-tieredmenu-item-label',
  submenuIcon: 'p-tieredmenu-submenu-icon',
  submenu: 'p-tieredmenu-submenu',
  separator: 'p-tieredmenu-separator',
  end: 'p-tieredmenu-end',
}

const tieredMenuStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'tieredmenu',
  style,
  classes,
  inlineStyles,
})

export default tieredMenuStyle
