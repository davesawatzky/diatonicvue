/**
 *
 * Dock is a navigation component consisting of menuitems.
 *
 * [Live Demo](https://www.primevue.org/dock/)
 *
 * @module dockstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/dock'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DockClasses {
  /**
   * Class name of the root element
   */
  root = 'p-dock',
  /**
   * Class name of the list container element
   */
  listContainer = 'p-dock-list-container',
  /**
   * Class name of the list element
   */
  list = 'p-dock-list',
  /**
   * Class name of the item element
   */
  item = 'p-dock-item',
  /**
   * Class name of the item content element
   */
  itemContent = 'p-dock-item-content',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-dock-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-dock-item-icon',
}

export interface DockStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from DockStyle.js.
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
    disabled: (...args: unknown[]) => unknown
  }
  processedItem: unknown
  id: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    'p-dock p-component',
    `p-dock-${props.position}`,
    {
      'p-dock-mobile': instance.queryMatches,
    },
  ],
  listContainer: 'p-dock-list-container',
  list: 'p-dock-list',
  item: ({ instance, processedItem, id }) => [
    'p-dock-item',
    {
      'p-focus': instance.isItemActive(id),
      'p-disabled': instance.disabled(processedItem),
    },
  ],
  itemContent: 'p-dock-item-content',
  itemLink: 'p-dock-item-link',
  itemIcon: 'p-dock-item-icon',
}

const dockStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'dock',
  style,
  classes,
})

export default dockStyle
