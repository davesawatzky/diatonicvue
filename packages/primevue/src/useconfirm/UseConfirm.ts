import type { ConfirmationOptions } from 'primevue/confirmationoptions'
import type { InjectionKey } from 'vue'
import { inject } from 'vue'

// Cast-only helper for the inject() overload (InjectionKey<T> | string);
// elided from the d.ts emit — the public surface keeps the inline shape.
interface UseConfirmInstance {
  require: (option: ConfirmationOptions) => void
  close: () => void
}

export const PrimeVueConfirmSymbol: symbol = Symbol('PrimeVueConfirm')

export function useConfirm(): {
  require: (option: ConfirmationOptions) => void
  close: () => void
} {
  const PrimeVueConfirm = inject(PrimeVueConfirmSymbol as InjectionKey<UseConfirmInstance>)

  if (!PrimeVueConfirm) {
    throw new Error('No PrimeVue Confirmation provided!')
  }

  return PrimeVueConfirm
}
