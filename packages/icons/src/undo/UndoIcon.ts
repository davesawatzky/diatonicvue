import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class UndoIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    UndoIcon: DefineComponent<UndoIcon>
  }
}

export default UndoIcon
