import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ThLargeIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    ThLargeIcon: DefineComponent<ThLargeIcon>
  }
}
export default ThLargeIcon
