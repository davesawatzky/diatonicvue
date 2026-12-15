import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class PlusIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    PlusIcon: DefineComponent<PlusIcon>
  }
}
export default PlusIcon
