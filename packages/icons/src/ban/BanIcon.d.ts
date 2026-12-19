import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class BanIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    BanIcon: DefineComponent<BanIcon>
  }
}
export default BanIcon
