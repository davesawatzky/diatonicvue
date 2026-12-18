/**
 *
 * PanelMenu is a hybrid of Accordion and Tree components.
 *
 * [Live Demo](https://www.primevue.org/panelmenu/)
 *
 * @module panelmenustyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/panelmenu'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum PanelMenuClasses {
  /**
   * Class name of the root element
   */
  root = 'p-panelmenu',
  /**
   * Class name of the panel element
   */
  panel = 'p-panelmenu-panel',
  /**
   * Class name of the header element
   */
  header = 'p-panelmenu-header',
  /**
   * Class name of the header content element
   */
  headerContent = 'p-panelmenu-header-content',
  /**
   * Class name of the header link element
   */
  headerLink = 'p-panelmenu-header-link',
  /**
   * Class name of the header icon element
   */
  headerIcon = 'p-panelmenu-header-icon',
  /**
   * Class name of the header label element
   */
  headerLabel = 'p-panelmenu-header-label',
  /**
   * Class name of the content container element
   */
  contentContainer = 'p-panelmenu-content-container',
  /**
   * Class name of the content element
   */
  content = 'p-panelmenu-content',
  /**
   * Class name of the root list element
   */
  rootList = 'p-panelmenu-root-list',
  /**
   * Class name of the item element
   */
  item = 'p-panelmenu-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-panelmenu-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-panelmenu-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-panelmenu-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-panelmenu-item-label',
  /**
   * Class name of the submenu icon element
   */
  submenuIcon = 'p-panelmenu-submenu-icon',
  /**
   * Class name of the submenu element
   */
  submenu = 'p-panelmenu-submenu',
  separator = 'p-menuitem-separator',
}

export interface PanelMenuStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from PanelMenuStyle.js.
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
    isItemActive: (...args: unknown[]) => unknown
    isItemDisabled: (...args: unknown[]) => unknown
    isItemFocused: (...args: unknown[]) => unknown
  }
  item: {
    items: unknown
  }
  processedItem: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: 'p-panelmenu p-component',
  panel: 'p-panelmenu-panel',
  header: ({ instance, item }) => [
    'p-panelmenu-header',
    {
      'p-panelmenu-header-active': instance.isItemActive(item) && !!item.items,
      'p-disabled': instance.isItemDisabled(item),
    },
  ],
  headerContent: 'p-panelmenu-header-content',
  headerLink: 'p-panelmenu-header-link',
  headerIcon: 'p-panelmenu-header-icon',
  headerLabel: 'p-panelmenu-header-label',
  contentContainer: 'p-panelmenu-content-container',
  contentWrapper: 'p-panelmenu-content-wrapper',
  content: 'p-panelmenu-content',
  rootList: 'p-panelmenu-root-list',
  item: ({ instance, processedItem }) => [
    'p-panelmenu-item',
    {
      'p-focus': instance.isItemFocused(processedItem),
      'p-disabled': instance.isItemDisabled(processedItem),
    },
  ],
  itemContent: 'p-panelmenu-item-content',
  itemLink: 'p-panelmenu-item-link',
  itemIcon: 'p-panelmenu-item-icon',
  itemLabel: 'p-panelmenu-item-label',
  submenuIcon: 'p-panelmenu-submenu-icon',
  submenu: 'p-panelmenu-submenu',
  separator: 'p-menuitem-separator',
}

const panelMenuStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'panelmenu',
  style,
  classes,
})

export default panelMenuStyle
