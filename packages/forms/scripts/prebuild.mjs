import path from 'node:path'
import { removeBuild, resolvePath, updatePackageJson } from '../../../scripts/build-helper.mjs'

removeBuild(import.meta.url)
updatePackageJson(path.resolve(resolvePath(import.meta.url).__dirname, '../package.json'))
