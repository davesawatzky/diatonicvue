import type { ConfirmationOptions } from 'diatonicvue/confirmationoptions'

export declare const DiatonicVueConfirmSymbol: symbol
export declare function useConfirm(): {
  require: (option: ConfirmationOptions) => void
  close: () => void
}
