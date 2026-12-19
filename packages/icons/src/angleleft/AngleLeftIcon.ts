import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleLeftIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleLeftIcon: DefineComponent<AngleLeftIcon>
  }
}

export default AngleLeftIcon
