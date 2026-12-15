import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class InfoCircleIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    InfoCircleIcon: DefineComponent<InfoCircleIcon>
  }
}
export default InfoCircleIcon
