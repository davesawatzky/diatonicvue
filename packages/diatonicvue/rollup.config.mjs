import path, { dirname } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import alias from '@rollup/plugin-alias'
import resolve from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'

import fs from 'fs-extra'
import vue from 'rollup-plugin-vue'
import ts from 'typescript'
import { registerTS } from 'vue/compiler-sfc'

import { isTsRuntimeModule } from '../../scripts/build-helper.mjs'
import { tsPlugin } from '../../scripts/rollup-plugin-ts.mjs'

// rollup-plugin-vue calls compileScript() without an `fs` option, so
// compiler-sfc cannot resolve imported types in type-based SFC macros
// (e.g. defineProps<BadgeProps>() from a sibling types module). Registering
// TypeScript lets compiler-sfc fall back to ts.sys — the registration the
// vite pipeline performs for us.
registerTS(() => ts)

// @todo - Remove
const __dirname = dirname(fileURLToPath(import.meta.url))

// globals
const GLOBALS = {
  vue: 'Vue',
}

// externals
const GLOBAL_EXTERNALS = ['vue', 'chart.js/auto', 'quill']
const INLINE_EXTERNALS = [
  /@diatonicvue\/core\/.*/,
  /@diatonicvue\/icons\/.*/,
  'diatonicuix/styled',
  /^diatonicuix\/utils(?:\/|$)/,
]
const EXTERNALS = [
  ...GLOBAL_EXTERNALS,
  ...INLINE_EXTERNALS,
]

// A component folder may hold a pure-TS types module beside the runtime
// file (e.g. Badge.ts + Badge.vue); pick the runtime file, .vue > .js > .ts.
// The .ts fallback serves style modules (runtime enums, .js → .ts in the
// styles migration) and converted runtimes (js → ts parity, e.g. keyfilter);
// a .ts-only match without a default export is a pure data-shape types
// module (menuitem, treenode) with no runtime at all.
function resolveComponentFile(files, name) {
  return ['.vue', '.js', '.ts']
    .map(ext => files.find(file => path.extname(file) === ext && path.basename(file, ext).toLowerCase() === name.toLowerCase()))
    .find(Boolean)
}

// alias
const ALIAS_ENTRIES = [
  {
    find: /^diatonicvue\/(.*)$/,
    replacement: path.resolve(__dirname, './src/$1'),
    customResolver(source, importer) {
      const basedir = path.dirname(importer)
      const folderPath = path.resolve(basedir, source)
      const folderName = path.basename(folderPath)

      const fName = folderName === 'style'
        ? `${path.basename(path.dirname(folderPath))}Style`
        : folderName
      const files = fs.readdirSync(folderPath)
      const targetFile = resolveComponentFile(files, fName)

      return targetFile
        ? path.join(folderPath, targetFile)
        : null
    },
  },
  // @todo - Remove
  {
    find: '@diatonicvue/core/api',
    replacement: path.resolve(__dirname, '../core/src/api/Api.ts'),
  },
  {
    find: '@diatonicvue/core/base/style',
    replacement: path.resolve(__dirname, '../core/src/base/style/BaseStyle.ts'),
  },
  {
    find: '@diatonicvue/core/base',
    replacement: path.resolve(__dirname, '../core/src/base/Base.ts'),
  },
  {
    find: '@diatonicvue/core/basecomponent/style',
    replacement: path.resolve(__dirname, '../core/src/basecomponent/style/BaseComponentStyle.ts'),
  },
  {
    find: '@diatonicvue/core/basedirective',
    replacement: path.resolve(__dirname, '../core/src/basedirective/BaseDirective.ts'),
  },
  {
    find: '@diatonicvue/core/config',
    replacement: path.resolve(__dirname, '../core/src/config/DiatonicVue.ts'),
  },
  {
    find: '@diatonicvue/core/service',
    replacement: path.resolve(__dirname, '../core/src/service/DiatonicVueService.ts'),
  },
  {
    find: '@diatonicvue/core/useattrselector',
    replacement: path.resolve(__dirname, '../core/src/useattrselector/UseAttrSelector.ts'),
  },
  {
    find: '@diatonicvue/core/usebase',
    replacement: path.resolve(__dirname, '../core/src/usebase/UseBaseComponent.ts'),
  },
  {
    find: '@diatonicvue/core/usebaseeditableholder',
    replacement: path.resolve(__dirname, '../core/src/usebaseeditableholder/UseBaseEditableHolder.ts'),
  },
  {
    find: '@diatonicvue/core/usebaseinput',
    replacement: path.resolve(__dirname, '../core/src/usebaseinput/UseBaseInput.ts'),
  },
  {
    find: '@diatonicvue/core/useid',
    replacement: path.resolve(__dirname, '../core/src/useid/UseId.ts'),
  },
  {
    find: '@diatonicvue/core/usestyle',
    replacement: path.resolve(__dirname, '../core/src/usestyle/UseStyle.ts'),
  },
  {
    find: '@diatonicvue/core/utils',
    replacement: path.resolve(__dirname, '../core/src/utils/Utils.ts'),
  },
  {
    find: '@diatonicvue/core',
    replacement: path.resolve(__dirname, '../core/src/index.js'),
  },
  {
    find: '@diatonicvue/icons/baseicon/style',
    replacement: path.resolve(__dirname, '../icons/src/baseicon/style/BaseIconStyle.ts'),
  },
  {
    find: '@diatonicvue/icons/baseicon',
    replacement: path.resolve(__dirname, '../icons/src/baseicon/BaseIcon.vue'),
  },
]

