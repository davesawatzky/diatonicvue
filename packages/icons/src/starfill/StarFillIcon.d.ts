import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class StarFillIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    StarFillIcon: DefineComponent<StarFillIcon>
  }
}
export default StarFillIcon
