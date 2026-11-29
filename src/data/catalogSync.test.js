import {describe, expect, it, vi} from 'vitest'
import {synchronizeCatalog} from './catalogSync'

function v2Catalog(catalogVersion, title = 'Work') {
  return {
    schemaVersion: '2.0.0',
    catalogVersion,
    works: [
      {
        composerId: 'composer',
        workId: `composer-${catalogVersion}`,
        title: {preferred: title},
        genre: 'Genre',
      },
    ],
    composer: [
      {id: 'composer', name: 'Composer', shortName: 'Composer'},
    ],
  }
}

const currentCatalog = v2Catalog('sha256-current')

describe('catalog synchronization', () => {
  it('does not download files when the current version is up to date', async () => {
    const download = vi.fn()
    const save = vi.fn()
    const result = await synchronizeCatalog(currentCatalog, {
      fetchManifest: async () => ({
        schemaVersion: '2.0.0',
        catalogVersion: 'sha256-current',
      }),
      download,
      save,
      getManifestUrl: () => 'https://example.test/data/v2/stable.json',
    })

    expect(result).toMatchObject({updated: false, reason: 'current'})
    expect(download).not.toHaveBeenCalled()
    expect(save).not.toHaveBeenCalled()
  })

  it('upgrades a v1 cache with a newer v2 catalog', async () => {
    const v1Cache = {
      schemaVersion: '1.0.0',
      catalogVersion: 'sha256-v1',
      music: [],
      composerMap: {},
    }
    const nextCatalog = v2Catalog('sha256-next')
    const download = vi.fn(async () => nextCatalog)
    const save = vi.fn(async () => {})
    const result = await synchronizeCatalog(v1Cache, {
      fetchManifest: async () => ({
        schemaVersion: '2.0.0',
        catalogVersion: 'sha256-next',
      }),
      download,
      save,
      getManifestUrl: () => 'https://example.test/data/v2/stable.json',
    })

    expect(result).toMatchObject({updated: true, catalog: nextCatalog})
    expect(download).toHaveBeenCalledOnce()
    expect(save).toHaveBeenCalledWith(nextCatalog)
  })

  it('does not install a manifest with an unsupported schema', async () => {
    const download = vi.fn()
    const save = vi.fn()
    const result = await synchronizeCatalog(currentCatalog, {
      fetchManifest: async () => ({
        schemaVersion: '3.0.0',
        catalogVersion: 'sha256-future',
      }),
      download,
      save,
      getManifestUrl: () => 'https://example.test/data/v2/stable.json',
    })

    expect(result).toMatchObject({updated: false, reason: 'incompatible-schema'})
    expect(download).not.toHaveBeenCalled()
    expect(save).not.toHaveBeenCalled()
  })

  it('keeps the current catalog when the cache write fails', async () => {
    const nextCatalog = v2Catalog('sha256-next')
    const result = await synchronizeCatalog(currentCatalog, {
      fetchManifest: async () => ({
        schemaVersion: '2.0.0',
        catalogVersion: 'sha256-next',
      }),
      download: async () => nextCatalog,
      save: async () => {
        throw new Error('quota exceeded')
      },
      getManifestUrl: () => 'https://example.test/data/v2/stable.json',
    })

    expect(result.updated).toBe(false)
    expect(result.reason).toBe('cache-write-failed')
    expect(result.cacheWriteError).toBeInstanceOf(Error)
  })
})
