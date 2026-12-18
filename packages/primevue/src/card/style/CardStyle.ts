/**
 *
 * Card is a flexible container component.
 *
 * [Live Demo](https://www.primevue.org/card/)
 *
 * @module cardstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/card'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum CardClasses {
  /**
   * Class name of the root element
   */
  root = 'p-card',
  /**
   * Class name of the header element
   */
  header = 'p-card-header',
  /**
   * Class name of the body element
   */
  body = 'p-card-body',
  /**
   * Class name of the caption element
   */
  caption = 'p-card-caption',
  /**
   * Class name of the title element
   */
  title = 'p-card-title',
  /**
   * Class name of the subtitle element
   */
  subtitle = 'p-card-subtitle',
  /**
   * Class name of the content element
   */
  content = 'p-card-content',
  /**
   * Class name of the footer element
   */
  footer = 'p-card-footer',
}

export interface CardStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from CardStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-card p-component',
  header: 'p-card-header',
  body: 'p-card-body',
  caption: 'p-card-caption',
  title: 'p-card-title',
  subtitle: 'p-card-subtitle',
  content: 'p-card-content',
  footer: 'p-card-footer',
}

const cardStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'card',
  style,
  classes,
})

export default cardStyle
