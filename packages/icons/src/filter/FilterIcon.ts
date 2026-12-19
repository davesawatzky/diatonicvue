import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class FilterIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    FilterIcon: DefineComponent<FilterIcon>
  }
}

export default FilterIcon
