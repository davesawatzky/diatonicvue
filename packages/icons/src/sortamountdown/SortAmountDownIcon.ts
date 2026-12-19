import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SortAmountDownIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    SortAmountDownIcon: DefineComponent<SortAmountDownIcon>
  }
}

export default SortAmountDownIcon
