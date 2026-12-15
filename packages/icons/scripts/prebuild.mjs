import path from 'node:path'
import fs from 'fs-extra'
import { removeBuild, resolvePath, updatePackageJson } from '../../../scripts/build-helper.mjs'

removeBuild(import.meta.url)

const { __dirname, INPUT_DIR } = resolvePath(import.meta.url)
const __root = path.resolve(__dirname, '../')
const pkg = path.resolve(__root, './package.json')

updatePackageJson(path.resolve(resolvePath(import.meta.url).__dirname, '../package.json'))

// update package.json > "exports" for local
const exports = {}
const modules = {
  // usebaseicon: composable folder (no default export) — gets an exports entry
  // but stays out of the barrel, mirroring core's usebase* composables.
  ignoredFolders: ['usebaseicon'],
  esm: [
    `/***************** PrimeVue Icons (Auto-Generated) *****************/
`,
  ],
}

fs.readdirSync(path.resolve(__root, INPUT_DIR), { withFileTypes: true })
  .filter(dir => dir.isDirectory())
  .forEach(({ name: folderName }) => {
    const folderPath = path.resolve(__root, INPUT_DIR + folderName)

    const folderFiles = fs.readdirSync(folderPath)

    folderFiles.forEach((file) => {
      // Skip type mirrors: only the real module file (.vue/.js/.ts) owns the
      // exports entry — otherwise a .d.ts could nondeterministically overwrite it.
      if (file.endsWith('.d.ts'))
        return

      // dts-retirement: a `.ts` types module is the type-only companion of the
      // runtime `.vue`/`.js` — the runtime file owns the exports entry + the
      // barrel (one entry per stem; .vue > .js > .ts). A `.ts`-only folder
      // (usebaseicon) IS the runtime: it keeps its entry.
      if (file.endsWith('.ts')) {
        const stem = file.slice(0, -'.ts'.length)

        if (folderFiles.includes(`${stem}.vue`) || folderFiles.includes(`${stem}.js`))
          return
      }

      const fileName = file.split(/(.vue)$|(.js)$|(.ts)$/)[0]
      const name = fileName.toLowerCase()

      if (name === folderName || name === `${folderName}icon`) {
        const validModuleFolder = !modules.ignoredFolders.includes(folderName)

        exports[`./${folderName}`] = `./${INPUT_DIR}${folderName}/${file}`

        if (validModuleFolder) {
          modules.esm.push(
            `
// ${fileName}
export * from '@primevue/icons/${folderName}';
export { default as ${fileName} } from '@primevue/icons/${folderName}';
`,
          )
        }

        try {
          fs.readdirSync(`${folderPath}/style`).forEach((file) => {
            const subFileName = file.split(/(.js)$/)[0]
            const subName = subFileName.toLowerCase()

            if (subName === `${folderName}style`) {
              exports[`./${folderName}/style`] = `./${INPUT_DIR}${folderName}/style/${file}`

              if (validModuleFolder) {
                modules.esm.push(
                  `export * from '@primevue/icons/${folderName}/style';
export { default as ${subFileName} } from '@primevue/icons/${folderName}/style';
`,
                )
              }
            }
          })
        }
        catch {}
      }
    })
  })
exports['./*'] = './*'

// package.json
const pkgJson = JSON.parse(fs.readFileSync(pkg, { encoding: 'utf8', flag: 'r' }))

pkgJson.exports = exports

fs.writeFileSync(pkg, `${JSON.stringify(pkgJson, null, 2)}\n`)

// ESM
fs.writeFileSync(`${INPUT_DIR}index.js`, modules.esm.join(''))
fs.writeFileSync(`${INPUT_DIR}index.d.ts`, modules.esm.join(''))
