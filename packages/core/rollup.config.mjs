import path, { dirname } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import alias from '@rollup/plugin-alias'
import resolve from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'

import fs from 'fs-extra'
import vue from 'rollup-plugin-vue'

import { tsPlugin } from '../../scripts/rollup-plugin-ts.mjs'

// @todo - Remove
const __dirname = dirname(fileURLToPath(import.meta.url))

// globals
const GLOBALS = {
  vue: 'Vue',
}

// externals
const GLOBAL_EXTERNALS = ['vue']
const INLINE_EXTERNALS = ['diatonicuix/styled']
const EXTERNALS = [
  ...GLOBAL_EXTERNALS,
  ...INLINE_EXTERNALS,
]

// dts-retirement: types modules land beside the runtime files (e.g. Api.ts +
// Api.js); pick the runtime file, .vue > .js > .ts. The `.ts` fallback serves
// runtime composables that are the only candidate (usebase*); type-only
// companions never win because the .js of the same stem takes priority.
function resolveComponentFile(files, name) {
  return ['.vue', '.js', '.ts']
    .map(ext => files.find(file => path.extname(file) === ext && path.basename(file, ext).toLowerCase() === name.toLowerCase()))
    .find(Boolean)
}

// alias — self-reference entries: the legacy unscoped `diatonicvue/core/*` and
// the published scoped `@diatonicvue/core/*` both resolve to src. The scoped
// entry became load-bearing with the shamefullyHoist removal — without the
// root workspace symlink there is no node_modules fallback for in-package
// self-imports, so the alias is the resolver.
function resolveCoreEntry(source, importer) {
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
}

const ALIAS_ENTRIES = [
  {
    find: /^diatonicvue\/core\/(.*)$/,
    replacement: path.resolve(__dirname, './src/$1'),
    customResolver: resolveCoreEntry,
  },
  {
    find: /^@diatonicvue\/core\/(.*)$/,
    replacement: path.resolve(__dirname, './src/$1'),
    customResolver: resolveCoreEntry,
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

function addCore() {
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}index.js`, output: `${process.env.OUTPUT_DIR}index` })
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}config/DiatonicVue.ts`, output: `${process.env.OUTPUT_DIR}config/index` })
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}service/DiatonicVueService.ts`, output: `${process.env.OUTPUT_DIR}service/index` })
  // @todo - Remove once every component folder is addFile-discoverable; `usebase/UseBaseComponent.ts` basename does not match its folder name
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}usebase/UseBaseComponent.ts`, output: `${process.env.OUTPUT_DIR}usebase/index` })
}

function addFile() {
  fs.readdirSync(path.resolve(__dirname, process.env.INPUT_DIR), { withFileTypes: true })
    .filter(dir => dir.isDirectory())
    .forEach(({ name: folderName }) => {
      const files = fs.readdirSync(path.resolve(__dirname, process.env.INPUT_DIR + folderName))
      const targetFile = resolveComponentFile(files, folderName)
      // dts-retirement: priority pick (.vue > .js > .ts) so the type-only
      // `.ts` companion (Api.ts + Api.js) never becomes an entry — it would
      // write an empty dist/<dir>/index.mjs over the runtime. A `.ts` that
      // survives the priority pick is bundled only when the folder declares
      // it as runtime (package.json main/module -> .ts, the usebase* shape);
      // type-only folders (types-only package.json, e.g. basecomponent) get
      // a generated `.ts` companion whose d.ts is the public surface — never
      // an entry.
      if (targetFile && path.extname(targetFile) === '.ts') {
        const folderPkgPath = path.resolve(__dirname, `${process.env.INPUT_DIR + folderName}/package.json`)
        const folderPkg = fs.existsSync(folderPkgPath)
          ? JSON.parse(fs.readFileSync(folderPkgPath, 'utf8'))
          : {}
        const isRuntime = [folderPkg.main, folderPkg.module].some(f => typeof f === 'string' && f.endsWith('.ts'))

        if (!isRuntime)
          return
      }
      if (targetFile) {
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

addCore()
addFile()
addStyle()

export default ENTRY.entries
