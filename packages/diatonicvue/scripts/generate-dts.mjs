#!/usr/bin/env node
/**
 * Generates the public declaration surface (.d.ts) for component packages
 * (diatonicvue by default; icons/forms/core via `--package`) from their sibling
 * types modules (`src/<dir>/<Component>.ts`).
 *
 * The types module is the source of truth for the public API shapes
 * (<Component>Props / <Component>Slots / <Component>Emits / PT family /
 * data-shape types). Types modules come in three shapes:
 *
 * - **component** — exports the full macro triple (`<Component>Props` /
 *   `<Component>Slots` / `<Component>Emits`); the script emits its
 *   declarations and assembles the component wrapper (module JSDoc,
 *   `DefineComponent` default export, `GlobalComponents` augmentation).
 * - **directive** — exports the `<Component>DirectiveBinding` shape; the
 *   script emits its declarations and assembles the directive wrapper
 *   (module JSDoc, bare `ObjectDirective` default export, no
 *   `GlobalComponents` augmentation — directives are never globally
 *   registered).
 * - **pure data-shape** — shared interfaces with no props home (`MenuItem`,
 *   `TreeNode`, …); the emitted declarations stand alone.
 * - **runtime** — merged modules from the js → ts parity migration that
 *   carry the runtime's own default export (the directive/component object);
 *   the emitted declarations stand alone — wrapper synthesis is skipped so
 *   the default export is not duplicated.
 * - **style** — `<Name>Style` modules under `src/<dir>/style/`: type-only
 *   companions of the runtime `.js` (classes enum + style interface); the
 *   emitted declarations stand alone and the d.ts stays the checked-in public
 *   type surface. CLI dir is `<component>/style` (e.g. `button/style`).
 *
 * Formatting is normalized with eslint in both modes.
 *
 * Usage:
 *   node ./scripts/generate-dts.mjs                 # all types modules found
 *   node ./scripts/generate-dts.mjs badge           # specific component dirs
 *   node ./scripts/generate-dts.mjs button/style    # specific style modules
 *   node ./scripts/generate-dts.mjs --package forms form   # another package
 *
 * `--package <name>` regenerates a monorepo package other than the one owning
 * this script (icons/forms/core — phase 2 of tasks/plan-dts-retirement.md).
 * Pass explicit dirs for those packages: their src trees also contain RUNTIME
 * `.ts` modules (icons `usebaseicon`, core `usebase*`) whose hand-written d.ts
 * mirrors are deliberately not generated (surface parity; see the todo record).
 *
 * The output is checked in; CI drift-checks by regenerating and diffing
 * (wired in Phase 3 of tasks/plan-dts-retirement.md).
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(scriptDir, '../../..')

// --package <name> selects the monorepo package to regenerate (phase 2:
// icons/forms/core run the same generator against their own src/tsconfig);
// default = the package owning this script (diatonicvue).
const argv = process.argv.slice(2)
const packageFlagIndex = argv.indexOf('--package')
const packageName = packageFlagIndex !== -1
  ? argv[packageFlagIndex + 1]
  : null

if (packageFlagIndex !== -1) {
  argv.splice(packageFlagIndex, 2)
}

const pkgRoot = packageName
  ? path.resolve(repoRoot, 'packages', packageName)
  : path.resolve(scriptDir, '..')
const srcDir = path.join(pkgRoot, 'src')

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Internal runtime helpers ship inside their folder's bundle (imported by the
 * component, no exports entry of their own, not referenced by the folder's
 * generated d.ts) and get no standalone declarations: postbuild's
 * `renameDTSFile(OUTPUT_DIR, 'index')` collapses every `dist/<folder>/*.d.ts`
 * to `index.d.ts`, so a second d.ts in the same folder would silently
 * overwrite the folder's public types (readdir order decides the survivor).
 */
const INTERNAL_RUNTIME_HELPERS = new Set([
  'tree/TreeDragDropService',
  // Core B: runtime constant modules converted to .ts; their published types
  // live in api/Api.ts (export declare const ...), so these get no standalone
  // declarations — a second d.ts in the api folder would lose the postbuild
  // index.d.ts collapse to readdir order.
  'api/FilterMatchMode',
  'api/FilterOperator',
  'api/DiatonicIcons',
  'api/ToastSeverity',
])

/**
 * Collects the pure-TS types modules by walking `src/` recursively: component
 * siblings (`src/<dir>/<Component>.ts`), style modules (`src/<dir>/style/`),
 * root-level modules (`src/*.ts` — forms' types.ts/index.ts) and nested
 * modules (`src/resolvers/<name>/index.ts`). `dir` is the src-relative
 * directory ('' for root modules) so the CLI filter and the emit/target paths
 * (rootDir-relative) resolve consistently.
 */
