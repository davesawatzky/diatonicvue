import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleRightIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleRightIcon: DefineComponent<AngleRightIcon>
  }
}

export default AngleRightIcon
