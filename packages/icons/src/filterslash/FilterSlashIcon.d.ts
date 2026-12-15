import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class FilterSlashIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    FilterSlashIcon: DefineComponent<FilterSlashIcon>
  }
}
export default FilterSlashIcon
