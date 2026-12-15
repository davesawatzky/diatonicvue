import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class WindowMaximizeIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    WindowMaximizeIcon: DefineComponent<WindowMaximizeIcon>
  }
}
export default WindowMaximizeIcon
