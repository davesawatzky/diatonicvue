import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SearchPlusIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    SearchPlusIcon: DefineComponent<SearchPlusIcon>
  }
}

export default SearchPlusIcon
