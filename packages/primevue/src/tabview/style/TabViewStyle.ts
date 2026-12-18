/**
 * @deprecated since v4. Use Tabs component instead.
 *
 * TabView is a container component to group content with tabs.
 *
 * [Live Demo](https://www.primevue.org/tabview/)
 *
 * @module tabview
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/tabview'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TabViewClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tabview',
  /**
   * Class name of the nav container element
   */
  navContainer = 'p-tabview-tablist-container',
  /**
   * Class name of the previous button element
   */
  prevButton = 'p-tabview-prev-button',
  /**
   * Class name of the nav content element
   */
  navContent = 'p-tabview-tablist-scroll-container',
  /**
   * Class name of the nav element
   */
  nav = 'p-tabview-tablist',
  /**
   * Class name of the tab header element
   */
  tabHeader = 'p-tabview-tablist-item',
  /**
   * Class name of the tab header action element
   */
  tabHeaderAction = 'p-tabview-tab-header',
  /**
   * Class name of the tab header title element
   */
  tabHeaderTitle = 'p-tabview-tab-title',
  /**
   * Class name of the tab content element
   */
  tabContent = 'p-tabview-panel',
  /**
   * Class name of the inkbar element
   */
  inkbar = 'p-tabview-ink-bar',
  /**
   * Class name of the next button element
   */
  nextButton = 'p-tabview-next-button',
  /**
   * Class name of the panel container element
   */
  panelContainer = 'p-tabview-panels',
}

export interface TabViewStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TabViewStyle.js.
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
    getTabProp: (...args: unknown[]) => unknown
    d_activeIndex: unknown
  }
  tab: unknown
  index: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown) | Record<string, string | ((params: ClassParams) => unknown)>> = {
  root: ({ props }) => [
    'p-tabview p-component',
    {
      'p-tabview-scrollable': props.scrollable,
    },
  ],
  navContainer: 'p-tabview-tablist-container',
  prevButton: 'p-tabview-prev-button',
  navContent: 'p-tabview-tablist-scroll-container',
  nav: 'p-tabview-tablist',
  tab: {
    header: ({ instance, tab, index }) => [
      'p-tabview-tablist-item',
      instance.getTabProp(tab, 'headerClass'),
      {
        'p-tabview-tablist-item-active': instance.d_activeIndex === index,
        'p-disabled': instance.getTabProp(tab, 'disabled'),
      },
    ],
    headerAction: 'p-tabview-tab-header',
    headerTitle: 'p-tabview-tab-title',
    content: ({ instance, tab }) => [
      'p-tabview-panel',
      instance.getTabProp(tab, 'contentClass'),
    ],
  },
  inkbar: 'p-tabview-ink-bar',
  nextButton: 'p-tabview-next-button',
  panelContainer: 'p-tabview-panels',
}

const tabViewStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'tabview',
  style,
  classes,
})

export default tabViewStyle
