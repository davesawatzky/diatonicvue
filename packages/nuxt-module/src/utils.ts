import type { MetaType } from '@diatonicvue/metadata'
import type { ConstructsType, ResolvePathOptions } from './types'
import { createStyleAsString } from 'diatonicuix/utils/dom'
import { isFunction } from 'diatonicuix/utils/object'

export const Utils = {
  object: {
    getName(item: MetaType, options: ConstructsType) {
      return isFunction(options?.name)
        ? options.name(item)
        : `${options.prefix}${item.name}`
    },
    getPath(fn: ((options: ResolvePathOptions) => string) | undefined, options: ResolvePathOptions): string {
      return isFunction(fn)
        ? fn(options)
        : options.from
    },
    createStyleAsString(css?: string, options = { name: '' }) {
      const { name, ...rest } = options

      return createStyleAsString(css, { 'data-diatonicvue-style-id': name, ...rest })
    },
  },
}
