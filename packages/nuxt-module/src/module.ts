import type { MetaType } from '@diatonicvue/metadata'
import type { NitroConfig } from 'nitropack/types'
import type { ModuleOptions } from './types'
import { DiatonicVueResolver } from '@diatonicvue/auto-import-resolver'
import { addPlugin, addPluginTemplate, addTemplate, createResolver, defineNuxtModule } from '@nuxt/kit'
import { isNotEmpty } from 'diatonicuix/utils'
import { normalize } from 'pathe'
import Components from 'unplugin-vue-components/nuxt'
import { register } from './register'

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@diatonicvue/nuxt-module',
    configKey: 'diatonicvue',
    compatibility: {
      nuxt: '>=3.0.0',
    },
  },
  defaults: {
    useDiatonicVue: true,
    autoImport: true,
    resolvePath: undefined,
    // cssLayerOrder: undefined,
    importPT: undefined,
    importTheme: undefined,
    loadStyles: true,
    options: {},
    components: {
      prefix: '',
      name: undefined,
      include: undefined,
      exclude: undefined,
    },
    directives: {
      prefix: '',
      name: undefined,
      include: undefined,
      exclude: undefined,
    },
    composables: {
      // prefix: '',
      name: undefined,
      include: undefined,
      exclude: undefined,
    },
  },
  hooks: {},
  setup(moduleOptions, nuxt) {
    moduleOptions.components ??= {}
    moduleOptions.components.exclude = moduleOptions.components.exclude || ['Editor', 'Chart']

    const resolver = createResolver(import.meta.url)
    const registered = register(moduleOptions)
    const { autoImport, importPT, importTheme, options, loadStyles } = moduleOptions
    const hasTheme = options?.theme !== 'none' && (importTheme || options?.theme) && !options?.unstyled

    // `resolvePath` is a build-time-only hook (it may be a function) consumed
    // by `register()` above; the runtime plugins never read it, and functions
    // cannot be serialized into the public runtime config payload.
    const { resolvePath, ...serializableOptions } = moduleOptions
    nuxt.options.runtimeConfig.public.diatonicvue = {
      ...serializableOptions,
      ...registered,
    }

    // nuxt.options.build.transpile.push('nuxt');
    nuxt.options.build.transpile.push('diatonicvue')
    hasTheme && nuxt.options.build.transpile.push('@diatonicvue/themes')
    hasTheme && nuxt.options.build.transpile.push('diatonicuix/themes')

    const registeredStyles: MetaType[] = registered.styles

    if (autoImport) {
      const dts = isNotEmpty(moduleOptions.components?.prefix) || isNotEmpty(moduleOptions.directives?.prefix)

      Components(
        {
          dts,
          resolvers: [
            DiatonicVueResolver({
              components: moduleOptions.components,
              directives: moduleOptions.directives,
            }),
          ],
        },
        nuxt,
      )
    }

    const styleContent = () => {
      if (!loadStyles)
        return `export const styles = [], stylesToTop = [], themes = [];`

      const uniqueRegisteredStyles = Array.from(new Map(registeredStyles?.map((m: MetaType) => [m.name, m])).values())

      return `
import { useRuntimeConfig } from '#imports';
${uniqueRegisteredStyles?.map((style: MetaType) => `import ${style.as} from '${style.from}';`).join('\n')}
${
  hasTheme
    ? `import { Theme } from 'diatonicuix/styled';
${importTheme
  ? `import ${importTheme.as} from '${normalize(importTheme.from)}';\n`
  : ''}`
    : ''
}

const runtimeConfig = useRuntimeConfig();
const config = runtimeConfig?.public?.diatonicvue ?? {};
const { options = {} } = config;

const stylesToTop = [${registered.injectStylesAsStringToTop.join('')}].join('');
const styleProps = {
    ${options?.csp?.nonce
      ? `nonce: ${options?.csp?.nonce}`
      : ''}
}
const styles = [
    ${registered.injectStylesAsString.join('')},
    ${uniqueRegisteredStyles?.map((item: MetaType) => `${item.as} && ${item.as}.getStyleSheet ? ${item.as}.getStyleSheet(undefined, styleProps) : ''`).join(',')}
].join('');

${hasTheme
  ? `Theme.setTheme(${importTheme?.as} || options?.theme)`
  : ''}

const themes = ${
  !hasTheme
    ? `[]`
    : `
[
    ${`${uniqueRegisteredStyles?.[0].as} && ${uniqueRegisteredStyles?.[0].as}.getCommonThemeStyleSheet ? ${uniqueRegisteredStyles?.[0].as}.getCommonThemeStyleSheet(undefined, styleProps) : ''`},
    ${uniqueRegisteredStyles?.map((item: MetaType) => `${item.as} && ${item.as}.getThemeStyleSheet ? ${item.as}.getThemeStyleSheet(undefined, styleProps) : ''`).join(',')}
].join('');`
}

export { styles, stylesToTop, themes };
`
    }

    nuxt.options.alias['#diatonicvue-style'] = addTemplate({
      filename: 'diatonicvue-style.mjs',
      getContents: styleContent,
    }).dst

    addPlugin(resolver.resolve('./runtime/plugin.client'))

    addPluginTemplate({
      filename: 'diatonicvue-plugin.mjs',
      getContents() {
        return `
import { defineNuxtPlugin, useRuntimeConfig } from '#imports';
${registered.config.map((config: MetaType) => `import ${config.as} from '${config.from}';`).join('\n')}
${registered.services.map((service: MetaType) => `import ${service.as} from '${service.from}';`).join('\n')}
${!autoImport && registered.directives.map((directive: MetaType) => `import ${directive.as} from '${directive.from}';`).join('\n')}
${importPT
  ? `import ${importPT.as} from '${normalize(importPT.from)}';\n`
  : ''}
${hasTheme && importTheme
  ? `import ${importTheme.as} from '${normalize(importTheme.from)}';\n`
  : ''}

export default defineNuxtPlugin(({ vueApp }) => {
  const runtimeConfig = useRuntimeConfig();
  const config = runtimeConfig?.public?.diatonicvue ?? {};
  const { useDiatonicVue = true, options = {} } = config;
  const pt = ${importPT
    ? `{ pt: ${importPT.as} }`
    : `{}`};
  const theme = ${hasTheme
    ? `{ theme: ${importTheme?.as} || options?.theme }`
    : `{}`};

  useDiatonicVue && vueApp.use(DiatonicVue, { ...options, ...pt, ...theme });
  ${registered.services.map((service: MetaType) => `vueApp.use(${service.as});`).join('\n')}
  ${!autoImport && registered.directives.map((directive: MetaType) => `vueApp.directive('${directive.name}', ${directive.as});`).join('\n')}
});
        `
      },
    })

    nuxt.hook('nitro:config', async (config) => {
      // The hook param is typed as @nuxt/schema's registry-independent fallback
      // (no server-builder augment is in this package's program); at runtime it
      // is the server builder's full config.
      const nitroConfig = config as NitroConfig

      nitroConfig.externals = nitroConfig.externals || {}
      nitroConfig.externals.inline = nitroConfig.externals.inline || []
      nitroConfig.externals.inline.push(resolver.resolve('./runtime/plugin.server'))
      nitroConfig.virtual = nitroConfig.virtual || {}
      nitroConfig.virtual['#diatonicvue-style'] = styleContent
      nitroConfig.plugins = nitroConfig.plugins || []
      nitroConfig.plugins.push(resolver.resolve('./runtime/plugin.server'))
    })
  },
})
