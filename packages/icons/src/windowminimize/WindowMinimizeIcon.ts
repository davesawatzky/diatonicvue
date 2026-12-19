import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class WindowMinimizeIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    WindowMinimizeIcon: DefineComponent<WindowMinimizeIcon>
  }
}

export default WindowMinimizeIcon
