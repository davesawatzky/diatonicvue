import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class EyeSlashIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    EyeSlashIcon: DefineComponent<EyeSlashIcon>
  }
}
export default EyeSlashIcon
