import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class SearchIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    SearchIcon: DefineComponent<SearchIcon>
  }
}
export default SearchIcon