function findTypesModules() {
  const found = []
  const walk = (dirRel) => {
    const dirPath = path.join(srcDir, dirRel)
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        walk(dirRel
          ? `${dirRel}/${entry.name}`
          : entry.name)
      }
      // Specs are tests, not types modules: skipped since the phase that
      // converted them from .js to .ts — plain tsc cannot resolve their .vue
      // imports (no vue-tsc here), which rejected the whole emit, and
      // declarations for tests are meaningless anyway.
      else if (
        entry.name.endsWith('.ts')
        && !entry.name.endsWith('.d.ts')
        && !entry.name.endsWith('.spec.ts')
      ) {
        const name = entry.name.replace(/\.ts$/, '')
        const rel = dirRel
          ? `${dirRel}/${name}`
          : name

        if (!INTERNAL_RUNTIME_HELPERS.has(rel)) {
          found.push({
            dir: dirRel,
            name,
            file: path.join(dirPath, entry.name),
          })
        }
      }
    }
  }
  walk('')
  return found.sort((a, b) => a.dir.localeCompare(b.dir))
}

/**
 * The wrapper references `DefineComponent`; make sure the '@diatonicvue/core'
 * type import carries it (merged + sorted, matching the hand-written shape).
 */
function ensureDefineComponentImport(content) {
  const re = /import type \{([^}]*)\} from '@diatonicvue\/core'/
  const match = content.match(re)
  if (match) {
    const specs = match[1]
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
    if (!specs.includes('DefineComponent')) {
      specs.push('DefineComponent')
      specs.sort((a, b) => a.localeCompare(b))
      return content.replace(re, `import type { ${specs.join(', ')} } from '@diatonicvue/core'`)
    }
    return content
  }
  // No core import at all: insert one after the last existing import.
  const imports = [
    ...content.matchAll(/^import .*$/gm),
  ]
  const anchor = imports.at(-1)
  if (!anchor) {
    throw new Error('Cannot place DefineComponent import: no import statements found')
  }
  const at = anchor.index + anchor[0].length
  return `${content.slice(0, at)}\nimport type { DefineComponent } from '@diatonicvue/core'\n${content.slice(at)}`
}

/**
 * The directive wrapper references `ObjectDirective`; make sure the 'vue'
 * type import carries it (merged + sorted — the types module body only uses
 * `DirectiveBinding`, so tsc emit would otherwise drop `ObjectDirective`).
 */
function ensureObjectDirectiveImport(content) {
  const re = /import type \{([^}]*)\} from 'vue'/
  const match = content.match(re)
  if (match) {
    const specs = match[1]
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
    if (!specs.includes('ObjectDirective')) {
      specs.push('ObjectDirective')
      specs.sort((a, b) => a.localeCompare(b))
      return content.replace(re, `import type { ${specs.join(', ')} } from 'vue'`)
    }
    return content
  }
  // No vue import at all: insert one after the last existing import.
  const imports = [
    ...content.matchAll(/^import .*$/gm),
  ]
  const anchor = imports.at(-1)
  if (!anchor) {
    throw new Error('Cannot place ObjectDirective import: no import statements found')
  }
  const at = anchor.index + anchor[0].length
  return `${content.slice(0, at)}\nimport type { ObjectDirective } from 'vue'\n${content.slice(at)}`
}

/**
 * Component types modules export the full macro triple; pure data-shape
 * modules (MenuItem, TreeNode, …) do not and skip the wrapper.
 */
function isComponentModule(name, content) {
  return ['Props', 'Slots', 'Emits'].every(kind =>
    new RegExp(`export (?:declare )?(?:interface|type) ${name}${kind}\\b`).test(content),
  )
}

/**
 * Directive types modules export the `<Component>DirectiveBinding` shape
 * (the directive-value contract) instead of the macro triple; they get the
 * directive wrapper (bare `ObjectDirective` default export, no
 * `GlobalComponents` augmentation — directives are never globally
 * registered) instead of the component wrapper.
 *
 * BadgeDirective is the one directive whose name already ends in
 * "Directive" — its binding interface is `BadgeDirectiveBinding`, so the
 * `Directive` infix is optional in the detection pattern.
 */
function isDirectiveModule(name, content) {
  return new RegExp(`export (?:declare )?(?:interface|type) ${name}(?:Directive)?Binding\\b`).test(content)
}

/**
 * Parses the preserved header JSDoc of the emitted declarations for the
 * wrapper's description and optional live-demo URL.
 */
