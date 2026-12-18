/**
 *
 * Displays an image with preview and tranformation options. For multiple image, see Galleria.
 *
 * [Live Demo](https://www.primevue.org/image/)
 *
 * @module imagestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/image'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum ImageClasses {
  /**
   * Class name of the root element
   */
  root = 'p-image',
  /**
   * Class name of the preview mask element
   */
  previewMask = 'p-image-preview-mask',
  /**
   * Class name of the preview icon element
   */
  previewIcon = 'p-image-preview-icon',
  /**
   * Class name of the mask element
   */
  mask = 'p-image-mask',
  /**
   * Class name of the toolbar element
   */
  toolbar = 'p-image-toolbar',
  /**
   * Class name of the rotate right button element
   */
  rotateRightButton = 'p-image-rotate-right-button',
  /**
   * Class name of the rotate left button element
   */
  rotateLeftButton = 'p-image-rotate-left-button',
  /**
   * Class name of the zoom out button element
   */
  zoomOutButton = 'p-image-zoom-out-button',
  /**
   * Class name of the zoom in button element
   */
  zoomInButton = 'p-image-zoom-in-button',
  /**
   * Class name of the close button element
   */
  closeButton = 'p-image-close-button',
  /**
   * Class name of the original element
   */
  original = 'p-image-original',
}

export interface ImageStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 8): runtime merged from ImageStyle.js.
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
    isZoomOutDisabled: unknown
    isZoomInDisabled: unknown
  }
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => [
    'p-image p-component',
    {
      'p-image-preview': props.preview,
    },
  ],
  previewMask: 'p-image-preview-mask',
  previewIcon: 'p-image-preview-icon',
  mask: 'p-image-mask p-overlay-mask p-overlay-mask-enter-active',
  toolbar: 'p-image-toolbar',
  rotateRightButton: 'p-image-action p-image-rotate-right-button',
  rotateLeftButton: 'p-image-action p-image-rotate-left-button',
  zoomOutButton: ({ instance }) => [
    'p-image-action p-image-zoom-out-button',
    {
      'p-disabled': instance.isZoomOutDisabled,
    },
  ],
  zoomInButton: ({ instance }) => [
    'p-image-action p-image-zoom-in-button',
    {
      'p-disabled': instance.isZoomInDisabled,
    },
  ],
  closeButton: 'p-image-action p-image-close-button',
  original: 'p-image-original',
}

const imageStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'image',
  style,
  classes,
})

export default imageStyle
