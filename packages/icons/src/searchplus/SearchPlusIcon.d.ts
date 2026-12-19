import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SearchPlusIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    SearchPlusIcon: DefineComponent<SearchPlusIcon>
  }
}
export default SearchPlusIcon
