import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class AngleLeftIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    AngleLeftIcon: DefineComponent<AngleLeftIcon>
  }
}
export default AngleLeftIcon
