import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class WindowMinimizeIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    WindowMinimizeIcon: DefineComponent<WindowMinimizeIcon>
  }
}
export default WindowMinimizeIcon
