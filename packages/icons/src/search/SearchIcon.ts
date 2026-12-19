import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SearchIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    SearchIcon: DefineComponent<SearchIcon>
  }
}

export default SearchIcon
