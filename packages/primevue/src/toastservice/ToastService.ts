/**
 *
 * [Live Demo](https://www.primevue.org/toast/)
 *
 * @module toastservice-usetoast
 * @todo 'use' is not a valid name for a module. Next release will change.
 */
import type { ToastMessageOptions } from 'primevue/toast'
import type { App, Plugin } from 'vue'
import ToastEventBus from 'primevue/toasteventbus'
import { PrimeVueToastSymbol } from 'primevue/usetoast'

const plugin: Plugin = {
  install: (app: App) => {
    const ToastService = {
      add: (message: ToastMessageOptions) => {
        ToastEventBus.emit('add', message)
      },
      remove: (message: ToastMessageOptions) => {
        ToastEventBus.emit('remove', message)
      },
      removeGroup: (group: string) => {
        ToastEventBus.emit('remove-group', group)
      },
      removeAllGroups: () => {
        ToastEventBus.emit('remove-all-groups')
      },
    }

    app.config.globalProperties.$toast = ToastService
    app.provide(PrimeVueToastSymbol, ToastService)
  },
}

export default plugin

/**
 * Toast Service methods.
 *
 * @group Model
 *
 */
export interface ToastServiceMethods {
  /**
   * Displays the message in a suitable Toast component.
   * @param {ToastMessageOptions} message - Message instance.
   */
  add: (message: ToastMessageOptions) => void
  /**
   * Clears the message.
   * @param {ToastMessageOptions} message - Message instance.
   */
  remove: (message: ToastMessageOptions) => void
  /**
   * Clears the messages that belongs to the group.
   * @param {string} group - Name of the message group.
   */
  removeGroup: (group: string) => void
  /**
   * Clears all the messages.
   */
  removeAllGroups: () => void
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $toast: ToastServiceMethods
  }
}
