import type { ConfirmationOptions } from 'diatonicvue/confirmationoptions'
import type { InjectionKey } from 'vue'
import { inject } from 'vue'

// Cast-only helper for the inject() overload (InjectionKey<T> | string);
// elided from the d.ts emit — the public surface keeps the inline shape.
interface UseConfirmInstance {
  require: (option: ConfirmationOptions) => void
  close: () => void
}

export const DiatonicVueConfirmSymbol: symbol = Symbol('DiatonicVueConfirm')

export function useConfirm(): {
  require: (option: ConfirmationOptions) => void
  close: () => void
} {
  const DiatonicVueConfirm = inject(DiatonicVueConfirmSymbol as InjectionKey<UseConfirmInstance>)

  if (!DiatonicVueConfirm) {
    throw new Error('No DiatonicVue Confirmation provided!')
  }

  return DiatonicVueConfirm
}
