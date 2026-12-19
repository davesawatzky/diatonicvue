export interface MetaType {
  name?: string
  as?: string
  from?: string
  use?: {
    as?: string
  }
}

export function toMeta(arr: Array<string | MetaType>): MetaType[] {
  return arr.map((item) => {
    const it: MetaType = typeof item === 'string'
      ? { name: item }
      : item

    it.as ??= it?.name
    it.from ??= `diatonicvue/${it?.name?.toLowerCase()}`

    return it
  })
}

export * from './components/index'
export * from './composables/index'
export * from './directives/index'
