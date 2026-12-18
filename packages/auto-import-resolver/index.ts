import type { MetaType } from '@diatonicvue/metadata'
import type { ComponentResolver, ComponentResolveResult } from 'unplugin-vue-components/types'
import { components, directives } from '@diatonicvue/metadata'

export interface DiatonicVueResolverOptions {
  components?: {
    prefix?: string
  }
  directives?: {
    prefix?: string
  }
  resolve?: (meta: MetaType, type: string) => ComponentResolveResult
}

export function DiatonicVueResolver(options: DiatonicVueResolverOptions = {}): ComponentResolver[] {
  const getName = (name: string, prefix?: string) => {
    if (prefix) {
      if (!name.startsWith(prefix))
        return

      name = name.substring(prefix.length)
    }

    return name
  }

  return [
    {
      type: 'component',
      resolve: (name: string) => {
        const { prefix } = options.components || {}
        const cName = getName(name, prefix)

        if (cName === undefined)
          return

        const cMeta = components.find(c => c.name?.toLocaleLowerCase() === cName.toLocaleLowerCase())

        if (cMeta) {
          return options?.resolve?.(cMeta, 'component')
            ?? (cMeta.from
              ? { from: cMeta.from }
              : undefined)
        }
      },
    },
    {
      type: 'directive',
      resolve: (name: string) => {
        const { prefix } = options.directives || {}
        const dName = getName(name, prefix)

        if (dName === undefined)
          return

        const dMeta = directives.find(d => d.name?.toLocaleLowerCase() === dName.toLocaleLowerCase())

        if (dMeta) {
          return options?.resolve?.(dMeta, 'directive')
            ?? (dMeta.from
              ? { as: dMeta.as, from: dMeta.from }
              : undefined)
        }
      },
    },
  ]
}
