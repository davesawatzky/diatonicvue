import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleUpIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    AngleUpIcon: DefineComponent<AngleUpIcon>
  }
}

export default AngleUpIcon
