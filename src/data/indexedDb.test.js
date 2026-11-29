import 'fake-indexeddb/auto'
import {afterAll, beforeEach, describe, expect, it} from 'vitest'
import {
  deleteCatalogDatabase,
  readCurrentCatalog,
  saveCatalog,
} from './indexedDb'

function catalog(catalogVersion, title = 'Work') {
  return {
    schemaVersion: '2.0.0',
    catalogVersion,
    publishedAt: null,
    works: [
      {
        composerId: 'composer',
        workId: `composer-${catalogVersion}`,
        title: {preferred: title},
        genre: 'Genre',
      },
    ],
    composer: [
      {
        id: 'composer',
        name: 'Composer',
        shortName: 'Composer',
        defaultPeriod: 'Modern',
      },
    ],
  }
}

describe('catalog IndexedDB cache', () => {
  beforeEach(async () => {
    await deleteCatalogDatabase()
  })

  afterAll(async () => {
    await deleteCatalogDatabase()
  })

  it('stores and reads the current v2 catalog', async () => {
    await saveCatalog(catalog('sha256-one', 'First'))
    const cached = await readCurrentCatalog()

    expect(cached.schemaVersion).toBe('2.0.0')
    expect(cached.catalogVersion).toBe('sha256-one')
    expect(cached.works[0].title.preferred).toBe('First')
    expect(cached.composer[0].name).toBe('Composer')
  })

  it('atomically switches the current pointer to a new version', async () => {
    await saveCatalog(catalog('sha256-one', 'First'))
    await saveCatalog(catalog('sha256-two', 'Second'))
    const cached = await readCurrentCatalog()

    expect(cached.catalogVersion).toBe('sha256-two')
    expect(cached.works[0].title.preferred).toBe('Second')
  })

  it('can read an existing v1 cache during the transition', async () => {
    await saveCatalog({
      schemaVersion: '1.0.0',
      catalogVersion: 'sha256-v1',
      music: [],
      composerMap: {},
    })

    const cached = await readCurrentCatalog()
    expect(cached.schemaVersion).toBe('1.0.0')
    expect(cached.music).toEqual([])
  })
})
