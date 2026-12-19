import type { MetaType } from '../index'
import { toMeta } from '../index'

export const composables: MetaType[] = toMeta([
  { name: 'useDiatonicVue', as: 'useDiatonicVue', from: 'diatonicvue/config' },
  { name: 'useStyle', as: 'useStyle', from: 'diatonicvue/usestyle' },
  { name: 'useConfirm', as: 'useConfirm', from: 'diatonicvue/useconfirm' },
  { name: 'useToast', as: 'useToast', from: 'diatonicvue/usetoast' },
  { name: 'useDialog', as: 'useDialog', from: 'diatonicvue/usedialog' },
])
