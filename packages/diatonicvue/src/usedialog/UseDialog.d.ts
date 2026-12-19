import type { DynamicDialogInstance, DynamicDialogOptions } from 'diatonicvue/dynamicdialogoptions'
import type { Component } from 'vue'

export declare const DiatonicVueDialogSymbol: symbol
export declare function useDialog(): {
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
}
