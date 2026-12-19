import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class StarFillIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    StarFillIcon: DefineComponent<StarFillIcon>
  }
}

export default StarFillIcon
