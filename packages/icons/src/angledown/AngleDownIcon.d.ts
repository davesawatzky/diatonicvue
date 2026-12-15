import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class AngleDownIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    AngleDownIcon: DefineComponent<AngleDownIcon>
  }
}
export default AngleDownIcon
