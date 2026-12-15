import fs from 'node:fs'
import process from 'node:process'

// apidoc public-surface parity harness for the dts-retirement campaign.
//
// Usage: node scripts/diff-apidoc.mjs [--semantic] <baseline.json> <current.json>
//   e.g. node scripts/diff-apidoc.mjs --semantic /tmp/apidoc-baseline.json apps/showcase/doc/common/apidoc/index.json
//
// Baseline = regenerated apidoc output from a pristine checkout of the campaign
// base commit (9738d583c), obtained in a separate git worktree so the run is
// free of working-tree state:
//   git worktree add /tmp/apidoc-base 9738d583c
//   (remap node_modules symlinks into the worktree, copy apps/showcase/.nuxt)
//   cd <worktree>/apps/showcase && node ./scripts/build-apidoc.mjs
//   cp doc/common/apidoc/index.json /tmp/apidoc-baseline.json
//
//   --semantic  normalize three classes of semantically-neutral noise before comparing:
//               1. union-member ORDER at `.type` paths — TypeScript unions are
//                  unordered ("a" | "b" === "b" | "a"); typedoc's reflection order is
//                  program-state-sensitive (environmental), producing reorder diffs in
//                  untouched modules (verified batch 1.3: pristine worktree at the same
//                  commit does not reproduce them; the dirty tree does).
//               2. whitespace-ONLY differences at `.default` paths — default object
//                  literals are re-serialized with varying indentation.
//               3. `.props` / `.methods` array INDEX SHIFTS — props entries and
//                  emits-interface methods are aligned by name, so adding/removing
//                  an entry no longer cascades false positional diffs onto every
//                  later one (first hits: batches 1.6 props, 1.8 methods).
//                  Additions/removals are reported as `.props[<name>]: ADDED/REMOVED`.
//               Reports ONLY true membership/structural changes; `.default` content
//               changes, descriptions, names and structure are compared exactly.
const args = process.argv.slice(2)
const semantic = args.includes('--semantic')
const [fileA, fileB] = args.filter(a => a !== '--semantic')
const a = JSON.parse(fs.readFileSync(fileA, 'utf8'))
const b = JSON.parse(fs.readFileSync(fileB, 'utf8'))
const diffs = []

function type(v) {
  if (v === null)
    return 'null'
  if (Array.isArray(v))
    return 'array'
  return typeof v
}

function collapseWs(s) {
  return s.replace(/\s+/g, ' ').trim()
}

// Split a type string on top-level '|' characters, respecting nesting + quotes.
function splitUnion(s) {
  const parts = []
  let depth = 0
  let cur = ''
  let inStr = false
  let strCh = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (inStr) {
      cur += c
      if (c === strCh && s[i - 1] !== '\\')
        inStr = false
      continue
    }
    if (c === '"' || c === '\'' || c === '`') {
      inStr = true
      strCh = c
      cur += c
      continue
    }
    if (c === '<' || c === '(' || c === '[' || c === '{') {
      depth++
      cur += c
      continue
    }
    if (c === '>' || c === ')' || c === ']' || c === '}') {
      depth--
      cur += c
      continue
    }
    if (c === '|' && depth === 0) {
      parts.push(cur.trim())
      cur = ''
      continue
    }
    cur += c
  }
  if (cur.trim())
    parts.push(cur.trim())
  return parts
}

// Normalize a type string: sort union members at every nesting level
// (balanced <...> / (...) / [...] groups; {...} object literals only get
// whitespace collapsed). Self-recursive — no forward references.
function normSegment(s) {
  let out = ''
  let i = 0
  const n = s.length
  while (i < n) {
    const c = s[i]
    if (c === '<' || c === '(' || c === '[' || c === '{') {
      const close = {
        '<': '>',
        '(': ')',
        '[': ']',
        '{': '}',
      }[c]
      let depth = 0
      let j = i
      let inStr = false
      let strCh = ''
      for (; j < n; j++) {
        const d = s[j]
        if (inStr) {
          if (d === strCh && s[j - 1] !== '\\')
            inStr = false
          continue
        }
        if (d === '"' || d === '\'' || d === '`') {
          inStr = true
          strCh = d
          continue
        }
        if (d === c) {
          depth++
        }
        else if (d === close) {
          depth--
          if (depth === 0)
            break
        }
      }
      const inner = s.slice(i + 1, j)
      let normedInner
      if (c === '{') {
        normedInner = collapseWs(inner)
      }
      else {
        const parts = splitUnion(inner)
        if (parts.length > 1)
          normedInner = parts.map(p => normSegment(p)).sort().join(' | ')
        else
          normedInner = normSegment(inner)
      }
      out += c + normedInner + (s[j] || '')
      i = j + 1
    }
    else {
      out += c
      i += 1
    }
  }
  return out
}

