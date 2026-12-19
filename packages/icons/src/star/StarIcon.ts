import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class StarIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    StarIcon: DefineComponent<StarIcon>
  }
}

export default StarIcon
