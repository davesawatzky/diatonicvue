import type { ToastServiceMethods } from 'primevue/toastservice'
import type { InjectionKey } from 'vue'
import { inject } from 'vue'

// Cast-only helper for the inject() overload (InjectionKey<T> | string);
// elided from the d.ts emit — the public surface keeps the named type.
type UseToastInstance = ToastServiceMethods

export const PrimeVueToastSymbol: symbol = Symbol('PrimeVueToast')

export function useToast(): ToastServiceMethods {
  const PrimeVueToast = inject(PrimeVueToastSymbol as InjectionKey<UseToastInstance>)

  if (!PrimeVueToast) {
    throw new Error('No PrimeVue Toast provided!')
  }

  return PrimeVueToast
}
