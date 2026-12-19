import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SortAmountUpAltIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    SortAmountUpAltIcon: DefineComponent<SortAmountUpAltIcon>
  }
}

export default SortAmountUpAltIcon
