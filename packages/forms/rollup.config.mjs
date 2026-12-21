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
const INLINE_EXTERNALS = [/@diatonicvue\/core\/.*/, /^diatonicuix\//]
const EXTERNALS = [
  ...GLOBAL_EXTERNALS,
  ...INLINE_EXTERNALS,
]

// dts-retirement: types modules land beside the runtime files (e.g. Form.ts +
// Form.vue); pick the runtime file, .vue > .js > .ts. Every `.ts` types module
// in this package is type-only, so the `.ts` fallback never wins a folder.
function resolveComponentFile(files, name) {
  return ['.vue', '.js', '.ts']
    .map(ext => files.find(file => path.extname(file) === ext && path.basename(file, ext).toLowerCase() === name.toLowerCase()))
    .find(Boolean)
}

// alias
const ALIAS_ENTRIES = [
  {
    find: /^@diatonicvue\/forms\/(.*)$/,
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
  {
    find: '@diatonicvue/forms/useform',
    replacement: path.resolve(__dirname, './src/useform/index.ts'),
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
      // dts-retirement: a `.ts`-only match is a pure types module: no runtime
      // to bundle — only its generated d.ts ships (copyDependencies +
      // renameDTSFile). Emitting it would write an empty dist/<dir>/index.mjs.
      if (targetFile && !targetFile.endsWith('.ts')) {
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

function addResolvers() {
  fs.readdirSync(path.resolve(__dirname, `${process.env.INPUT_DIR}resolvers`), { withFileTypes: true })
    .filter(dir => dir.isDirectory())
    .forEach(({ name: folderName }) => {
      const files = fs.readdirSync(path.resolve(__dirname, `${process.env.INPUT_DIR}resolvers/${folderName}`))
      // dts-retirement: the type-only index.ts companion must not displace the
      // runtime index.js — .js > .ts.
      const targetFile = resolveComponentFile(files, 'index')

      if (targetFile) {
        const input = `${process.env.INPUT_DIR}resolvers/${folderName}/${targetFile}`
        const output = `${process.env.OUTPUT_DIR}resolvers/${folderName}/index`

        ENTRY.format.es({ input, output })
      }
    })
}

function addUseForm() {
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}useform/index.ts`, output: `${process.env.OUTPUT_DIR}useform/index` })
}

function addLibrary() {
  ENTRY.format.es({ input: `${process.env.INPUT_DIR}index.ts`, output: `${process.env.OUTPUT_DIR}index` })
}

addFile()
addStyle()
addResolvers()
addUseForm()
addLibrary()

export default ENTRY.entries
