/**
 *
 * Carousel is a content slider featuring various customization options.
 *
 * [Live Demo](https://www.primevue.org/carousel/)
 *
 * @module carouselstyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/carousel'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum CarouselClasses {
  /**
   * Class name of the root element
   */
  root = 'p-carousel',
  /**
   * Class name of the header element
   */
  header = 'p-carousel-header',
  /**
   * Class name of the content container element
   */
  contentContainer = 'p-carousel-content-container',
  /**
   * Class name of the content element
   */
  content = 'p-carousel-content',
  /**
   * Class name of the previous button element
   */
  pcPrevButton = 'p-carousel-prev-button',
  /**
   * Class name of the viewport element
   */
  viewport = 'p-carousel-viewport',
  /**
   * Class name of the item list element
   */
  itemList = 'p-carousel-item-list',
  /**
   * Class name of the item clone element
   */
  itemClone = 'p-carousel-item-clone',
  /**
   * Class name of the item element
   */
  item = 'p-carousel-item',
  /**
   * Class name of the next button element
   */
  pcNextButton = 'p-carousel-next-button',
  /**
   * Class name of the indicator list element
   */
  indicatorList = 'p-carousel-indicator-list',
  /**
   * Class name of the indicator element
   */
  indicator = 'p-carousel-indicator',
  /**
   * Class name of the indicator button element
   */
  indicatorButton = 'p-carousel-indicator-button',
  /**
   * Class name of the footer element
   */
  footer = 'p-carousel-footer',
}

export interface CarouselStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 7): runtime merged from CarouselStyle.js.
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
  instance: {
    isVertical: (...args: unknown[]) => unknown
    backwardIsDisabled: unknown
    forwardIsDisabled: unknown
    firstIndex: (...args: unknown[]) => number
    lastIndex: (...args: unknown[]) => number
    d_page: number
  }
  index: number
  value: unknown[]
  totalShiftedItems: number
  d_numVisible: number
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ instance }) => [
    'p-carousel p-component',
    {
      'p-carousel-vertical': instance.isVertical(),
      'p-carousel-horizontal': !instance.isVertical(),
    },
  ],
  header: 'p-carousel-header',
  contentContainer: 'p-carousel-content-container',
  content: 'p-carousel-content',
  pcPrevButton: ({ instance }) => [
    'p-carousel-prev-button',
    {
      'p-disabled': instance.backwardIsDisabled,
    },
  ],
  viewport: 'p-carousel-viewport',
  itemList: 'p-carousel-item-list',
  itemClone: ({ index, value, totalShiftedItems, d_numVisible }) => [
    'p-carousel-item p-carousel-item-clone',
    {
      'p-carousel-item-active': totalShiftedItems * -1 === value.length + d_numVisible,
      'p-carousel-item-start': index === 0,
      'p-carousel-item-end': value.slice(-1 * d_numVisible).length - 1 === index,
    },
  ],
  item: ({ instance, index }) => [
    'p-carousel-item',
    {
      'p-carousel-item-active': instance.firstIndex() <= index && instance.lastIndex() >= index,
      'p-carousel-item-start': instance.firstIndex() === index,
      'p-carousel-item-end': instance.lastIndex() === index,
    },
  ],
  pcNextButton: ({ instance }) => [
    'p-carousel-next-button',
    {
      'p-disabled': instance.forwardIsDisabled,
    },
  ],
  indicatorList: 'p-carousel-indicator-list',
  indicator: ({ instance, index }) => [
    'p-carousel-indicator',
    {
      'p-carousel-indicator-active': instance.d_page === index,
    },
  ],
  indicatorButton: 'p-carousel-indicator-button',
  footer: 'p-carousel-footer',
}

const carouselStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'carousel',
  style,
  classes,
})

export default carouselStyle
