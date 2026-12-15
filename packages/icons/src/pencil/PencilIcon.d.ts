import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class PencilIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    PencilIcon: DefineComponent<PencilIcon>
  }
}
export default PencilIcon
