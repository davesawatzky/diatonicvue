/**
 *
 * DataView displays data in grid or list layout with pagination and sorting features.
 *
 * [Live Demo](https://www.primevue.org/dataview/)
 *
 * @module dataviewstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/dataview'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum DataViewClasses {
  /**
   * Class name of the root element
   */
  root = 'p-dataview',
  /**
   * Class name of the header element
   */
  header = 'p-dataview-header',
  /**
   * Class name of the paginator element
   */
  pcPaginator = 'p-dataview-paginator-[position]',
  /**
   * Class name of the content element
   */
  content = 'p-dataview-content',
  /**
   * Class name of the empty message element
   */
  emptyMessage = 'p-dataview-empty-message', // TODO: remove?
  /**
   * Class name of the footer element
   */
  footer = 'p-dataview-footer',
}

export interface DataViewStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from DataViewStyle.js.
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
  position: unknown
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-dataview p-component',
    {
      'p-dataview-list': props.layout === 'list',
      'p-dataview-grid': props.layout === 'grid',
    },
  ],
  header: 'p-dataview-header',
  pcPaginator: ({ position }) => `p-dataview-paginator-${position}`,
  content: 'p-dataview-content',
  emptyMessage: 'p-dataview-empty-message', // TODO: remove?
  footer: 'p-dataview-footer',
}

const dataViewStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'dataview',
  style,
  classes,
})

export default dataViewStyle
