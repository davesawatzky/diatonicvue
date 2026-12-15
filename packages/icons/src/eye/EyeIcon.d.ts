import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class EyeIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    EyeIcon: DefineComponent<EyeIcon>
  }
}
export default EyeIcon
