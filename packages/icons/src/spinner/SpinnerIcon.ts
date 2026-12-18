import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SpinnerIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    SpinnerIcon: DefineComponent<SpinnerIcon>
  }
}

export default SpinnerIcon
