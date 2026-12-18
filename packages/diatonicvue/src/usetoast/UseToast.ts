import type { ToastServiceMethods } from 'diatonicvue/toastservice'
import type { InjectionKey } from 'vue'
import { inject } from 'vue'

// Cast-only helper for the inject() overload (InjectionKey<T> | string);
// elided from the d.ts emit — the public surface keeps the named type.
type UseToastInstance = ToastServiceMethods

export const DiatonicVueToastSymbol: symbol = Symbol('DiatonicVueToast')

export function useToast(): ToastServiceMethods {
  const DiatonicVueToast = inject(DiatonicVueToastSymbol as InjectionKey<UseToastInstance>)

  if (!DiatonicVueToast) {
    throw new Error('No DiatonicVue Toast provided!')
  }

  return DiatonicVueToast
}
