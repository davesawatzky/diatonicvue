/**
 *
 * Divider is used to separate contents.
 *
 * [Live Demo](https://primevue.org/divider)
 *
 * @module dividerstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/divider'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DividerClasses {
  /**
   * Class name of the root element
   */
  root = 'p-divider',
  /**
   * Class name of the content element
   */
  content = 'p-divider-content',
}

export interface DividerStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from DividerStyle.js.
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
}

/* Position */
const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  root: ({ props }) => ({
    justifyContent: props.layout === 'horizontal'
      ? (props.align === 'center' || props.align === null
          ? 'center'
          : props.align === 'left'
            ? 'flex-start'
            : props.align === 'right'
              ? 'flex-end'
              : null)
      : null,
    alignItems: props.layout === 'vertical'
      ? (props.align === 'center' || props.align === null
          ? 'center'
          : props.align === 'top'
            ? 'flex-start'
            : props.align === 'bottom'
              ? 'flex-end'
              : null)
      : null,
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-divider p-component',
    `p-divider-${props.layout}`,
    `p-divider-${props.type}`,
    { 'p-divider-left': props.layout === 'horizontal' && (!props.align || props.align === 'left') },
    { 'p-divider-center': props.layout === 'horizontal' && props.align === 'center' },
    { 'p-divider-right': props.layout === 'horizontal' && props.align === 'right' },
    { 'p-divider-top': props.layout === 'vertical' && props.align === 'top' },
    { 'p-divider-center': props.layout === 'vertical' && (!props.align || props.align === 'center') },
    { 'p-divider-bottom': props.layout === 'vertical' && props.align === 'bottom' },
  ],
  content: 'p-divider-content',
}

const dividerStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'divider',
  style,
  classes,
  inlineStyles,
})

export default dividerStyle
