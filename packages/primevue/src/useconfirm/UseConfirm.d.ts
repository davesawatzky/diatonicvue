import type { ConfirmationOptions } from 'primevue/confirmationoptions'

export declare const PrimeVueConfirmSymbol: symbol

export declare function useConfirm(): {
  require: (option: ConfirmationOptions) => void
  close: () => void
}
