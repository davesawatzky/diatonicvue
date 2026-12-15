/**
 *
 * DynamicDialogs can be created dynamically with any component as the content using a DialogService.
 *
 * [Live Demo](https://primevue.org/dynamicdialog)
 *
 * @module dynamicdialog
 *
 */
import type { EmitFn } from '@primevue/core'

/**
 * Defines valid properties in DynamicDialog component.
 */
export interface DynamicDialogProps {
  /**
   * When enabled, it removes component related styles in the core.
   * @defaultValue false
   */
  unstyled?: boolean
}

/**
 * Defines valid slots in DynamicDialog component.
 */
export interface DynamicDialogSlots {}

/**
 * Defines valid emits in DynamicDialog component.
 */
export interface DynamicDialogEmitsOptions {}

export type DynamicDialogEmits = EmitFn<DynamicDialogEmitsOptions>
