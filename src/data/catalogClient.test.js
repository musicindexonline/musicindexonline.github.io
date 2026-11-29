import {describe, expect, it} from 'vitest'
import {assertManifest, downloadCatalog} from './catalogClient'

const works = [
  {
    composerId: 'antonio-vivaldi',
    workId: 'antonio-vivaldi-concerto-in-c-major-rv-114',
    title: {preferred: 'Concerto in C Major'},
    identifiers: [
      {catalog: 'rv', value: '114', display: 'RV 114', primary: true},
    ],
    genre: 'Concerto',
    key: ['C Major'],
    medium: ['violin', 'orchestra'],
    movements: [{title: 'I. Allegro'}],
  },
]
const composer = [
  {
    id: 'antonio-vivaldi',
    name: 'Antonio Vivaldi',
    shortName: 'Vivaldi',
    defaultPeriod: 'Baroque',
  },
]
const encoder = new TextEncoder()

async function sha256(value) {
  const buffer = encoder.encode(JSON.stringify(value))
  const digest = await globalThis.crypto.subtle.digest('SHA-256', buffer)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

async function manifest() {
  return {
    schemaVersion: '2.0.0',
    catalogVersion: 'sha256-test',
    publishedAt: '2026-11-25T00:00:00.000Z',
    files: {
      works: {
        path: 'versions/sha256-test/works.json',
        sha256: await sha256(works),
        count: works.length,
      },
      composer: {
        path: 'versions/sha256-test/composer.json',
        sha256: await sha256(composer),
        count: composer.length,
      },
    },
  }
}

function downloads() {
  return async (url) => {
    const body = url.endsWith('/works.json') ? works : composer
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: {'Content-Type': 'application/json'},
    })
  }
}

describe('catalog client', () => {
  it('downloads v2 files and verifies their hashes', async () => {
    const source = 'https://musicindexonline.github.io/data/v2/stable.json'
    const catalog = await downloadCatalog(await manifest(), {
      fetchImpl: downloads(),
      manifestSource: source,
    })

    expect(catalog.works).toEqual(works)
    expect(catalog.composer).toEqual(composer)
    expect(catalog.schemaVersion).toBe('2.0.0')
    expect(catalog.catalogVersion).toBe('sha256-test')
  })

  it('rejects an invalid file hash', async () => {
    const invalidManifest = await manifest()
    invalidManifest.files.works.sha256 = '0'.repeat(64)

    await expect(downloadCatalog(invalidManifest, {
      fetchImpl: downloads(),
      manifestSource: 'https://example.test/data/v2/stable.json',
    })).rejects.toThrow('SHA-256 mismatch')
  })

  it('rejects unsupported schema major versions', async () => {
    const invalidManifest = await manifest()
    invalidManifest.schemaVersion = '1.0.0'
    expect(() => assertManifest(invalidManifest))
      .toThrow('Unsupported catalog schema')
  })

  it('rejects v1 file names in a v2 manifest', async () => {
    const invalidManifest = await manifest()
    invalidManifest.files = {
      music: invalidManifest.files.works,
      composerMap: invalidManifest.files.composer,
    }
    expect(() => assertManifest(invalidManifest))
      .toThrow('Catalog manifest has no works file')
  })

  it('rejects paths that escape the version directory', async () => {
    const invalidManifest = await manifest()
    invalidManifest.files.works.path = '../works.json'
    expect(() => assertManifest(invalidManifest)).toThrow('Invalid path')
  })
})
