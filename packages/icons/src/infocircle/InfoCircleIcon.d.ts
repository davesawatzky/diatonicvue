import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class InfoCircleIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    InfoCircleIcon: DefineComponent<InfoCircleIcon>
  }
}
export default InfoCircleIcon
