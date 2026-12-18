import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleDownIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleDownIcon: DefineComponent<AngleDownIcon>
  }
}

export default AngleDownIcon
