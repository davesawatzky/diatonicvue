import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class BarsIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    BarsIcon: DefineComponent<BarsIcon>
  }
}

export default BarsIcon
