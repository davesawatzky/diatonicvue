import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class BarsIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    BarsIcon: DefineComponent<BarsIcon>
  }
}
export default BarsIcon
