/**
 *
 * Chip represents people using icons, labels and images.
 *
 * [Live Demo](https://www.primevue.org/chip)
 *
 * @module chipstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/chip'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ChipClasses {
  /**
   * Class name of the root element
   */
  root = 'p-chip',
  /**
   * Class name of the image element
   */
  image = 'p-chip-image',
  /**
   * Class name of the icon element
   */
  icon = 'p-chip-icon',
  /**
   * Class name of the label element
   */
  label = 'p-chip-label',
  /**
   * Class name of the remove icon element
   */
  removeIcon = 'p-chip-remove-icon',
}

export interface ChipStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from ChipStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module).
 * ------------------------------------------------------------------ */

const classes = {
  root: 'p-chip p-component',
  image: 'p-chip-image',
  icon: 'p-chip-icon',
  label: 'p-chip-label',
  removeIcon: 'p-chip-remove-icon',
}

const chipStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'chip',
  style,
  classes,
})

export default chipStyle
