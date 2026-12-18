/**
 *
 * Paginator is a generic component to display content in paged format.
 *
 * [Live Demo](https://primevue.org/paginator)
 *
 * @module paginatorstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/paginator'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum PaginatorClasses {
  /**
   * Class name of the paginator element
   */
  paginator = 'p-paginator',
  /**
   * Class name of the content start element
   */
  contentStart = 'p-paginator-content-start',
  /**
   * Class name of the content end element
   */
  contentEnd = 'p-paginator-content-end',
  /**
   * Class name of the first element
   */
  first = 'p-paginator-first',
  /**
   * Class name of the first icon element
   */
  firstIcon = 'p-paginator-first-icon',
  /**
   * Class name of the prev element
   */
  prev = 'p-paginator-prev',
  /**
   * Class name of the prev icon element
   */
  prevIcon = 'p-paginator-prev-icon',
  /**
   * Class name of the next element
   */
  next = 'p-paginator-next',
  /**
   * Class name of the next icon element
   */
  nextIcon = 'p-paginator-next-icon',
  /**
   * Class name of the last element
   */
  last = 'p-paginator-last',
  /**
   * Class name of the last icon element
   */
  lastIcon = 'p-paginator-last-icon',
  /**
   * Class name of the pages element
   */
  pages = 'p-paginator-pages',
  /**
   * Class name of the page element
   */
  page = 'p-paginator-page',
  /**
   * Class name of the current element
   */
  current = 'p-paginator-current',
  /**
   * Class name of the row per page dropdown element
   */
  pcRowPerPageDropdown = 'p-paginator-rpp-dropdown',
  /**
   * Class name of the jump to page dropdown element
   */
  pcJumpToPageDropdown = 'p-paginator-jtp-dropdown',
  /**
   * Class name of the jump to page input element
   */
  pcJumpToPageInputText = 'p-paginator-jtp-input',
}

export interface PaginatorStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 9): runtime merged from PaginatorStyle.js.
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
    hasBreakpoints: (...args: unknown[]) => unknown
    $attrs: {
      disabled: unknown
    }
  }
  key: unknown
  pageLink: number
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  paginator: ({ instance, key }) => [
    'p-paginator p-component',
    {
      'p-paginator-default': !instance.hasBreakpoints(),
      [`p-paginator-${key}`]: instance.hasBreakpoints(),
    },
  ],
  content: 'p-paginator-content',
  contentStart: 'p-paginator-content-start',
  contentEnd: 'p-paginator-content-end',
  first: ({ instance }) => [
    'p-paginator-first',
    {
      'p-disabled': instance.$attrs.disabled,
    },
  ],
  firstIcon: 'p-paginator-first-icon',
  prev: ({ instance }) => [
    'p-paginator-prev',
    {
      'p-disabled': instance.$attrs.disabled,
    },
  ],
  prevIcon: 'p-paginator-prev-icon',
  next: ({ instance }) => [
    'p-paginator-next',
    {
      'p-disabled': instance.$attrs.disabled,
    },
  ],
  nextIcon: 'p-paginator-next-icon',
  last: ({ instance }) => [
    'p-paginator-last',
    {
      'p-disabled': instance.$attrs.disabled,
    },
  ],
  lastIcon: 'p-paginator-last-icon',
  pages: 'p-paginator-pages',
  page: ({ props, pageLink }) => [
    'p-paginator-page',
    {
      'p-paginator-page-selected': pageLink - 1 === props.page,
    },
  ],
  current: 'p-paginator-current',
  pcRowPerPageDropdown: 'p-paginator-rpp-dropdown',
  pcJumpToPageDropdown: 'p-paginator-jtp-dropdown',
  pcJumpToPageInputText: 'p-paginator-jtp-input',
}

const paginatorStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'paginator',
  style,
  classes,
})

export default paginatorStyle
