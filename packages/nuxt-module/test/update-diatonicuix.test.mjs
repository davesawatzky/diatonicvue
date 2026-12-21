import { describe, expect, it } from 'vitest'
import { selectTarball, updateCatalog } from '../../../scripts/update-diatonicuix.mjs'

const release = {
  tag_name: 'v1.2.0',
  draft: false,
  prerelease: false,
  assets: [
    { name: 'diatonicuix-1.2.0.tgz', state: 'uploaded' },
  ],
}

describe('diatonicUIX release selection', () => {
  it('selects the tarball for the latest stable release', () => {
    expect(selectTarball(release)).toBe('https://github.com/davesawatzky/diatonicuix/releases/download/v1.2.0/diatonicuix-1.2.0.tgz')
  })

  it('rejects invalid releases or a missing uploaded tarball', () => {
    for (const invalid of [
      { ...release, tag_name: 'v1.2.0-rc.1' },
      { ...release, draft: true },
      { ...release, prerelease: true },
      { ...release, assets: [] },
      {
        ...release,
        assets: [
          { name: 'diatonicuix-1.2.0.tgz', state: 'new' },
        ],
      },
    ]) {
      expect(() => selectTarball(invalid)).toThrow()
    }
  })

  it('updates only the default catalog entry and remains idempotent', () => {
    const workspace = 'catalog:\n  diatonicuix: old-url\n  other: 1.0.0\ncatalogs:\n  app:\n    diatonicuix: other-url\n'
    const updated = updateCatalog(workspace, selectTarball(release))
    expect(updated).toBe(workspace.replace('diatonicuix: old-url', `diatonicuix: ${selectTarball(release)}`))
    expect(updateCatalog(updated, selectTarball(release))).toBe(updated)
  })

  it('rejects missing or duplicate default catalog entries', () => {
    expect(() => updateCatalog('catalog:\n  other: 1.0.0\n', 'url')).toThrow()
    expect(() => updateCatalog('catalog:\n  diatonicuix: one\n  diatonicuix: two\n', 'url')).toThrow()
  })
})
