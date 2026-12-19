import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class TimesCircleIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    TimesCircleIcon: DefineComponent<TimesCircleIcon>
  }
}

export default TimesCircleIcon
