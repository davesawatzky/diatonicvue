import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ChevronDownIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ChevronDownIcon: DefineComponent<ChevronDownIcon>
  }
}

export default ChevronDownIcon
