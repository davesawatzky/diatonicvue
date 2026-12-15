import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class SortAmountDownIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    SortAmountDownIcon: DefineComponent<SortAmountDownIcon>
  }
}
export default SortAmountDownIcon
