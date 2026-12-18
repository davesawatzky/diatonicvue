import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class TrashIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    TrashIcon: DefineComponent<TrashIcon>
  }
}

export default TrashIcon
