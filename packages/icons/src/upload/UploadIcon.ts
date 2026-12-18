import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class UploadIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    UploadIcon: DefineComponent<UploadIcon>
  }
}

export default UploadIcon
