import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleDoubleUpIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleDoubleUpIcon: DefineComponent<AngleDoubleUpIcon>
  }
}

export default AngleDoubleUpIcon
