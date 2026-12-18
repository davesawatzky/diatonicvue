import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class PencilIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    PencilIcon: DefineComponent<PencilIcon>
  }
}
export default PencilIcon
