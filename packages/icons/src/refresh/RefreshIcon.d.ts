import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class RefreshIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    RefreshIcon: DefineComponent<RefreshIcon>
  }
}
export default RefreshIcon
