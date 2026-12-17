import type { DynamicDialogInstance, DynamicDialogOptions } from 'primevue/dynamicdialogoptions'
import type { Component } from 'vue'

export declare const PrimeVueDialogSymbol: symbol

export declare function useDialog(): {
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
}