// plugins
const ALIAS_PLUGIN_OPTIONS = {
  entries: ALIAS_ENTRIES,
}

const TERSER_PLUGIN_OPTIONS = {
  compress: {
    keep_infinity: true,
    pure_getters: true,
    reduce_funcs: true,
  },
  mangle: {
    reserved: ['theme', 'css'],
  },
}

const PLUGINS = [
  vue(),
  tsPlugin(),
]

const ENTRY = {
  entries: [],
  onwarn(warning) {
    if (warning.code === 'CIRCULAR_DEPENDENCY') {
      // console.error(`(!) ${warning.message}`);

    }
  },
  format: {
    cjs_es(options) {
      return ENTRY.format.cjs(options).es(options)
    },
    cjs({ input, output, minify }) {
      ENTRY.entries.push({
        onwarn: ENTRY.onwarn,
        input,
        plugins: [...PLUGINS, minify && terser(TERSER_PLUGIN_OPTIONS)],
        external: EXTERNALS,
        inlineDynamicImports: true,
        output: [
          {
            format: 'cjs',
            file: `${output}${minify ? '.min' : ''}.cjs`,
            sourcemap: true,
            exports: 'auto',
          },
        ],
      })

      ENTRY.update.packageJson({
        input,
        output,
        options: { main: `${output}.cjs` },
      })

      return ENTRY.format
    },
    es({ input, output, minify }) {
      ENTRY.entries.push({
        onwarn: ENTRY.onwarn,
        input,
        plugins: [...PLUGINS, minify && terser(TERSER_PLUGIN_OPTIONS)],
        external: EXTERNALS,
        inlineDynamicImports: true,
        output: [
          {
            format: 'es',
            file: `${output}${minify ? '.min' : ''}.mjs`,
            sourcemap: true,
            exports: 'auto',
          },
        ],
      })

      ENTRY.update.packageJson({
        input,
        output,
        options: { main: `${output}.mjs`, module: `${output}.mjs` },
      })

      return ENTRY.format
    },
    umd({ name, input, output, minify }) {
      ENTRY.entries.push({
        onwarn: ENTRY.onwarn,
        input,
        plugins: [
          alias(ALIAS_PLUGIN_OPTIONS),
          resolve(),
          ...PLUGINS,
          minify && terser(TERSER_PLUGIN_OPTIONS),
        ],
        external: GLOBAL_EXTERNALS,
        inlineDynamicImports: true,
        output: [
          {
            format: 'umd',
            name: name ?? 'DiatonicVue',
            file: `${output}${minify ? '.min' : ''}.js`,
            globals: GLOBALS,
            exports: 'auto',
          },
        ],
      })

      return ENTRY.format
    },
  },
  update: {
    packageJson({ input, output, options }) {
      try {
        const inputDir = path.resolve(__dirname, path.dirname(input))
        const outputDir = path.resolve(__dirname, path.dirname(output))
        const packageJson = path.resolve(outputDir, 'package.json')

        !fs.existsSync(packageJson) && fs.copySync(path.resolve(inputDir, './package.json'), packageJson)

        const pkg = JSON.parse(fs.readFileSync(packageJson, { encoding: 'utf8', flag: 'r' }))

        !pkg?.main?.includes('.cjs') && (pkg.main = path.basename(options?.main)
          ? `./${path.basename(options.main)}`
          : pkg.main)
        pkg.module = path.basename(options?.module)
          ? `./${path.basename(options.module)}`
          : packageJson.module
        pkg.types && (pkg.types = './index.d.ts')

        fs.writeFileSync(packageJson, JSON.stringify(pkg, null, 4))
      }
      catch {}
    },
  },
}

