import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class BanIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    BanIcon: DefineComponent<BanIcon>
  }
}
export default BanIcon
