import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ArrowUpIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ArrowUpIcon: DefineComponent<ArrowUpIcon>
  }
}

export default ArrowUpIcon
