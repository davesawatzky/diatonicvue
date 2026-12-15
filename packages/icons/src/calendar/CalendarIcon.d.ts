import type { DefineComponent } from '@primevue/core'
import type { Icon } from '@primevue/icons/baseicon'

declare class CalendarIcon extends Icon {
}
declare module 'vue' {
  interface GlobalComponents {
    CalendarIcon: DefineComponent<CalendarIcon>
  }
}
export default CalendarIcon
