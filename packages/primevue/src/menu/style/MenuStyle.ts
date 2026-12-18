/**
 *
 * Menu is a navigation / command component that supports dynamic and static positioning.
 *
 * [Live Demo](https://www.primevue.org/menu/)
 *
 * @module menustyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/menu'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum MenuClasses {
  /**
   * Class name of the root element
   */
  root = 'p-menu',
  /**
   * Class name of the start element
   */
  start = 'p-menu-start',
  /**
   * Class name of the list element
   */
  list = 'p-menu-list',
  /**
   * Class name of the submenu item element
   */
  submenuItem = 'p-menu-submenu-item',
  /**
   * Class name of the separator element
   */
  separator = 'p-menu-separator',
  /**
   * Class name of the end element
   */
  end = 'p-menu-end',
  /**
   * Class name of the item element
   */
  item = 'p-menu-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-menu-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-menu-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-menu-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-menu-item-label',
}

export interface MenuStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from MenuStyle.js.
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
    id: unknown
    focusedOptionId: unknown
    disabled: (...args: unknown[]) => unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-menu p-component',
    {
      'p-menu-overlay': props.popup,
    },
  ],
  start: 'p-menu-start',
  list: 'p-menu-list',
  submenuLabel: 'p-menu-submenu-label',
  separator: 'p-menu-separator',
  end: 'p-menu-end',
  item: ({ instance }) => [
    'p-menu-item',
    {
      'p-focus': instance.id === instance.focusedOptionId,
      'p-disabled': instance.disabled(),
    },
  ],
  itemContent: 'p-menu-item-content',
  itemLink: 'p-menu-item-link',
  itemIcon: 'p-menu-item-icon',
  itemLabel: 'p-menu-item-label',
}

const menuStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'menu',
  style,
  classes,
})

export default menuStyle
