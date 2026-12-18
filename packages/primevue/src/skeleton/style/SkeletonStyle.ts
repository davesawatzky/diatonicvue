/**
 *
 * Skeleton is a placeholder to display instead of the actual content.
 *
 * [Live Demo](https://www.primevue.org/skeleton/)
 *
 * @module skeletonstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/skeleton'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum SkeletonClasses {
  /**
   * Class name of the root element
   */
  root = 'p-skeleton',
}

export interface SkeletonStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from SkeletonStyle.js.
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

const inlineStyles = {
  root: { position: 'relative' },
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-skeleton p-component',
    {
      'p-skeleton-circle': props.shape === 'circle',
      'p-skeleton-animation-none': props.animation === 'none',
    },
  ],
}

const skeletonStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'skeleton',
  style,
  classes,
  inlineStyles,
})

export default skeletonStyle
