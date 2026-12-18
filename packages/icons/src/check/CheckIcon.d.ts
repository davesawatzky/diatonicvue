import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class CheckIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    CheckIcon: DefineComponent<CheckIcon>
  }
}
export default CheckIcon
