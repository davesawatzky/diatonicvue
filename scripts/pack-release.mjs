import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const defaultRepo = 'davesawatzky/diatonicvue'

const releasePackages = [
  { dir: 'packages/diatonicvue', name: 'diatonicvue', packDir: 'dist' },
  { dir: 'packages/core', name: '@diatonicvue/core', packDir: 'dist' },
  { dir: 'packages/icons', name: '@diatonicvue/icons', packDir: 'dist' },
  { dir: 'packages/themes', name: '@diatonicvue/themes', packDir: 'dist' },
  { dir: 'packages/diatonicicons', name: '@diatonicvue/diatonicicons', packDir: '.' },
  { dir: 'packages/forms', name: '@diatonicvue/forms', packDir: 'dist' },
  { dir: 'packages/metadata', name: '@diatonicvue/metadata', packDir: 'dist' },
  { dir: 'packages/auto-import-resolver', name: '@diatonicvue/auto-import-resolver', packDir: 'dist' },
  { dir: 'packages/nuxt-module', name: '@diatonicvue/nuxt-module', packDir: '.' },
]

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--version' && argv[i + 1]) {
      args.version = argv[++i]
    }
    else if (arg === '--out-dir' && argv[i + 1]) {
      args.outDir = argv[++i]
    }
    else if (arg === '--repo' && argv[i + 1]) {
      args.repo = argv[++i]
    }
    else {
      throw new Error(`Unknown or incomplete argument: ${arg}`)
    }
  }
  return args
}

function toTarballName(pkgName, version) {
  const normalized = pkgName.replace(/^@/, '').replace('/', '-')
  return `${normalized}-${version}.tgz`
}

function readCatalogDeps(workspaceYamlPath) {
  const content = fs.readFileSync(workspaceYamlPath, 'utf8')
  const catalog = {}
  let inCatalog = false

  for (const rawLine of content.split(/\r?\n/)) {
    if (/^catalog:\s*$/.test(rawLine)) {
      inCatalog = true
      continue
    }
    if (inCatalog) {
      if (rawLine.trim() === '' || rawLine.trim().startsWith('#')) {
        continue
      }
      if (!rawLine.startsWith('  ')) {
        break
      }
      const match = rawLine.match(/^\s{2}(['"]?)([^'":]+)\1:(.+)$/)
      if (match) {
        const key = match[2].trim()
        const value = match[3].trim().replace(/^['"]|['"]$/g, '')
        catalog[key] = value
      }
    }
  }

  return catalog
}

function rewriteDeps(deps, releaseUrls, catalog) {
  if (!deps) {
    return
  }
  for (const [name, spec] of Object.entries(deps)) {
    if (spec.startsWith('workspace:')) {
      if (!releaseUrls[name]) {
        throw new Error(`No release URL found for workspace dependency "${name}"`)
      }
      deps[name] = releaseUrls[name]
    }
    else if (spec === 'catalog:') {
      if (!catalog[name]) {
        throw new Error(`No catalog entry found in pnpm-workspace.yaml for "${name}"`)
      }
      deps[name] = catalog[name]
    }
  }
}

function main() {
  const { version, outDir = 'release-assets', repo = defaultRepo } = parseArgs(process.argv.slice(2))

  if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error('Expected --version <major.minor.patch>')
  }

  const tag = `v${version}`
  const resolvedOutDir = path.resolve(repoRoot, outDir)
  fs.rmSync(resolvedOutDir, { recursive: true, force: true })
  fs.mkdirSync(resolvedOutDir, { recursive: true })

  const catalog = readCatalogDeps(path.join(repoRoot, 'pnpm-workspace.yaml'))
  const releaseUrls = Object.fromEntries(
    releasePackages.map(pkg => [
      pkg.name,
      `https://github.com/${repo}/releases/download/${tag}/${toTarballName(pkg.name, version)}`,
    ]),
  )

  for (const pkgInfo of releasePackages) {
    const packRoot = path.join(repoRoot, pkgInfo.dir, pkgInfo.packDir)
    const pkgJsonPath = path.join(packRoot, 'package.json')

    if (!fs.existsSync(pkgJsonPath)) {
      throw new Error(`Missing ${pkgJsonPath}. Run the package build before packing.`)
    }

    const originalContent = fs.readFileSync(pkgJsonPath, 'utf8')
    const pkg = JSON.parse(originalContent)

    if (pkg.name !== pkgInfo.name) {
      throw new Error(`Expected package name "${pkgInfo.name}" in ${pkgJsonPath}, found "${pkg.name}"`)
    }

    pkg.version = version

    if (pkg.publishConfig) {
      for (const field of ['main', 'module', 'types', 'exports']) {
        if (pkg.publishConfig[field] !== undefined) {
          pkg[field] = pkg.publishConfig[field]
        }
      }
      delete pkg.publishConfig.directory
      delete pkg.publishConfig.linkDirectory
    }

    delete pkg.scripts
    delete pkg.devDependencies

    rewriteDeps(pkg.dependencies, releaseUrls, catalog)
    rewriteDeps(pkg.optionalDependencies, releaseUrls, catalog)
    rewriteDeps(pkg.peerDependencies, releaseUrls, catalog)

    const expectedTarball = toTarballName(pkgInfo.name, version)

    try {
      fs.writeFileSync(pkgJsonPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')

      const stdout = execFileSync('npm', ['pack', '--pack-destination', resolvedOutDir], {
        cwd: packRoot,
        encoding: 'utf8',
      }).trim()

      const producedName = stdout.split(/\r?\n/).at(-1)?.trim()
      if (!producedName) {
        throw new Error(`npm pack did not report an output tarball for ${pkgInfo.name}`)
      }

      const producedPath = path.join(resolvedOutDir, producedName)
      const expectedPath = path.join(resolvedOutDir, expectedTarball)
      if (producedName !== expectedTarball) {
        fs.renameSync(producedPath, expectedPath)
      }

      console.log(`Packed ${expectedTarball}`)
    }
    finally {
      fs.writeFileSync(pkgJsonPath, originalContent, 'utf8')
    }
  }
}

main()
