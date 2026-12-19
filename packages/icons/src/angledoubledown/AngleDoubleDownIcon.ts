import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleDoubleDownIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleDoubleDownIcon: DefineComponent<AngleDoubleDownIcon>
  }
}

export default AngleDoubleDownIcon
