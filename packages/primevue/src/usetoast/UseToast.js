import { inject } from 'vue'

export const PrimeVueToastSymbol = Symbol('PrimeVueToast')

export function useToast() {
  const PrimeVueToast = inject(PrimeVueToastSymbol)

  if (!PrimeVueToast) {
    throw new Error('No PrimeVue Toast provided!')
  }

  return PrimeVueToast
}
