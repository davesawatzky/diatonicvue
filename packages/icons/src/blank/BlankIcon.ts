import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class BlankIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    BlankIcon: DefineComponent<BlankIcon>
  }
}

export default BlankIcon
