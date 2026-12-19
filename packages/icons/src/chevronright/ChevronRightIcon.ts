import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ChevronRightIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ChevronRightIcon: DefineComponent<ChevronRightIcon>
  }
}

export default ChevronRightIcon
