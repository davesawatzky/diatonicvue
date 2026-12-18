/**
 *
 * MeterGroup is a group of process status indicators.
 *
 * [Live Demo](https://primevue.org/metergroup)
 *
 * @module metergroupstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/metergroup'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum MeterGroupClasses {
  /**
   * Class name of the root element
   */
  root = 'p-metergroup',
  /**
   * Class name of the meters element
   */
  meters = 'p-metergroup-meters',
  /**
   * Class name of the meter element
   */
  meter = 'p-metergroup-meter',
  /**
   * Class name of the label list element
   */
  labelList = 'p-metergroup-label-list',
  /**
   * Class name of the label element
   */
  label = 'p-metergroup-label',
  /**
   * Class name of the label icon element
   */
  labelIcon = 'p-metergroup-label-icon',
  /**
   * Class name of the label marker element
   */
  labelMarker = 'p-metergroup-label-marker',
  /**
   * Class name of the label text element
   */
  labelText = 'p-metergroup-label-text',
}

export interface MeterGroupStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from MeterGroupStyle.js.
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
    'p-metergroup p-component',
    {
      'p-metergroup-horizontal': props.orientation === 'horizontal',
      'p-metergroup-vertical': props.orientation === 'vertical',
    },
  ],
  meters: 'p-metergroup-meters',
  meter: 'p-metergroup-meter',
  labelList: ({ props }) => [
    'p-metergroup-label-list',
    {
      'p-metergroup-label-list-vertical': props.labelOrientation === 'vertical',
      'p-metergroup-label-list-horizontal': props.labelOrientation === 'horizontal',
    },
  ],
  label: 'p-metergroup-label',
  labelIcon: 'p-metergroup-label-icon',
  labelMarker: 'p-metergroup-label-marker',
  labelText: 'p-metergroup-label-text',
}

const meterGroupStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'metergroup',
  style,
  classes,
})

export default meterGroupStyle
