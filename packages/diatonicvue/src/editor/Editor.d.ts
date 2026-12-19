/**
 *
 * Editor groups a collection of contents in tabs.
 *
 *
 * @module editor
 *
 */
import type { DefineComponent, DesignToken, EmitFn, Nullable, PassThrough } from '@diatonicvue/core'
import type { ComponentHooks } from '@diatonicvue/core/basecomponent'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { VNode } from 'vue'

export type EditorPassThroughOptionType = EditorPassThroughAttributes | ((options: EditorPassThroughMethodOptions) => EditorPassThroughAttributes | string) | string | null | undefined
/**
 * Custom passthrough(pt) option method.
 */
export interface EditorPassThroughMethodOptions {
  /**
   * Defines instance.
   */
  instance: any
  /**
   * Defines valid properties.
   */
  props: EditorProps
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
 * Custom text change event.
 * @see {@link EditorEmitsOptions['text-change']}
 */
export interface EditorTextChangeEvent {
  /**
   * Current value as html.
   */
  htmlValue: string
  /**
   * Current value as text.
   */
  textValue: string
  /**
   * Representation of the change.
   */
  delta: unknown
  /**
   * Source of change. Will be either 'user' or 'api'.
   */
  source: string
  /**
   * Text editor instance.
   */
  instance: unknown
}
/**
 * Custom selection change event.
 * @see {@link EditorEmitsOptions['selection-change']}
 */
export interface EditorSelectionChangeEvent {
  /**
   * Current value as html.
   */
  htmlValue: string
  /**
   * Current value as text.
   */
  textValue: string
  /**
   * Representation of the selection boundaries.
   */
  range: unknown
  /**
   * Representation of the previous selection boundaries.
   */
  oldRange: unknown
  /**
   * Source of change. Will be either 'user' or 'api'.
   */
  source: string
  /**
   * Text editor instance.
   */
  instance: unknown
}
/**
 * Custom load event.
 * @see {@link EditorEmitsOptions.load}
 */
export interface EditorLoadEvent {
  /**
   * Text editor instance.
   */
  instance: unknown
}
/**
 * Custom passthrough(pt) options.
 * @see {@link EditorProps.pt}
 */
export interface EditorPassThroughOptions {
  /**
   * Used to pass attributes to the root's DOM element.
   */
  root?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the toolbar's DOM element.
   */
  toolbar?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the formats' DOM element.
   */
  formats?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the header's DOM element.
   */
  header?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the option's DOM element.
   */
  option?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the bold's DOM element.
   */
  bold?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the italic's DOM element.
   */
  italic?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the underline's DOM element.
   */
  underline?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the color's DOM element.
   */
  color?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the background's DOM element.
   */
  background?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the list's DOM element.
   */
  list?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the select's DOM element.
   */
  select?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the link's DOM element.
   */
  link?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the image's DOM element.
   */
  image?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the code block's DOM element.
   */
  codeBlock?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the clean's DOM element.
   */
  clean?: EditorPassThroughOptionType
  /**
   * Used to pass attributes to the content's DOM element.
   */
  content?: EditorPassThroughOptionType
  /**
   * Used to manage all lifecycle hooks.
   * @see {@link BaseComponent.ComponentHooks}
   */
  hooks?: ComponentHooks
}
/**
 * Custom passthrough attributes for each DOM elements
 */
export interface EditorPassThroughAttributes {
  [key: string]: any
}
/**
 * Defines valid properties in Editor component.
 */
export interface EditorProps {
  /**
   * Value of the content.
   * @defaultValue undefined
   */
  modelValue?: string | undefined
  /**
   * The default value for the input when not controlled by `modelValue`.
   * @defaultValue undefined
   */
  defaultValue?: Nullable<string>
  /**
   * The name attribute for the element, typically used in form submissions.
   * @defaultValue undefined
   */
  name?: string | undefined
  /**
   * Placeholder text to show when editor is empty.
   * @defaultValue undefined
   */
  placeholder?: string | undefined
  /**
   * Whether to instantiate the editor to readonly mode.
   * @defaultValue false
   */
  readonly?: boolean | undefined
  /**
   * When present, it specifies that the component should have invalid state style.
   * @defaultValue false
   */
  invalid?: boolean | undefined
  /**
   * When present, it specifies that the component should be disabled.
   * @defaultValue false
   */
  disabled?: boolean | undefined
  /**
   * Whitelist of formats to display, see [here](https://quilljs.com/docs/formats/) for available options.
   * @defaultValue undefined
   */
  formats?: string[]
  /**
   * Inline style of the container.
   * @defaultValue undefined
   */
  editorStyle?: string | object | undefined | null
  /**
   * Modules configuration, see [here](https://quilljs.com/docs/modules/) for available options.
   * @defaultValue undefined
   */
  modules?: unknown
  /**
   * Form control object, typically used for handling validation and form state.
   * @defaultValue undefined
   */
  formControl?: Record<string, any> | undefined
  /**
   * It generates scoped CSS variables using design tokens for the component.
   * @defaultValue undefined
   */
  dt?: DesignToken<any>
  /**
   * Used to pass attributes to DOM elements inside the component.
   * @type {EditorPassThroughOptions}
   * @defaultValue undefined
   */
  pt?: PassThrough<EditorPassThroughOptions>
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
 * Defines valid slots in Editor slots.
 */
export interface EditorSlots {
  /**
   * Custom toolbar template.
   */
  toolbar: () => VNode[]
}
/**
 * Defines valid emits in Editor component.
 */
export interface EditorEmitsOptions {
  /**
   * Emitted when the value changes.
   * @param {string} value - New value.
   */
  'update:modelValue': (value: string) => void
  /**
   * Emitted when the value changes in uncontrolled mode.
   * @param {string} value - New value.
   */
  'value-change': (value: string) => void
  /**
   * Callback to invoke when text of editor changes.
   * @param {EditorTextChangeEvent} event - Custom text change event.
   */
  'text-change': (event: EditorTextChangeEvent) => void
  /**
   * Callback to invoke when selection of the text changes.
   * @param {EditorSelectionChangeEvent} event - Custom selection change event.
   */
  'selection-change': (event: EditorSelectionChangeEvent) => void
  /**
   * Callback to invoke when the quill modules are loaded.
   * @param {EditorLoadEvent} event - Custom load event.
   */
  'load': (event: EditorLoadEvent) => void
}
export type EditorEmits = EmitFn<EditorEmitsOptions>

/**
 * **DiatonicVue - Editor**
 *
 * _Editor groups a collection of contents in tabs._
 *
 * --- ---
 *
 * @group Component
 *
 */
declare const Editor: DefineComponent<EditorProps, EditorSlots, EditorEmits>

declare module 'vue' {
  export interface GlobalComponents {
    Editor: DefineComponent<EditorProps, EditorSlots, EditorEmits>
  }
}

export default Editor