function parseHeaderInfo(name, content) {
  const headerMatch = content.match(/^\/\*\*\n([\s\S]*?)\n ?\*\/\n/)
  if (!headerMatch) {
    throw new Error(`${name}: emitted declarations have no header JSDoc (expected @module block)`)
  }
  const header = headerMatch[1]
  const lines = header
    .split('\n')
    .map(l => l.replace(/^\s*\*\s?/, ''))
  // Description = content lines from the first non-blank line until the first
  // blank line or tag line (@/[...). Multi-line descriptions are joined with
  // the JSDoc continuation prefix so the wrapper reproduces the hand-written
  // shape (e.g. ContextMenu's two-sentence description spans two ` * ` lines).
  // Deprecated components (AccordionTab, TabView) carry `@deprecated` lines
  // ahead of the description; they are collected and re-emitted on top of the
  // wrapper JSDoc (hand-written shape).
  const descriptionLines = []
  const leadingTags = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      if (descriptionLines.length)
        break
      continue
    }
    if (trimmed.startsWith('@')) {
      if (descriptionLines.length)
        break
      leadingTags.push(trimmed)
      continue
    }
    if (trimmed.startsWith('['))
      break
    descriptionLines.push(trimmed)
  }
  const description = descriptionLines.join('\n * ')
  const urlMatch = header.match(/\[Live Demo\]\((https?:\/\/[^)\s]+)\)/)
  if (!description) {
    throw new Error(
      `${name}: could not extract description from header JSDoc`,
    )
  }
  // The live-demo URL is optional: the rebrand stripped the upstream
  // [Live Demo] lines from every types-module header, so the wrappers only
  // emit the link when a header still carries one.
  const url = urlMatch
    ? (urlMatch[1].endsWith('/')
        ? urlMatch[1]
        : `${urlMatch[1]}/`)
    : null
  return {
    description,
    url,
    leadingTags,
  }
}

/**
 * Assembles the component wrapper: module JSDoc, `DefineComponent` default
 * export, and the `GlobalComponents` augmentation. The optional
 * `<Component>Methods` generic is appended when the types module exports it.
 */
function buildWrapper(name, content) {
  for (const kind of ['Props', 'Slots', 'Emits']) {
    const re = new RegExp(`export (?:declare )?(?:interface|type) ${name}${kind}\\b`)
    if (!re.test(content)) {
      throw new Error(`${name}: types module does not export ${name}${kind}`)
    }
  }
  const hasMethods = new RegExp(`export (?:declare )?(?:interface|type) ${name}Methods\\b`).test(
    content,
  )
  const { description, url, leadingTags } = parseHeaderInfo(name, content)
  const typeArgs = [
    `${name}Props`,
    `${name}Slots`,
    `${name}Emits`,
    ...(hasMethods
      ? [`${name}Methods`]
      : []),
  ].join(', ')

  // Deprecated components keep the `@deprecated` line(s) on top of the
  // wrapper JSDoc — hand-written shape: tag line(s), blank comment line,
  // then the title (AccordionTab, TabView).
  const tagBlock = leadingTags.length
    ? `\n * ${leadingTags.join('\n * ')}\n *`
    : ''

  return `
/**${tagBlock}
 * **DiatonicVue - ${name}**
 *
 * _${description}_
 *${url
    ? `\n * [Live Demo](${url})`
    : ''}
 * --- ---
 * ![DiatonicVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 * @group Component
 *
 */
declare const ${name}: DefineComponent<${typeArgs}>

declare module 'vue' {
  export interface GlobalComponents {
    ${name}: DefineComponent<${typeArgs}>
  }
}

export default ${name}
`
}

/**
 * Assembles the directive wrapper: module JSDoc (no `@group` tag) and the
 * bare `ObjectDirective` default export. Directives are not globally
 * registered, so there is no `GlobalComponents` augmentation (hand-written
 * shape). The description and optional live-demo URL derive from the header
 * JSDoc — the single source of truth (component-wrapper contract).
 */
