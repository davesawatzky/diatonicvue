import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class FilterSlashIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    FilterSlashIcon: DefineComponent<FilterSlashIcon>
  }
}

export default FilterSlashIcon
