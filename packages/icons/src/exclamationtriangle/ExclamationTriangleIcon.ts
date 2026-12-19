import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class ExclamationTriangleIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    ExclamationTriangleIcon: DefineComponent<ExclamationTriangleIcon>
  }
}

export default ExclamationTriangleIcon
