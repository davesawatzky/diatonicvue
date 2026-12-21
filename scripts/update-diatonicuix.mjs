import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

export function selectTarball(release) {
  if (!release || release.draft !== false || release.prerelease !== false || !/^v\d+\.\d+\.\d+$/.test(release.tag_name) || !Array.isArray(release.assets)) {
    throw new Error('DiatonicUIX latest release is not a valid stable release')
  }
  const asset = `diatonicuix-${release.tag_name.slice(1)}.tgz`
  if (!release.assets.some(item => item.name === asset && item.state === 'uploaded')) {
    throw new Error(`DiatonicUIX release ${release.tag_name} is missing uploaded asset ${asset}`)
  }
  return `https://github.com/davesawatzky/diatonicuix/releases/download/${release.tag_name}/${asset}`
}

export function updateCatalog(workspace, tarball) {
  const lines = workspace.split('\n')
  const start = lines.findIndex(line => /^catalog:\s*$/.test(line))
  if (start === -1) {
    throw new Error('Default pnpm catalog not found')
  }

  const entries = []
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\S/.test(lines[i]) && !lines[i].startsWith('#')) {
      break
    }
    if (lines[i].startsWith('  diatonicuix:')) {
      entries.push(i)
    }
  }
  if (entries.length !== 1) {
    throw new Error('Expected exactly one diatonicuix entry in the default pnpm catalog')
  }
  lines[entries[0]] = `  diatonicuix: ${tarball}`
  return lines.join('\n')
}

async function main() {
  let input = ''
  for await (const chunk of process.stdin) {
    input += chunk
  }
  const release = JSON.parse(input)
  const tarball = selectTarball(release)
  const workspacePath = fileURLToPath(new URL('../pnpm-workspace.yaml', import.meta.url))
  const workspace = fs.readFileSync(workspacePath, 'utf8')
  const updated = updateCatalog(workspace, tarball)
  const changed = updated !== workspace
  if (changed) {
    fs.writeFileSync(workspacePath, updated)
  }
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\ntarball=${tarball}\n`)
  }
  console.log(`DiatonicUIX tarball: ${tarball}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main()
}
