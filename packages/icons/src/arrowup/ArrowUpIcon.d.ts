import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ArrowUpIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    ArrowUpIcon: DefineComponent<ArrowUpIcon>
  }
}
export default ArrowUpIcon
