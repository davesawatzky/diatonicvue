import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class EyeIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    EyeIcon: DefineComponent<EyeIcon>
  }
}

export default EyeIcon
