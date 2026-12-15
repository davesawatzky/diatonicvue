import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class ExclamationTriangleIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    ExclamationTriangleIcon: DefineComponent<ExclamationTriangleIcon>
  }
}
export default ExclamationTriangleIcon
