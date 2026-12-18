import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ChevronUpIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ChevronUpIcon: DefineComponent<ChevronUpIcon>
  }
}

export default ChevronUpIcon
