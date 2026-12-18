/**
 *
 * When pressed, a floating action button can display multiple primary actions that can be performed on a page.
 *
 * [Live Demo](https://www.primevue.org/speeddial/)
 *
 * @module speeddialstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/speeddial'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SpeedDialClasses {
  /**
   * Class name of the root element
   */
  root = 'p-speeddial',
  /**
   * Class name of the button element
   */
  pcButton = 'p-speeddial-button',
  /**
   * Class name of the list element
   */
  list = 'p-speeddial-list',
  /**
   * Class name of the item element
   */
  item = 'p-speeddial-item',
  /**
   * Class name of the action element
   */
  action = 'p-speeddial-action',
  /**
   * Class name of the action icon element
   */
  actionIcon = 'p-speeddial-action-icon',
  /**
   * Class name of the mask element
   */
  mask = 'p-speeddial-mask',
}

export interface SpeedDialStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from SpeedDialStyle.js.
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
    d_visible: unknown
  }
  item: {
    disabled?: unknown
  }
}

/* Direction */
const inlineStyles: Record<string, (params: ClassParams) => unknown> = {
  root: ({ props }) => ({
    alignItems: (props.direction === 'up' || props.direction === 'down') && 'center',
    justifyContent: (props.direction === 'left' || props.direction === 'right') && 'center',
    flexDirection: props.direction === 'up'
      ? 'column-reverse'
      : props.direction === 'down'
        ? 'column'
        : props.direction === 'left'
          ? 'row-reverse'
          : props.direction === 'right'
            ? 'row'
            : null,
  }),
  list: ({ props }) => ({
    flexDirection: props.direction === 'up'
      ? 'column-reverse'
      : props.direction === 'down'
        ? 'column'
        : props.direction === 'left'
          ? 'row-reverse'
          : props.direction === 'right'
            ? 'row'
            : null,
  }),
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance, props }) => [
    `p-speeddial p-component p-speeddial-${props.type}`,
    {
      [`p-speeddial-direction-${props.direction}`]: props.type !== 'circle',
      'p-speeddial-open': instance.d_visible,
      'p-disabled': props.disabled,
    },
  ],
  pcButton: ({ props }) => [
    'p-speeddial-button',
    {
      'p-speeddial-rotate': props.rotateAnimation && !props.hideIcon,
    },
  ],
  list: 'p-speeddial-list',
  item: ({ item }) => [
    'p-speeddial-item',
    {
      'p-disabled': item && (typeof item.disabled === 'function'
        ? item.disabled()
        : item.disabled),
    },
  ],
  action: 'p-speeddial-action',
  actionIcon: 'p-speeddial-action-icon',
  mask: 'p-speeddial-mask p-overlay-mask',
}

const speedDialStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'speeddial',
  style,
  classes,
  inlineStyles,
})

export default speedDialStyle
