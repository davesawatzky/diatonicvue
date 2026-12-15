import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class AngleDoubleLeftIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    AngleDoubleLeftIcon: DefineComponent<AngleDoubleLeftIcon>
  }
}
export default AngleDoubleLeftIcon