function normType(s) {
  if (typeof s !== 'string')
    return s
  const parts = splitUnion(s)
  if (parts.length > 1)
    return parts.map(p => normSegment(p)).sort().join(' | ')
  return normSegment(s)
}

function walk(x, y, p) {
  const tx = type(x)
  const ty = type(y)
  if (tx !== ty) {
    diffs.push(`${p}: type ${tx} -> ${ty}`)
    return
  }
  if (tx === 'object') {
    for (const k of new Set([
      ...Object.keys(x),
      ...Object.keys(y),
    ])) {
      if (!(k in x)) {
        diffs.push(`${p}.${k}: ADDED`)
        continue
      }
      if (!(k in y)) {
        diffs.push(`${p}.${k}: REMOVED`)
        continue
      }
      walk(x[k], y[k], `${p}.${k}`)
    }
    return
  }
  if (tx === 'array') {
    // Semantic mode: align arrays of named objects (typedoc props entries and
    // emits-interface methods) by name instead of position. Inserting/removing
    // an entry shifts every later index and produces a cascade of false
    // positional diffs (first hits: ToggleButton ariaLabel addition, batch
    // 1.6 — props; TabMenu update:activeIndex addition, batch 1.8 — methods).
    // Declaration order is not semantically meaningful; names, types,
    // defaults, descriptions and additions/removals are still compared
    // exactly. Parameter arrays stay positional (order is meaningful there).
    // Falls back to positional comparison for anything that is not a
    // named-object array (or has duplicate names).
    const isNamedObjArray = arr => arr.every(e => e !== null && typeof e === 'object' && !Array.isArray(e) && typeof e.name === 'string')
    const uniqueNames = arr => new Set(arr.map(e => e.name)).size === arr.length
    const alignedByPath = p.endsWith('.props') || p.endsWith('.methods')
    if (semantic && alignedByPath && isNamedObjArray(x) && isNamedObjArray(y) && uniqueNames(x) && uniqueNames(y)) {
      const yByName = new Map(y.map(e => [e.name, e]))
      const xNames = new Set()
      for (const e of x) {
        xNames.add(e.name)
        const ye = yByName.get(e.name)
        if (ye === undefined)
          diffs.push(`${p}[${e.name}]: REMOVED`)
        else
          walk(e, ye, `${p}[${e.name}]`)
      }
      for (const e of y) {
        if (!xNames.has(e.name)) {
          diffs.push(`${p}[${e.name}]: ADDED`)
        }
      }
      return
    }
    if (x.length !== y.length)
      diffs.push(`${p}: length ${x.length} -> ${y.length}`)
    for (let i = 0; i < Math.min(x.length, y.length); i++)
      walk(x[i], y[i], `${p}[${i}]`)
    return
  }
  // leaf
  let vx = x
  let vy = y
  if (semantic && typeof x === 'string' && typeof y === 'string') {
    if (p.endsWith('.type')) {
      vx = normType(x)
      vy = normType(y)
    }
    else if (p.endsWith('.default')) {
      // default object literals are re-serialized with varying indentation;
      // suppress whitespace-ONLY differences, report content changes raw.
      if (collapseWs(x) === collapseWs(y))
        return
    }
  }
  if (vx !== vy)
    diffs.push(`${p}: ${JSON.stringify(x)} -> ${JSON.stringify(y)}`)
}

walk(a, b, '')
console.log(diffs.length
  ? diffs.join('\n')
  : 'IDENTICAL')
let suffix = ''
if (semantic)
  suffix = ' [semantic: union order + default whitespace normalized]'
console.log(`\n${diffs.length} differing path(s)${suffix}`)
