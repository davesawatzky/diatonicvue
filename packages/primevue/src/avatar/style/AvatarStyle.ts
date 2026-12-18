/**
 *
 * Avatar represents people using icons, labels and images.
 *
 * - [Live Demo](https://primevue.org/avatar)
 *
 * @module avatarstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/avatar'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum AvatarClasses {
  /**
   * Class name of the root element
   */
  root = 'p-avatar',
  /**
   * Class name of the label element
   */
  label = 'p-avatar-label',
  /**
   * Class name of the icon element
   */
  icon = 'p-avatar-icon',
}

export interface AvatarStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from AvatarStyle.js.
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

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-avatar p-component',
    {
      'p-avatar-image': props.image != null,
      'p-avatar-circle': props.shape === 'circle',
      'p-avatar-lg': props.size === 'large',
      'p-avatar-xl': props.size === 'xlarge',
    },
  ],
  label: 'p-avatar-label',
  icon: 'p-avatar-icon',
}

const avatarStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'avatar',
  style,
  classes,
})

export default avatarStyle
