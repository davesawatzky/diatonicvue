import type { DefineComponent, EmitFn } from '@diatonicvue/core'

export interface IconProps {
  label?: string | undefined
  spin?: boolean
}

export interface IconSlots {}

export interface IconEmitsOptions {}

export type IconEmits = EmitFn<IconEmitsOptions>

export declare const Icon: DefineComponent<IconProps, IconSlots, IconEmits>
