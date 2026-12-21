import type { MetaType } from '@diatonicvue/metadata'
import type { DiatonicVueConfiguration } from 'diatonicvue/config'
import type { ConstructList, ConstructsType, ModuleOptions, ResolvePathOptions } from './types'
import { components, composables, directives } from '@diatonicvue/metadata'
import { addComponent, addImports } from '@nuxt/kit'
import { isNotEmpty, isString, resolve } from 'diatonicuix/utils/object'
import { Utils } from './utils'

type ResolvePathFn = (options: ResolvePathOptions) => string
type IncludeExcludeItem = string | { name: string, use?: { as: string } }

interface RegisteredEntry extends MetaType {
  name?: string
  as: string
  from: string
}

interface RegisteredItems {
  components: Array<RegisteredEntry & { name: string, export: string, filePath: string }>
  directives: RegisteredEntry[]
  composables: Array<MetaType & { name: string, from: string }>
}

function registerItems(items: MetaType[] = [], options: ConstructsType = {}, params: ConstructList) {
  const included = resolve(options.include, params) as '*' | IncludeExcludeItem[] | undefined
  const excluded = resolve(options.exclude, params) as '*' | IncludeExcludeItem[] | undefined
  const isMatched = (name: string | undefined, tName: IncludeExcludeItem) => name?.toLowerCase() === (isString(tName)
    ? tName?.toLowerCase()
    : tName?.name?.toLowerCase())

  return items.filter((item) => {
    const name = item?.name
    const matchedIn = included === '*' || included === undefined
      ? true
      : isNotEmpty(included)
        ? included.some(inc => isMatched(name, inc))
        : false
    const matchedEx = included === '*' && excluded === '*'
      ? false
      : excluded === '*'
        ? true
        : excluded !== undefined && isNotEmpty(excluded)
          ? excluded.some(exc => isMatched(name, exc))
          : false

    return matchedIn && !matchedEx
  })
}

function registerConfig(resolvePath: ResolvePathFn) {
  return [
    {
      name: 'DiatonicVue',
      as: 'DiatonicVue',
      from: resolvePath({
        name: 'DiatonicVue',
        as: 'DiatonicVue',
        from: `diatonicvue/config`,
        type: 'config',
      }),
    },
  ]
}

function registerComponents(resolvePath: ResolvePathFn, moduleOptions: ModuleOptions) {
  const options: ConstructsType = moduleOptions.components || {}
  const items: MetaType[] = registerItems(components, options, { components })

  return items.map((item: MetaType) => {
    const _item = {
      ...item,
      name: item.name,
      as: item.name!,
      from: item.from,
    }
    // getName only yields undefined if a user-supplied `components.name`
    // callback does; runtime behavior is unchanged from before strict.
    const name = Utils.object.getName(_item, options)!
    const from = resolvePath({
      name,
      as: _item.as,
      from: _item.from!,
      type: 'component',
    })
    // No `global` flag: Nuxt's global-components plugin imports every globally
    // registered component through its `?nuxt_component=async` wrapper (pi0:
    // "in addition to inlining components, a global plugin registers async
    // version" — nuxt#13349). Those wrappers `import()` the same SFC that
    // auto-import already pulls in statically, so rollup reports
    // INEFFECTIVE_DYNAMIC_IMPORT for every component used in a template.
    // Auto-import (resolveReference) ignores `global` entirely, so template
    // usage, `<Lazy*>` and object-based `<component :is>` all keep working;
    // only string-name global resolution goes away — no app here uses it.
    const opt = {
      export: 'default',
      name,
      filePath: from,
    }

    // !moduleOptions.autoImport && addComponent(opt);
    addComponent(opt)

    return {
      ..._item,
      ...opt,
      from: _item.from!,
    }
  })
}

function registerDirectives(resolvePath: ResolvePathFn, moduleOptions: ModuleOptions): RegisteredEntry[] {
  const options: ConstructsType = moduleOptions.directives || {}
  const items: MetaType[] = registerItems(directives, options, { directives })

  return items.map((item: MetaType) => {
    const name = Utils.object.getName(item, options)
    const opt: RegisteredEntry = {
      ...item,
      name,
      as: item.as!,
      from: resolvePath({
        name,
        as: item.as,
        from: item.from!,
        type: 'directive',
      }),
    }

    return opt
  })
}

