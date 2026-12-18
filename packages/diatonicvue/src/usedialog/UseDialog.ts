import type { DynamicDialogInstance, DynamicDialogOptions } from 'diatonicvue/dynamicdialogoptions'
import type { Component, InjectionKey } from 'vue'
import { inject } from 'vue'

// Cast-only helper for the inject() overload (InjectionKey<T> | string);
// elided from the d.ts emit — the public surface keeps the inline shape.
interface UseDialogInstance {
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
}

export const DiatonicVueDialogSymbol: symbol = Symbol('DiatonicVueDialog')

export function useDialog(): {
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
} {
  const DiatonicVueDialog = inject(DiatonicVueDialogSymbol as InjectionKey<UseDialogInstance>)

  if (!DiatonicVueDialog) {
    throw new Error('No DiatonicVue Dialog provided!')
  }

  return DiatonicVueDialog
}
