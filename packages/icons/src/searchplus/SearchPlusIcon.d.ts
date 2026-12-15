import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class SearchPlusIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    SearchPlusIcon: DefineComponent<SearchPlusIcon>
  }
}
export default SearchPlusIcon
