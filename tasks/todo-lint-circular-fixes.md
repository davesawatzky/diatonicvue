# Task Record: lint:fix ESLintCircularFixesWarning — pt:* PT attributes

Date: 2026-12-12 · Branch: `master` · Status: fixed, committed with this record

Report (user, 2026-12-12): ran `pnpm lint:fix` (root `eslint . --fix`) and hit a "circular code error".

## Triage

- **Reproduced**: `pnpm lint:fix` exits 0 but emits `ESLintCircularFixesWarning: Circular fixes detected while fixing …` (process warning, not an error) for exactly two files: `apps/showcase/doc/orderlist/BasicDoc.vue` (line 88) and `apps/showcase/doc/orderlist/pt/PTViewer.vue` (line 21). ESLint discards ALL fixes for a file when circular fixes are detected — including the two `vue/attribute-hyphenation` warnings it reports there (the repo's long-standing "2 warnings potentially fixable" baseline item).
- **Localized**: single fixable message per file — `vue/attribute-hyphenation`: "Attribute 'pt:pcListbox:root' must be hyphenated." / "Attribute 'pt:pcList:root' must be hyphenated."
- **Reduced**: probe script (ESLint Node API, fix-loop iteration; deleted after use) proved the proposed fix is a **literal no-op**: `before === after === "pt:pcListbox:root"`.

## Root cause — eslint-plugin-vue 10.13.0 bug (report/fix mismatch on colons)

Traced through `dist/rules/attribute-hyphenation.js` + `dist/utils/casing.js`:

1. **Report check** (`isIgnoredAttribute`): `value.toLowerCase() === value` — any uppercase trips it; colons are irrelevant. `pt:pcListbox:root` → flagged.
2. **Fix check** (`getExactConverter("kebab-case")`): computes `kebabCase('pt:pcListbox:root')` → `pt:pc-listbox:root`, then validates via `isKebabCase` → `hasSymbols` character class **includes `:`** → validation fails → the exact converter **returns the original string** ("if the converted result is not in correct case, the original value is returned").
3. **Result**: `fixer.replaceText(node.key, <identical text>)` → no-op fix → ESLint's fix loop re-lints, gets the same no-op fix, never converges → `ESLintCircularFixesWarning`, file's fixes discarded.

Any colon-containing camelCase attribute on a custom component hits this. In this repo only the two orderlist docs use camelCase PT attributes (`pt:pcListbox:root` ×4 occurrences, `pt:pcList:root` ×1 — the other `pt:x:y` doc attributes like `pt:content:class` are all-lowercase and never reportable).

**Pre-existing, surfaced by this run — not caused by the session's commits**: the doc files (last touched `15cf74661`), `eslint.config.mjs` (last touched `60e5dddf9`), and the plugin version are all untouched by `7dddb62cc`/`f0429bb5d`/`8dc1d4f24`. The bug only manifests with `--fix`; every prior baseline run was plain `eslint .`, which never exercises the fix machinery.

## Fix

`eslint.config.mjs` — new config block after the Public API constraints block:

```
'vue/attribute-hyphenation': ['warn', 'always', { ignore: ['pt:'] }],
```

- Uses the rule's own sanctioned `ignore` option (schema-checked: non-empty, not `:exit`-suffixed; matching is substring `value.includes(attr)`).
- Severity/options preserved from antfu's default (`[1]` = warn, "always") — only the ignore list added.
- **Semantically correct, not just a workaround**: `pt:*` attributes are DiatonicVue PassThrough system attributes; their inner segments are DiatonicVue internal names (`pcListbox`) where camelCase is meaningful — hyphenating them could change PT matching. The config comment documents both reasons + the upstream bug so the override survives plugin updates.
- Future-proof: any new doc using `pt:pcXxx:yyy` won't trigger it.
- Upstream: the report/fix mismatch is an eslint-plugin-vue bug; if a future plugin release fixes it, this override can be dropped.

## Verification

- ✅ The two files: 0 problems.
- ✅ Full `pnpm lint:fix`: exit 0 · **zero** `ESLintCircularFixesWarning` · **303 warnings** (305 − exactly the 2 no-ops; no collateral suppression — the ignore only ever matched the two reported attributes) · no files modified by the fix pass (the "2 fixable" baseline item is gone with the no-ops).
- ✅ Tree contains only `eslint.config.mjs` + this record.

## Notes

- `ignore: ['pt:']` substring matching has theoretical over-breadth (an attribute literally containing `pt:` mid-name, e.g. `script:`), but the rule's blast radius is style-only (hyphenation of custom-component attributes) — a false ignore would be a cosmetic miss at worst, and no such attribute exists in the repo.
- Probe script (`.circular-probe.mjs`, repo root) deleted after diagnosis — not committed.