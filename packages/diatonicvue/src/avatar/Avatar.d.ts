/**
 *
 * Avatar represents people using icons, labels and images.
 *
 *
 * @module avatar
 */
import type { DefineComponent, DesignToken, EmitFn, HintedString, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type AvatarPassThroughOptionType = AvatarPassThroughAttributes | ((options: AvatarPassThroughMethodOptions) => AvatarPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface AvatarPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: AvatarProps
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
 * Custom passthrough attributes for each DOM elements
 */
export interface AvatarPassThroughAttributes {
  [key: string]: any
}
/**
 * Custom passthrough(pt) options.
 * @see {@link AvatarProps.pt}
 */
export interface AvatarPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: AvatarPassThroughOptionType
  /**
   * Used to pass attributes to the label's DOM element.
   */
  label?: AvatarPassThroughOptionType
  /**
   * Used to pass attributes to the icon's DOM element.
   */
  icon?: AvatarPassThroughOptionType
  /**
   * Used to pass attributes to the image's DOM element.
   */
  image?: AvatarPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Defines valid properties in Avatar component.
 */
export interface AvatarProps {
  /**
   * Defines the text to display.
   * @defaultValue null
   */
  label?: string | undefined | null
  /**
   * Defines the icon to display.
   * @defaultValue null
   */
  icon?: string | undefined | null
  /**
   * Defines the image to display.
   * @defaultValue null
   */
  image?: string | undefined | null
  /**
   * Size of the element.
   * @defaultValue normal
   */
  size?: HintedString<'normal' | 'large' | 'xlarge'> | undefined
  /**
   * Shape of the element.
   * @defaultValue square
   */
  shape?: HintedString<'square' | 'circle'> | undefined
  /**
   * Establishes a string value that labels the component.
   * @defaultValue null
   */
  ariaLabel?: string | undefined | null
  /**
   * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
   * @defaultValue null
   */
  ariaLabelledby?: string | undefined | null
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {AvatarPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<AvatarPassThroughOptions>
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
 * Defines valid slots in Avatar component.
 */
export interface AvatarSlots {
  /**
   * Content can easily be customized with the default slot instead of using the built-in modes.
   */
  default: () => VNode[]
  /**
   * Custom icon template.
   */
  icon: () => VNode[]
}
/**
 * Defines valid emits in Avatar component.
 */
export interface AvatarEmitsOptions {
  /**
   * Triggered when an error occurs while loading an image file.
   */
  error: (event: Event) => void
}
export type AvatarEmits = EmitFn<AvatarEmitsOptions>

/**
 * **DiatonicVue - Avatar**
 *
 * _Avatar represents people using icons, labels and images._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Avatar: DefineComponent<AvatarProps, AvatarSlots, AvatarEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Avatar: DefineComponent<AvatarProps, AvatarSlots, AvatarEmits>
  }
}

export default Avatar
