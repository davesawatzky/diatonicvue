/**
 *
 * Steps components is an indicator for the steps in a wizard workflow. Example below uses nested routes with Steps.
 *
 * [Live Demo](https://www.primevue.org/steps/)
 *
 * @module stepsstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/steps'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum StepsClasses {
  /**
   * Class name of the root element
   */
  root = 'p-steps',
  /**
   * Class name of the list element
   */
  list = 'p-steps-list',
  /**
   * Class name of the item element
   */
  item = 'p-steps-item',
  /**
   * Class name of the item link element
   */
  itemLink = 'p-steps-item-link',
  /**
   * Class name of the item number element
   */
  itemNumber = 'p-steps-item-number',
  /**
   * Class name of the item label element
   */
  itemLabel = 'p-steps-item-label',
}

export interface StepsStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from StepsStyle.js.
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
    isActive: (...args: unknown[]) => unknown
    isItemDisabled: (...args: unknown[]) => unknown
  }
  item: unknown
  index: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-steps p-component',
    { 'p-readonly': props.readonly },
  ],
  list: 'p-steps-list',
  item: ({ instance, item, index }) => [
    'p-steps-item',
    {
      'p-steps-item-active': instance.isActive(index),
      'p-disabled': instance.isItemDisabled(item, index),
    },
  ],
  itemLink: 'p-steps-item-link',
  itemNumber: 'p-steps-item-number',
  itemLabel: 'p-steps-item-label',
}

const stepsStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'steps',
  style,
  classes,
})

export default stepsStyle
