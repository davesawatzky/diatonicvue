import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class SearchMinusIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    SearchMinusIcon: DefineComponent<SearchMinusIcon>
  }
}
export default SearchMinusIcon
