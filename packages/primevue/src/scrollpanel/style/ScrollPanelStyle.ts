/**
 *
 * ScrollPanel is a cross browser, lightweight and themable alternative to native browser scrollbar.
 *
 * [Live Demo](https://www.primevue.org/scrollpanel/)
 *
 * @module scrollpanelstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/scrollpanel'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ScrollPanelClasses {
  /**
   * Class name of the root element
   */
  root = 'p-scrollpanel',
  /**
   * Class name of the content container element
   */
  contentContainer = 'p-scrollpanel-content-container',
  /**
   * Class name of the content element
   */
  content = 'p-scrollpanel-content',
  /**
   * Class name of the bar x element
   */
  barX = 'p-scrollpanel-bar-x',
  /**
   * Class name of the bar y element
   */
  barY = 'p-scrollpanel-bar-y',
}

export interface ScrollPanelStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from ScrollPanelStyle.js.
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
  root: 'p-scrollpanel p-component',
  contentContainer: 'p-scrollpanel-content-container',
  content: 'p-scrollpanel-content',
  barX: 'p-scrollpanel-bar p-scrollpanel-bar-x',
  barY: 'p-scrollpanel-bar p-scrollpanel-bar-y',
}

const scrollPanelStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'scrollpanel',
  style,
  classes,
})

export default scrollPanelStyle
