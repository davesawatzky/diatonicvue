import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SortAltIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    SortAltIcon: DefineComponent<SortAltIcon>
  }
}

export default SortAltIcon
