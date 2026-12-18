/**
 *
 * InlineMessage component is useful in cases where a single message needs to be displayed related to an element such as forms. It has one property, severity of the message.
 *
 * [Live Demo](https://www.primevue.org/inlinemessage/)
 *
 * @module inlinemessagestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/inlinemessage'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum InlineMessageClasses {
  /**
   * Class name of the root element
   */
  root = 'p-inlinemessage',
  /**
   * Class name of the icon element
   */
  icon = 'p-inlinemessage-icon',
  /**
   * Class name of the text element
   */
  text = 'p-inlinemessage-text',
}

export interface InlineMessageStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from InlineMessageStyle.js.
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
    $slots: {
      default: unknown
    }
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props, instance }) => [
    `p-inlinemessage p-component p-inlinemessage-${props.severity}`,
    { 'p-inlinemessage-icon-only': !instance.$slots.default },
  ],
  icon: ({ props }) => ['p-inlinemessage-icon', props.icon],
  text: 'p-inlinemessage-text',
}

const inlineMessageStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'inlinemessage',
  style,
  classes,
})

export default inlineMessageStyle
