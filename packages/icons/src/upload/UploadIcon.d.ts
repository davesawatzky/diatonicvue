import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class UploadIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    UploadIcon: DefineComponent<UploadIcon>
  }
}
export default UploadIcon
