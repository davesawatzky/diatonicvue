import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

/**
 * Local rollup plugin replacing @rollup/plugin-babel: strips TypeScript
 * syntax via `ts.transpileModule` (target ES2022 — no ES5 downlevelling and
 * no runtime helpers) and emits source maps.
 *
 * Only modules that can carry TypeScript are transformed:
 *  - plain `.ts` files
 *  - rollup-plugin-vue virtual script modules (`X.vue?vue&type=script&lang.ts`)
 *
 * Everything else — `.js` files, compiled template/style virtual modules,
 * node_modules — passes through untouched, so already-compiled output is
 * never reformatted.
 *
 * Also resolves extensionless relative imports of converted `.ts` runtimes
 * (rollup's built-in resolver extension-guesses `.js`/`.mjs` but not `.ts`);
 * see `resolveId` below.
 */
export function tsPlugin() {
  return {
    name: 'ts-plugin',
    resolveId(source, importer) {
      // js-to-ts parity: a value import of a sibling converted runtime
      // (`./TreeDragDropService` from Tree.vue) fails rollup's default
      // resolution once the `.js` is gone — the built-in resolver only
      // extension-guesses `.js`/`.mjs`. Fire only when no `.js`/`.mjs`
      // sibling exists: mid-migration pairs keep `.js` priority, and no
      // green build can depend on this branch (the case resolved to a hard
      // error before). Shared by all runtime packages — strictly additive.
      if (!source.startsWith('.') || !importer) {
        return null
      }

      const base = path.resolve(path.dirname(importer.split('?')[0]), source)

      if (fs.existsSync(`${base}.js`) || fs.existsSync(`${base}.mjs`) || !fs.existsSync(`${base}.ts`)) {
        return null
      }

      return `${base}.ts`
    },
    transform(code, id) {
      if (id.includes('/node_modules/')) {
        return null
      }

      const [file, query = ''] = id.split('?', 2)
      const isTypeScript = file.endsWith('.ts') || (query.includes('type=script') && query.includes('lang.ts'))

      if (!isTypeScript) {
        return null
      }

      const result = ts.transpileModule(code, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
          // Modules are always strict; keep the emit free of a leading directive.
          noImplicitUseStrict: true,
          sourceMap: true,
        },
        fileName: file,
      })

      const errors = (result.diagnostics ?? []).filter(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error)

      if (errors.length > 0) {
        const message = errors
          .map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
          .join('\n')

        this.error({ message: `TypeScript transform failed:\n${message}`, id: file })
      }

      return {
        code: result.outputText,
        map: result.sourceMapText
          ? JSON.parse(result.sourceMapText)
          : null,
      }
    },
  }
}
