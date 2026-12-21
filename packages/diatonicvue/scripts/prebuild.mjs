import path from 'node:path'
import fs from 'fs-extra'
import { isTsRuntimeModule, removeBuild, resolvePath, updatePackageJson } from '../../../scripts/build-helper.mjs'

removeBuild(import.meta.url)

const { __dirname, INPUT_DIR } = resolvePath(import.meta.url)
const __root = path.resolve(__dirname, '../')
const pkg = path.resolve(__root, './package.json')

updatePackageJson(pkg)

// update package.json > "exports" for local
const exports = {}
const modules = {
  ignoredFolders: [
    'useconfirm',
    'usedialog',
    'usetoast',
    'usestyle',
    'editor',
    'chart',
    'utils',
  ],
  umd: [
    `/***************** DiatonicVue (Auto-Generated) *****************/

// API
export * from '@diatonicvue/core';

// BaseIcon
export { default as BaseIcon } from '@diatonicvue/icons/baseicon';
export { default as BaseIconStyle } from '@diatonicvue/icons/baseicon/style';

// Themes
export * from 'diatonicuix/styled';

// Utils
export * from '../utils/Utils.ts';

// UseConfirm
export * from '../useconfirm/UseConfirm.ts';

// UseDialog
export * from '../usedialog/UseDialog.ts';

// UseToast
export * from '../usetoast/UseToast.ts';

// UseStyle
export * from '../usestyle/UseStyle.ts';

// Editor
export * from '../editor/Editor.vue';
export { default as Editor } from '../editor/Editor.vue';
export * from '../editor/style/EditorStyle.ts';
export { default as EditorStyle } from '../editor/style/EditorStyle.ts';

// Chart
export * from '../chart/Chart.vue';
export { default as Chart } from '../chart/Chart.vue';
export * from '../chart/style/ChartStyle.ts';
export { default as ChartStyle } from '../chart/style/ChartStyle.ts';
`,
  ],
  esm: [
    `/***************** DiatonicVue (Auto-Generated) *****************/

// Utils
export * from 'diatonicvue/utils';

// UseConfirm
export * from 'diatonicvue/useconfirm';

// UseDialog
export * from 'diatonicvue/usedialog';

// UseToast
export * from 'diatonicvue/usetoast';

// UseStyle
export * from 'diatonicvue/usestyle';
`,
  ],
}

// Runtime resolution per folder: .vue > .js > .ts. The .ts arm serves the
// js → ts parity migration (converted runtimes) and the styles migration; a
// .ts types companion beside an unconverted runtime must not hijack the
// folder export, so a .ts file only counts as a runtime when it carries a
// value export (isTsRuntimeModule — pure types modules never do).
// .d.ts never matches: its stem gains a `.d`.
const RUNTIME_EXTENSIONS = ['.vue', '.js', '.ts']

function resolveRuntimeFile(dir, stem) {
  const files = fs.readdirSync(dir)

  for (const ext of RUNTIME_EXTENSIONS) {
    const file = files.find(file => path.extname(file) === ext && path.basename(file, ext).toLowerCase() === stem)

    if (file && (ext !== '.ts' || isTsRuntimeModule(path.join(dir, file)))) {
      return file
    }
  }
}

fs.readdirSync(path.resolve(__root, INPUT_DIR), { withFileTypes: true })
  .filter(dir => dir.isDirectory())
  .forEach(({ name: folderName }) => {
    const folderPath = path.resolve(__root, INPUT_DIR + folderName)
    const file = resolveRuntimeFile(folderPath, folderName)

    if (file) {
      const fileName = path.basename(file, path.extname(file))
      const validModuleFolder = !modules.ignoredFolders.includes(folderName)

      exports[`./${folderName}`] = `./${INPUT_DIR}${folderName}/${file}`

      if (validModuleFolder) {
        modules.umd.push(
          `
// ${fileName}
export * from '../${folderName}/${file}';
export { default as ${fileName} } from '../${folderName}/${file}';
`,
        )
        modules.esm.push(
          `
// ${fileName}
export * from 'diatonicvue/${folderName}';
export { default as ${fileName} } from 'diatonicvue/${folderName}';
`,
        )
      }

      try {
        const styleFile = resolveRuntimeFile(`${folderPath}/style`, `${folderName}style`)

        if (styleFile) {
          const subFileName = path.basename(styleFile, path.extname(styleFile))

          exports[`./${folderName}/style`] = `./${INPUT_DIR}${folderName}/style/${styleFile}`

          if (validModuleFolder) {
            modules.umd.push(
              `export * from '../${folderName}/style/${styleFile}';
export { default as ${subFileName} } from '../${folderName}/style/${styleFile}';
`,
            )
            modules.esm.push(
              `export * from 'diatonicvue/${folderName}/style';
export { default as ${subFileName} } from 'diatonicvue/${folderName}/style';
`,
            )
          }
        }
      }
      catch {}
    }
  })
exports['./*'] = './*'

// package.json
const pkgJson = JSON.parse(fs.readFileSync(pkg, { encoding: 'utf8', flag: 'r' }))

pkgJson.exports = exports

fs.writeFileSync(pkg, `${JSON.stringify(pkgJson, null, 2)}\n`)

// UMD
fs.writeFileSync(`${INPUT_DIR}umd/diatonicvue.js`, modules.umd.join(''))

// ESM
fs.writeFileSync(`${INPUT_DIR}index.js`, modules.esm.join(''))
fs.writeFileSync(`${INPUT_DIR}index.d.ts`, modules.esm.join(''))
