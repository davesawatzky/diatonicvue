import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class StarIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    StarIcon: DefineComponent<StarIcon>
  }
}
export default StarIcon
