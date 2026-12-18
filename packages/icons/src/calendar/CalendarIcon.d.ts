import type { DefineComponent } from '@diatonicvue/core'
import type { Icon } from '@diatonicvue/icons/baseicon'

declare class CalendarIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    CalendarIcon: DefineComponent<CalendarIcon>
  }
}
export default CalendarIcon