function registerComposables(resolvePath: ResolvePathFn, moduleOptions: ModuleOptions) {
  const options: ConstructsType = moduleOptions.composables || {}
  const items: MetaType[] = registerItems(composables, options, { composables })

  return items.map((item: MetaType) => {
    // metadata always populates composable names (toMeta); the optional type
    // describes user-facing MetaType inputs, not this package's registered data.
    const name = item.name! // Utils.object.getName(item, options);
    const opt = {
      ...item,
      name,
      from: resolvePath({
        name,
        as: item.as,
        from: item.from!,
        type: 'composable',
      }),
    }

    addImports(opt)

    return opt
  })
}

function registerServices(resolvePath: ResolvePathFn, registered: RegisteredItems) {
  const services = new Set<string>()

  registered?.components?.forEach((component) => {
    if (component?.use?.as)
      services.add(component.use.as)
  })

  return [...services].map(service => ({
    name: service,
    as: service,
    from: resolvePath({
      name: service,
      as: service,
      from: `diatonicvue/${service.toLowerCase()}`,
      type: 'service',
    }),
  }))
}

function registerStyles(resolvePath: ResolvePathFn, registered: RegisteredItems, moduleOptions: ModuleOptions) {
  const options: DiatonicVueConfiguration = moduleOptions.options || {}

  const styles: MetaType[] = [
    {
      name: 'BaseStyle',
      as: 'BaseStyle',
      from: resolvePath({
        name: 'BaseStyle',
        as: 'BaseStyle',
        from: '@diatonicvue/core/base/style',
        type: 'style',
      }),
    },
  ]

  if (!options?.unstyled) {
    // !moduleOptions.autoImport && !options?.unstyled
    if (isNotEmpty(registered?.components)) {
      styles.push({
        name: 'BaseComponentStyle',
        as: 'BaseComponentStyle',
        from: resolvePath({
          name: 'BaseComponentStyle',
          as: 'BaseComponentStyle',
          from: '@diatonicvue/core/basecomponent/style',
          type: 'style',
        }),
      })
    }

    const entries: RegisteredEntry[] = [
      ...registered.components,
      ...registered.directives,
    ]
    entries
      .reduce<RegisteredEntry[]>((acc, citem) => (acc.some(item => item.as.toLowerCase() === citem.as.toLowerCase())
        ? acc
        : [...acc, citem]), [])
      .forEach((item) => {
        if (item.from.toLowerCase().includes('badgedirective')) {
          return
        }

        styles.push({
          name: `${item.as}Style`,
          as: `${item.as}Style`,
          from: resolvePath({
            name: `${item.as}Style`,
            as: `${item.as}Style`,
            from: `${item.from.toLowerCase()}/style`,
            type: 'style',
          }),
        })
      })
  }

  return styles
}

function registerInjectStylesAsString(moduleOptions: ModuleOptions) {
  return []
}

function registerInjectStylesAsStringToTop(moduleOptions: ModuleOptions & { cssLayerOrder?: string }) {
  // @todo - Remove `cssLayerOrder`
  return [
    Utils.object.createStyleAsString(moduleOptions.cssLayerOrder
      ? `@layer ${moduleOptions.cssLayerOrder}`
      : undefined, { name: 'layer-order' }),
  ]
}

export function register(moduleOptions: ModuleOptions) {
  const resolvePath = (resolveOptions: ResolvePathOptions) => Utils.object.getPath(moduleOptions.resolvePath, resolveOptions)

  const config = registerConfig(resolvePath)
  const components = registerComponents(resolvePath, moduleOptions)
  const directives = registerDirectives(resolvePath, moduleOptions)
  const composables = registerComposables(resolvePath, moduleOptions)
  const registered = {
    components,
    directives,
    composables,
  }
  const services = registerServices(resolvePath, registered)
  const styles = registerStyles(resolvePath, registered, moduleOptions)
  const injectStylesAsString = registerInjectStylesAsString(moduleOptions)
  const injectStylesAsStringToTop = registerInjectStylesAsStringToTop(moduleOptions)

  return {
    config,
    ...registered,
    services,
    styles,
    injectStylesAsString,
    injectStylesAsStringToTop,
  }
}
