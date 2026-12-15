import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class ThLargeIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    ThLargeIcon: DefineComponent<ThLargeIcon>
  }
}
export default ThLargeIcon
