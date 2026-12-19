/**
 *
 * Displays an image with preview and tranformation options. For multiple image, see Galleria.
 *
 *
 * @module image
 *
 */
import type { DefineComponent, DesignToken, EmitFn, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { CSSProperties, TransitionProps, VNode } from 'vue'

export type ImagePassThroughOptionType = ImagePassThroughAttributes | ((options: ImagePassThroughMethodOptions) => ImagePassThroughAttributes | string) | string | null | undefined
export type ImagePassThroughTransitionType = TransitionProps | ((options: ImagePassThroughMethodOptions) => TransitionProps) | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface ImagePassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * ˆ
   * Defines valid properties.
   */
  props: ImageProps
  /**
   * Defines current inline state.
   */
  state: ImageState
  /**
   * Defines valid attributes.
   */
  attrs: Record<string, any>
  /**
   * Defines parent options.
   */
  parent: any
  /**
   * Defines passthrough(pt) options in global config.
   */
  global: object | undefined
}
/**
 * Custom passthrough(pt) options.
 * @see {@link ImageProps.pt}
 */
export interface ImagePassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the image's DOM element.
   */
  image?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the preview mask's DOM element.
   */
  previewMask?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the  preview icon's DOM element.
   */
  previewIcon?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the mask's DOM element.
   */
  mask?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the toolbar's DOM element.
   */
  toolbar?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the rotate right button's DOM element.
   */
  rotateRightButton?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the rotate right icon's DOM element.
   */
  rotateRightIcon?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the rotate left button's DOM element.
   */
  rotateLeftButton?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the rotate left icon's DOM element.
   */
  rotateLeftIcon?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the zoom out button's DOM element.
   */
  zoomOutButton?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the zoom out icon's DOM element.
   */
  zoomOutIcon?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the zoom in button's DOM element.
   */
  zoomInButton?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the zoom in icon's DOM element.
   */
  zoomInIcon?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the close button's DOM element.
   */
  closeButton?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the close icon's DOM element.
   */
  closeIcon?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the original container's DOM element.
   */
  originalContainer?: ImagePassThroughOptionType
  /**
   * Used to pass attributes to the original's DOM element.
   */
  original?: ImagePassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
  /**
   * Used to control Vue Transition API.
   */
  transition?: ImagePassThroughTransitionType
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface ImagePassThroughAttributes {
  [key: string]: any
}
/**
 * Defines current inline state in Image component.
 */
export interface ImageState {
  /**
   * Mask visible state as a boolean.
   * @defaultValue false
   */
  maskVisible: boolean
  /**
   * Preview visible state as a boolean.
   * @defaultValue false
   */
  previewVisible: boolean
  /**
   * Rotate state as a number.
   * @defaultValue 0
   */
  rotate: number
  /**
   * Scale state as a boolean.
   * @defaultValue 1
   */
  scale: number
}
/**
 * Defines valid properties in Image component.
 */
export interface ImageProps {
  /**
   * Image url.
   */
  src?: string | undefined
  /**
   * Controls the preview functionality.
   * @defaultValue false
   */
  preview?: boolean | undefined
  /**
   * Style class of the root element.
   * @defaultValue null
   */
  class?: any
  /**
   * Inline style of the root element.
   * @defaultValue null
   */
  style?: any
  /**
   * Inline style of the image element.
   * @defaultValue null
   */
  imageStyle?: any
  /**
   * Style class of the image element.
   * @defaultValue null
   */
  imageClass?: any
  /**
   * Used to pass all properties of the HTMLButtonElement to the preview button.
   * @defaultValue null
   */
  previewButtonProps?: Record<string, unknown>
  /**
   * Custom indicator icon.
   * @deprecated since v4.0. Use 'previewIcon' prop instead.
   * @defaultValue undefined
   */
  indicatorIcon?: string | undefined
  /**
   * Custom indicator icon.
   * @defaultValue undefined
   */
  previewIcon?: string | undefined
  /**
   * Disable the zoom-in button
   * @defaultValue false
   */
  zoomInDisabled?: boolean | undefined
  /**
   * Disable the zoom-out button
   * @defaultValue false
   */
  zoomOutDisabled?: boolean | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {ImagePassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<ImagePassThroughOptions>
  /**
   * Used to configure passthrough(pt) options of the component.
   * @type {PassThroughOptions}
   * @defaultValue undefined
   */
  ptOptions?: PassThroughOptions
  /**
   * When enabled, it removes component related styles in the core.
   * @defaultValue false
   */
  unstyled?: boolean
}
/**
 * Defines valid slots in Image slots.
 */
export interface ImageSlots {
  /**
   * Custom indicator template.
   */
  previewicon: () => VNode[]
  /**
   * @deprecated since v4.0. Use 'previewicon' slot instead.
   * Custom indicator template.
   */
  indicatoricon: () => VNode[]
  /**
   * Custom refresh template.
   */
  refresh: () => VNode[]
  /**
   * Custom undo template.
   */
  undo: () => VNode[]
  /**
   * Custom zoomout template.
   */
  zoomout: () => VNode[]
  /**
   * Custom zoomin template.
   */
  zoomin: () => VNode[]
  /**
   * Custom close template.
   */
  close: () => VNode[]
  /**
   * Custom image template.
   * @param {object} scope - image slot's params.
   * @param scope.class - Style class of the image element.
   * @param scope.style - Style of the image element.
   * @param scope.errorCallback - Preview click function.
   */
  image: (scope: {
    /**
     * Style class of the image element.
     */
    class: string
    /**
     * Style of the image element.
     */
    style: CSSProperties
    /**
     * Preview click function.
     */
    errorCallback: () => void
  }) => VNode[]
  /**
   * @deprecated since v4.0. use 'original' slot instead.
   * Custom preview template.
   * @param {object} scope - preview slot's params.
   * @param scope.class - Style class of the preview image element.
   * @param scope.style - Style of the preview image element.
   * @param scope.previewCallback - Preview click function.
   */
  preview: (scope: {
    /**
     * Style class of the preview image element.
     */
    class: string
    /**
     * Style of the preview image element.
     */
    style: CSSProperties
    /**
     * Preview click function.
     */
    previewCallback: () => void
  }) => VNode[]
  /**
   * Custom original template.
   * @param {object} scope - original slot's params.
   * @param scope.class - Style class of the original image element.
   * @param scope.style - Style of the original image element.
   * @param scope.previewCallback - Preview click function.
   */
  original: (scope: {
    /**
     * Style class of the original image element.
     */
    class: string
    /**
     * Style of the original image element.
     */
    style: CSSProperties
    /**
     * Preview click function.
     */
    previewCallback: () => void
  }) => VNode[]
}
export interface ImageEmitsOptions {
  /**
   * Triggered when the preview overlay is shown.
   */
  show: () => void
  /**
   * Triggered when the preview overlay is hidden.
   */
  hide: () => void
  /**
   * Triggered when an error occurs while loading an image file.
   */
  error: () => void
}
export type ImageEmits = EmitFn<ImageEmitsOptions>
export interface ImageMethods {
}

/**
 * **DiatonicVue - Image**
 *
 * _Displays an image with preview and tranformation options. For multiple image, see Galleria._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Image: DefineComponent<ImageProps, ImageSlots, ImageEmits, ImageMethods>

declare module 'vue' {
  export interface GlobalComponents {
    Image: DefineComponent<ImageProps, ImageSlots, ImageEmits, ImageMethods>
  }
}

export default Image
