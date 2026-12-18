import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class FilterFillIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    FilterFillIcon: DefineComponent<FilterFillIcon>
  }
}

export default FilterFillIcon
