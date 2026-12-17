import type { DynamicDialogInstance, DynamicDialogOptions } from 'primevue/dynamicdialogoptions'
import type { Component, InjectionKey } from 'vue'
import { inject } from 'vue'

// Cast-only helper for the inject() overload (InjectionKey<T> | string);
// elided from the d.ts emit — the public surface keeps the inline shape.
interface UseDialogInstance {
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
}

export const PrimeVueDialogSymbol: symbol = Symbol('PrimeVueDialog')

export function useDialog(): {
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
} {
  const PrimeVueDialog = inject(PrimeVueDialogSymbol as InjectionKey<UseDialogInstance>)

  if (!PrimeVueDialog) {
    throw new Error('No PrimeVue Dialog provided!')
  }

  return PrimeVueDialog
}
