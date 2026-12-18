import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class BanIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    BanIcon: DefineComponent<BanIcon>
  }
}

export default BanIcon
