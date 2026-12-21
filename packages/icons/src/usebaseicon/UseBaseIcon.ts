import type { UseBaseComponentOptions, UseBaseComponentReturn } from '@diatonicvue/core/usebase'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import BaseIconStyle from '@diatonicvue/icons/baseicon/style'
import { isEmpty } from 'diatonicuix/utils/object'
import { provide } from 'vue'

/**
 * Base prop surface for components extending BaseIcon.
 * `<script setup>` has no props inheritance, so converted components must
 * spread these into their own `defineProps` (plus `defineOptions({ name })` —
 * the SFC compiler only sets `__name`, while PT resolution reads `type.name`).
 */
export const baseIconProps = {
  ...baseComponentProps,
  label: {
    type: String,
    default: undefined,
  },
  spin: {
    type: Boolean,
    default: false,
  },
}

export interface UseBaseIconOptions extends UseBaseComponentOptions {}

export interface UseBaseIconReturn extends UseBaseComponentReturn {
  // methods
  pti: () => Record<string, any>
}

/**
 * Composition API equivalent of the Options API `BaseIcon.vue` base
 * (label/spin props, `$pcIcon`/`$parentInstance` provide topology, `pti()`).
 * Must be called synchronously inside `setup()`.
 *
 * Unlike the converted diatonicvue families (which provide their component-specific
 * keys manually after `useBaseComponent`), this composable provides
 * `$pcIcon` + `$parentInstance` itself via the host facade — every consumer is
 * an icon needing exactly this topology — so an icon component only needs:
 *
 * ```ts
 * const { pti } = useBaseIcon(props)
 * ```
 */
export function useBaseIcon(props: Record<string, any>, options: UseBaseIconOptions = {}): UseBaseIconReturn {
  const base = useBaseComponent(props, { style: BaseIconStyle, ...options })

  // Provide topology mirror — BaseIcon.vue provided `$pcIcon`/`$parentInstance`
  provide('$pcIcon', base.hostInstance)
  provide('$parentInstance', base.hostInstance)

  // pti() — byte-identical output to the Options API `BaseIcon.vue` method
  const pti = () => {
    const isLabelEmpty = isEmpty(props.label)

    return {
      ...(!base.isUnstyled.value && {
        class: [
          'p-icon',
          {
            'p-icon-spin': props.spin,
          },
        ],
      }),
      'role': !isLabelEmpty
        ? 'img'
        : undefined,
      'aria-label': !isLabelEmpty
        ? props.label
        : undefined,
      'aria-hidden': isLabelEmpty,
    }
  }

  return {
    ...base,
    pti,
  }
}
