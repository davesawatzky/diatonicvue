import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class AngleDoubleRightIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    AngleDoubleRightIcon: DefineComponent<AngleDoubleRightIcon>
  }
}
export default AngleDoubleRightIcon
