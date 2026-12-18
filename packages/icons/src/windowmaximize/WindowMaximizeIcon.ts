import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class WindowMaximizeIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    WindowMaximizeIcon: DefineComponent<WindowMaximizeIcon>
  }
}

export default WindowMaximizeIcon
