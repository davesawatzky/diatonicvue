import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class ChevronUpIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    ChevronUpIcon: DefineComponent<ChevronUpIcon>
  }
}
export default ChevronUpIcon
