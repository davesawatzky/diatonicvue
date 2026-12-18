import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class MinusIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    MinusIcon: DefineComponent<MinusIcon>
  }
}

export default MinusIcon
