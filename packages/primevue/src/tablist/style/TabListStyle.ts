/**
 *
 * TabList is a helper component for Tabs component.
 *
 * [Live Demo](https://www.primevue.org/tabs/)
 *
 * @module tabliststyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TabListClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tablist',
  /**
   * Class name of the content element
   */
  content = 'p-tablist-content',
  /**
   * Class name of the tabs element
   */
  tabList = 'p-tablist-tab-list',
  /**
   * Class name of the activebar element
   */
  activeBar = 'p-tablist-active-bar',
  /**
   * Class name of the previous button element
   */
  prevButton = 'p-tablist-prev-button',
  /**
   * Class name of the next button element
   */
  nextButton = 'p-tablist-next-button',
}

export interface TabListStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TabListStyle.js.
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

const classes = {
  root: 'p-tablist',
  content: 'p-tablist-content p-tablist-viewport',
  tabList: 'p-tablist-tab-list',
  activeBar: 'p-tablist-active-bar',
  prevButton: 'p-tablist-prev-button p-tablist-nav-button',
  nextButton: 'p-tablist-next-button p-tablist-nav-button',
}

const tabListStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'tablist',
  classes,
})

export default tabListStyle
