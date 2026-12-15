import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class UploadIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    UploadIcon: DefineComponent<UploadIcon>
  }
}
export default UploadIcon
