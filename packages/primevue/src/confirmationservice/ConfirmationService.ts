/**
 *
 * [Live Demo](https://www.primevue.org/confirmdialog/)
 *
 * @module confirmationservice-useconfirm
 *
 */
import type { ConfirmationOptions } from 'primevue/confirmationoptions'
import type { App, Plugin } from 'vue'
import ConfirmationEventBus from 'primevue/confirmationeventbus'
import { PrimeVueConfirmSymbol } from 'primevue/useconfirm'

const plugin: Plugin = {
  install: (app: App) => {
    const ConfirmationService = {
      require: (options: ConfirmationOptions) => {
        ConfirmationEventBus.emit('confirm', options)
      },
      close: () => {
        ConfirmationEventBus.emit('close')
      },
    }

    app.config.globalProperties.$confirm = ConfirmationService
    app.provide(PrimeVueConfirmSymbol, ConfirmationService)
  },
}

export default plugin

/**
 * Confirmation Service methods.
 * @group Model
 */
export interface ConfirmationServiceMethods {
  /**
   * Displays the dialog using the confirmation object options.
   * @param {ConfirmationOptions} options - Confirmation Object
   */
  require: (options: ConfirmationOptions) => void
  /**
   * Hides the dialog without invoking accept or reject callbacks.
   */
  close: () => void
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $confirm: ConfirmationServiceMethods
  }
}
