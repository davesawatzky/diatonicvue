import type { MetaType } from '../index'
import { toMeta } from '../index'

export const directives: MetaType[] = toMeta([
  { name: 'badge', as: 'BadgeDirective', from: 'diatonicvue/badgedirective' },
  { name: 'tooltip', as: 'Tooltip', from: 'diatonicvue/tooltip' },
  { name: 'ripple', as: 'Ripple', from: 'diatonicvue/ripple' },
  { name: 'styleclass', as: 'StyleClass', from: 'diatonicvue/styleclass' },
  { name: 'focustrap', as: 'FocusTrap', from: 'diatonicvue/focustrap' },
  { name: 'animateonscroll', as: 'AnimateOnScroll', from: 'diatonicvue/animateonscroll' },
  { name: 'keyfilter', as: 'KeyFilter', from: 'diatonicvue/keyfilter' },
])
