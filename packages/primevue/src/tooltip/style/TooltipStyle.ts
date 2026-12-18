/**
 *
 * Tooltip directive provides advisory information for a component.
 *
 * [Live Demo](https://primevue.org/tooltip)
 *
 * @module tooltipstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/tooltip'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TooltipClasses {
  /**
   * Class name of the root element
   */
  root = 'p-tooltip',
  /**
   * Class name of the arrow element
   */
  arrow = 'p-tooltip-arrow',
  /**
   * Class name of the text element
   */
  text = 'p-tooltip-text',
}

export interface TooltipStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TooltipStyle.js.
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
  root: 'p-tooltip p-component',
  arrow: 'p-tooltip-arrow',
  text: 'p-tooltip-text',
}

const tooltipStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'tooltip-directive',
  style,
  classes,
})

export default tooltipStyle