function addFile() {
  fs.readdirSync(path.resolve(__dirname, process.env.INPUT_DIR), { withFileTypes: true })
    .filter(dir => dir.isDirectory())
    .forEach(({ name: folderName }) => {
      const files = fs.readdirSync(path.resolve(__dirname, process.env.INPUT_DIR + folderName))
      const targetFile = resolveComponentFile(files, folderName)
      // A .ts match is a runtime entry iff it carries a value export
      // (isTsRuntimeModule — converted runtimes like keyfilter, and
      // named-export modules like utils/passthrough); pure types modules
      // (menuitem, treenode) never do — no runtime to bundle, only their
      // generated d.ts ships (copyDependencies + renameDTSFile). Emitting a
      // pure types module as an entry would write an empty dist/<dir>/index.mjs
      // and a main-less package.json gains a main.
      const isRuntimeEntry = targetFile && (!targetFile.endsWith('.ts') || isTsRuntimeModule(path.resolve(__dirname, `${process.env.INPUT_DIR}${folderName}/${targetFile}`)))

      if (isRuntimeEntry) {
        const input = `${process.env.INPUT_DIR + folderName}/${targetFile}`
        const output = `${process.env.OUTPUT_DIR + folderName}/index`

        ENTRY.format.es({ input, output })
      }
    })
}

function addStyle() {
  fs.readdirSync(path.resolve(__dirname, process.env.INPUT_DIR), { withFileTypes: true })
    .filter(dir => dir.isDirectory())
    .forEach(({ name: folderName }) => {
      try {
        const files = fs.readdirSync(path.resolve(__dirname, `${process.env.INPUT_DIR + folderName}/style`))
        files.forEach((file) => {
          // dts-retirement: a `.ts` style module is the type-only companion of
          // the runtime `.js` (the generated d.ts is derived from it) — bundle
          // one runtime per stem, the `.js` wins.
          if (file.endsWith('.ts') && !file.endsWith('.d.ts')) {
            const jsName = file.replace(/\.ts$/, '.js')
            if (files.includes(jsName))
              return
          }
          if (!file.endsWith('.d.ts') && /\.(?:js|ts)$/.test(file)) {
            const input = `${process.env.INPUT_DIR + folderName}/style/${file}`
            const output = `${process.env.OUTPUT_DIR + folderName}/style/index`

            ENTRY.format.es({ input, output })
          }
        })
      }
      catch {}
    })
}

function addPassThrough() {
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}passthrough/index.ts`, output: `${process.env.OUTPUT_DIR}passthrough/index` })
}

function addLibrary() {
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}index.js`, output: `${process.env.OUTPUT_DIR}index` })
  ENTRY.format.umd({
    name: 'DiatonicVue',
    input: `${process.env.INPUT_DIR}umd/diatonicvue.js`,
    output: `${process.env.OUTPUT_DIR}umd/diatonicvue`,
    minify: true,
  })
}

addFile()
addStyle()
addPassThrough()
addLibrary()

export default ENTRY.entries
