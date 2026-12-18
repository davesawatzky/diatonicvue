/**
 *
 * TabMenu is a navigation component that displays items as tab headers. Example below uses nested routes with TabMenu.
 *
 * [Live Demo](https://www.primevue.org/tabmenu/)
 *
 * @module tabmenustyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/tabmenu'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TabMenuClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tabmenu',
  /**
   * Class name of the tablist element
   */
  tablist = 'p-tabmenu-tablist',
  /**
   * Class name of the item element
   */
  item = 'p-tabmenu-item',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-tabmenu-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-tabmenu-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-tabmenu-item-label',
  /**
   * Class name of the inkbar element
   */
  inkbar = 'p-tabmenu-ink-bar',
}

export interface TabMenuStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TabMenuStyle.js.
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
    d_activeIndex: unknown
    disabled: (...args: unknown[]) => unknown
  }
  index: unknown
  item: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: 'p-tabmenu p-component',
  tablist: 'p-tabmenu-tablist',
  item: ({ instance, index, item }) => [
    'p-tabmenu-item',
    {
      'p-tabmenu-item-active': instance.d_activeIndex === index,
      'p-disabled': instance.disabled(item),
    },
  ],
  itemLink: 'p-tabmenu-item-link',
  itemIcon: 'p-tabmenu-item-icon',
  itemLabel: 'p-tabmenu-item-label',
  activeBar: 'p-tabmenu-active-bar',
}

const tabMenuStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'tabmenu',
  style,
  classes,
})

export default tabMenuStyle
