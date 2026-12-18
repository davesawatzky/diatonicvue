/**
 *
 * PickList is used to reorder items between different lists.
 *
 * [Live Demo](https://primevue.org/picklist)
 *
 * @module pickliststyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/picklist'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum PickListClasses {
  /**
   * Class name of the root element
   */
  root = 'p-picklist',
  /**
   * Class name of the source controls element
   */
  sourceControls = 'p-picklist-source-controls',
  /**
   * Class name of the source list container element
   */
  sourceListContainer = 'p-picklist-source-list-container',
  /**
   * Class name of the transfer controls element
   */
  transferControls = 'p-picklist-transfer-controls',
  /**
   * Class name of the target list container element
   */
  targetListContainer = 'p-picklist-target-list-container',
  /**
   * Class name of the target controls element
   */
  targetControls = 'p-picklist-target-controls',
}

export interface PickListStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from PickListStyle.js.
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
  root: 'p-picklist p-component',
  sourceControls: 'p-picklist-controls p-picklist-source-controls',
  sourceListContainer: 'p-picklist-list-container p-picklist-source-list-container',
  transferControls: 'p-picklist-controls p-picklist-transfer-controls',
  targetListContainer: 'p-picklist-list-container p-picklist-target-list-container',
  targetControls: 'p-picklist-controls p-picklist-target-controls',
}

const pickListStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'picklist',
  style,
  classes,
})

export default pickListStyle
