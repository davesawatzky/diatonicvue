import path from 'node:path'
import fs from 'fs-extra'
import { removeBuild, resolvePath, updatePackageJson } from '../../../scripts/build-helper.mjs'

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
    `/***************** PrimeVue (Auto-Generated) *****************/

// API
export * from '@primevue/core';

// BaseIcon
export { default as BaseIcon } from '@primevue/icons/baseicon';
export { default as BaseIconStyle } from '@primevue/icons/baseicon/style';

// Themes
export * from '@primeuix/styled';

// Utils
export * from '../utils/Utils.js';

// UseConfirm
export * from '../useconfirm/UseConfirm.js';

// UseDialog
export * from '../usedialog/UseDialog.js';

// UseToast
export * from '../usetoast/UseToast.js';

// UseStyle
export * from '../usestyle/UseStyle.js';

// Editor
export * from '../editor/Editor.vue';
export { default as Editor } from '../editor/Editor.vue';
export * from '../editor/style/EditorStyle.js';
export { default as EditorStyle } from '../editor/style/EditorStyle.js';

// Chart
export * from '../chart/Chart.vue';
export { default as Chart } from '../chart/Chart.vue';
export * from '../chart/style/ChartStyle.js';
export { default as ChartStyle } from '../chart/style/ChartStyle.js';
`,
  ],
  esm: [
    `/***************** PrimeVue (Auto-Generated) *****************/

// Utils
export * from 'primevue/utils';

// UseConfirm
export * from 'primevue/useconfirm';

// UseDialog
export * from 'primevue/usedialog';

// UseToast
export * from 'primevue/usetoast';

// UseStyle
export * from 'primevue/usestyle';
`,
  ],
}

// Runtime resolution per folder: .vue > .js > .ts. The .ts arm serves the
// js → ts parity migration (converted runtimes) and the styles migration; a
// .ts types companion beside an unconverted runtime must not hijack the
// folder export, so a .ts file only counts as a runtime when it carries a
// default export (pure types modules — menuitem, treenode — never do).
// .d.ts never matches: its stem gains a `.d`.
const RUNTIME_EXTENSIONS = ['.vue', '.js', '.ts']

function resolveRuntimeFile(dir, stem) {
  const files = fs.readdirSync(dir)

  for (const ext of RUNTIME_EXTENSIONS) {
    const file = files.find(file => path.extname(file) === ext && path.basename(file, ext).toLowerCase() === stem)

    if (file && (ext !== '.ts' || /\bexport default\b/.test(fs.readFileSync(path.join(dir, file), 'utf8')))) {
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
export * from 'primevue/${folderName}';
export { default as ${fileName} } from 'primevue/${folderName}';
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
              `export * from 'primevue/${folderName}/style';
export { default as ${subFileName} } from 'primevue/${folderName}/style';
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
fs.writeFileSync(`${INPUT_DIR}umd/primevue.js`, modules.umd.join(''))

// ESM
fs.writeFileSync(`${INPUT_DIR}index.js`, modules.esm.join(''))
fs.writeFileSync(`${INPUT_DIR}index.d.ts`, modules.esm.join(''))