function buildDirectiveWrapper(name, content) {
  const { description, url, leadingTags } = parseHeaderInfo(name, content)

  // Deprecated directives keep the `@deprecated` line(s) on top of the
  // wrapper JSDoc (component-wrapper contract).
  const tagBlock = leadingTags.length
    ? `\n * ${leadingTags.join('\n * ')}\n *`
    : ''

  return `
/**${tagBlock}
 * **DiatonicVue - ${name}**
 *
 * _${description}_
 *${url
    ? `\n * [Live Demo](${url})`
    : ''}
 * --- ---
 * ![DiatonicVue](https://primefaces.org/cdn/primevue/images/logo-100.png)
 *
 */
declare const ${name}: ObjectDirective

export default ${name}
`
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const args = argv.filter(a => !a.startsWith('-'))

// Safety: icons/core keep RUNTIME `.ts` modules in src (usebaseicon, usebase*)
// whose hand-written d.ts mirrors are load-bearing and deliberately not
// generated (surface parity — see tasks/plan-dts-retirement.md phase 2). A
// no-args run would pick them up and rewrite their d.ts with inferred types,
// silently narrowing the public surface. Those packages require explicit dirs.
const RUNTIME_TS_PACKAGES = ['icons', 'core']
if (RUNTIME_TS_PACKAGES.includes(packageName) && !args.length) {
  console.error(
    `@diatonicvue/${packageName} has runtime .ts modules (usebase*) whose d.ts mirrors are hand-maintained.\n`
    + `Pass explicit dirs, e.g.: node ./scripts/generate-dts.mjs --package ${packageName} bars angleup ...`,
  )
  process.exit(1)
}

const all = findTypesModules()
const modules = args.length
  ? all.filter(m => args.includes(m.dir))
  : all

if (!modules.length) {
  console.error(
    `No types modules found${args.length
      ? ` for: ${args.join(', ')}`
      : ''}`,
  )
  process.exit(1)
}

// Emit declarations for the types modules (one program, one emit).
const configPath = path.join(pkgRoot, 'tsconfig.json')
const configFile = ts.readConfigFile(configPath, ts.sys.readFile)
if (configFile.error) {
  console.error(ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'))
  process.exit(1)
}
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, pkgRoot)

const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), `${packageName ?? 'diatonicvue'}-dts-`))
try {
  const options = {
    ...parsed.options,
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
    incremental: false,
    rootDir: srcDir,
    outDir: tmpOut,
  }
  const program = ts.createProgram({
    rootNames: modules.map(m => m.file),
    options,
  })

  const moduleNames = new Set(modules.map(m => m.file))
  const ownDiagnostics = ts
    .getPreEmitDiagnostics(program)
    .filter(d => d.file && moduleNames.has(d.file.fileName))
  if (ownDiagnostics.length) {
    console.error(
      ts.formatDiagnosticsWithColorAndContext(ownDiagnostics, {
        getCanonicalFileName: f => f,
        getCurrentDirectory: () => pkgRoot,
        getNewLine: () => '\n',
      }),
    )
    console.error('Refusing to generate: type errors in types modules.')
    process.exit(1)
  }

  const emitResult = program.emit()
  if (emitResult.diagnostics.length) {
    console.error(
      ts.formatDiagnosticsWithColorAndContext(emitResult.diagnostics, {
        getCanonicalFileName: f => f,
        getCurrentDirectory: () => pkgRoot,
        getNewLine: () => '\n',
      }),
    )
    process.exit(1)
  }

  // Assemble each declaration file (component wrapper for component
  // modules, directive wrapper for directive modules; pure data-shape and
  // runtime modules stand alone).
  const generated = []
  for (const m of modules) {
    const emittedPath = path.join(tmpOut, m.dir, `${m.name}.d.ts`)
    if (!fs.existsSync(emittedPath)) {
      console.error(`Expected emit not found: ${emittedPath}`)
      process.exit(1)
    }
    let content = fs.readFileSync(emittedPath, 'utf8')
    // Runtime modules (js → ts parity migration) carry their own default
    // export in the emit — assembling a wrapper would duplicate it, so the
    // emitted declarations stand alone (AD-2).
    const hasOwnDefaultExport = /\bexport default\b/.test(content)

    if (!hasOwnDefaultExport) {
      if (isComponentModule(m.name, content)) {
        content = ensureDefineComponentImport(content)
        content = `${content.trimEnd()}\n${buildWrapper(m.name, content)}`
      }
      else if (isDirectiveModule(m.name, content)) {
        content = ensureObjectDirectiveImport(content)
        content = `${content.trimEnd()}\n${buildDirectiveWrapper(m.name, content)}`
      }
    }
    const target = path.join(srcDir, m.dir, `${m.name}.d.ts`)
    fs.writeFileSync(target, content)
    generated.push(target)
    console.log(`generated ${path.relative(repoRoot, target)}`)
  }

  // Normalize to house style (deterministic; part of the generator contract).
  execFileSync(
    process.execPath,
    [
      path.join(repoRoot, 'node_modules', 'eslint', 'bin', 'eslint.js'),
      '--fix',
      ...generated,
    ],
    { cwd: repoRoot, stdio: 'inherit' },
  )
  console.log(`\n${generated.length} declaration file(s) generated.`)
}
finally {
  fs.rmSync(tmpOut, { recursive: true, force: true })
}
