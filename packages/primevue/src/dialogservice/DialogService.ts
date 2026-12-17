/**
 *
 * [Live Demo](https://www.primevue.org/dynamicdialog/)
 *
 * @module dialogservice-usedialog
 */
import type { DynamicDialogInstance, DynamicDialogOptions } from 'primevue/dynamicdialogoptions'
import type { App, Component, Plugin } from 'vue'
import DynamicDialogEventBus from 'primevue/dynamicdialogeventbus'
import { PrimeVueDialogSymbol } from 'primevue/usedialog'
import { markRaw } from 'vue'

const plugin: Plugin = {
  install: (app: App) => {
    const DialogService = {
      open: (content: Component, options?: DynamicDialogOptions) => {
        const instance: DynamicDialogInstance = {
          content: content && markRaw(content),
          options: options || {},
          data: options && options.data,
          close: (params) => {
            DynamicDialogEventBus.emit('close', { instance, params })
          },
        }

        DynamicDialogEventBus.emit('open', { instance })

        return instance
      },
    }

    // app.config.unwrapInjectedRef = true; // Remove it after Vue 3.3. Details: https://vuejs.org/guide/components/provide-inject.html#working-with-reactivity
    app.config.globalProperties.$dialog = DialogService
    app.provide(PrimeVueDialogSymbol, DialogService)
  },
}

export default plugin

/**
 * Dynamic Dialog components methods.
 *
 * @group Model
 *
 */
export interface DialogServiceMethods {
  /**
   * Displays the dialog using the dynamic dialog object options.
   * @param {*} content - Dynamic component for content template
   * @param {DynamicDialogOptions} options - DynamicDialog Object
   * @return {@link DynamicDialogInstance}
   */
  open: (content: Component, options?: DynamicDialogOptions) => DynamicDialogInstance
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $dialog: DialogServiceMethods
  }
}
