import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class StarIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    StarIcon: DefineComponent<StarIcon>
  }
}
export default StarIcon
