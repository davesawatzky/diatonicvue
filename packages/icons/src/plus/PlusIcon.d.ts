import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class PlusIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    PlusIcon: DefineComponent<PlusIcon>
  }
}
export default PlusIcon
