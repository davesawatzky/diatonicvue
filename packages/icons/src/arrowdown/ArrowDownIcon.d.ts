import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class ArrowDownIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    ArrowDownIcon: DefineComponent<ArrowDownIcon>
  }
}
export default ArrowDownIcon
