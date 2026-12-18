/**
 *
 * A set of Avatars can be displayed together using the AvatarGroup component.
 *
 *
 * @module avatargroupstyle
 *
 */
import type { BaseStyle } from '@diatonicvue/core/base/style'
import BaseStyleRuntime from '@diatonicvue/core/base/style'

export enum AvatarGroupClasses {
  root = 'p-avatar-group',
}

export interface AvatarGroupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from AvatarGroupStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-avatar-group p-component',
}

const avatarGroupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'avatargroup',
  classes,
})

export default avatarGroupStyle
