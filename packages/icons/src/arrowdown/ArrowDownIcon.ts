import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ArrowDownIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ArrowDownIcon: DefineComponent<ArrowDownIcon>
  }
}

export default ArrowDownIcon
