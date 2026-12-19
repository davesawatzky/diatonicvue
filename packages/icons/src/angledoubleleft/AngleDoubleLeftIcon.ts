import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleDoubleLeftIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleDoubleLeftIcon: DefineComponent<AngleDoubleLeftIcon>
  }
}

export default AngleDoubleLeftIcon
