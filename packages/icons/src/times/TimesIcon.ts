import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class TimesIcon extends Icon {}

declare module 'vue' {
  export interface GlobalComponents {
    TimesIcon: DefineComponent<TimesIcon>
  }
}

export default TimesIcon
