/**
 *
 * Breadcrumb provides contextual information about page hierarchy.
 *
 * [Live Demo](https://www.primevue.org/breadcrumb/)
 *
 * @module breadcrumbstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/breadcrumb'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum BreadcrumbClasses {
  /**
   * Class name of the root element
   */
  root = 'p-breadcrumb',
  /**
   * Class name of the list element
   */
  list = 'p-breadcrumb-list',
  /**
   * Class name of the home item element
   */
  homeItem = 'p-breadcrumb-home-item',
  /**
   * Class name of the separator element
   */
  separator = 'p-breadcrumb-separator',
  /**
   * Class name of the separator icon element
   */
  separatorIcon = 'p-breadcrumb-separator-icon',
  /**
   * Class name of the item element
   */
  item = 'p-breadcrumb-item',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-breadcrumb-item-link',
  /**
   * Class name of the item icon element
   */
  itemIcon = 'p-breadcrumb-item-icon',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-breadcrumb-item-label',
}

export interface BreadcrumbStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from BreadcrumbStyle.js.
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
    disabled: (...args: unknown[]) => unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: 'p-breadcrumb p-component',
  list: 'p-breadcrumb-list',
  homeItem: 'p-breadcrumb-home-item',
  separator: 'p-breadcrumb-separator',
  separatorIcon: 'p-breadcrumb-separator-icon',
  item: ({ instance }) => [
    'p-breadcrumb-item',
    {
      'p-disabled': instance.disabled(),
    },
  ],
  itemLink: 'p-breadcrumb-item-link',
  itemIcon: 'p-breadcrumb-item-icon',
  itemLabel: 'p-breadcrumb-item-label',
}

const breadcrumbStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'breadcrumb',
  style,
  classes,
})

export default breadcrumbStyle
