import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ChevronLeftIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ChevronLeftIcon: DefineComponent<ChevronLeftIcon>
  }
}

export default ChevronLeftIcon
