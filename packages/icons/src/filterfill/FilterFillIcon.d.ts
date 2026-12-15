import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class FilterFillIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    FilterFillIcon: DefineComponent<FilterFillIcon>
  }
}
export default FilterFillIcon
