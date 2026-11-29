import {describe, expect, it} from 'vitest'
import {adaptCatalog} from './catalogAdapter'

describe('catalog adapter', () => {
  it('maps v2 data to the existing page model', () => {
    const source = {
      schemaVersion: '2.0.0',
      catalogVersion: 'sha256-test',
      works: [
        {
          composerId: 'antonio-vivaldi',
          workId: 'antonio-vivaldi-concerto-rv-114',
          title: {preferred: 'Concerto in C Major', alias: 'A favourite'},
          identifiers: [
            {catalog: 'rv', value: '114', display: 'RV 114', primary: true},
            {catalog: 'p', value: '27', display: 'P. 27', primary: false},
          ],
          genre: 'Concerto',
          key: ['C Major'],
          medium: ['violin', 'orchestra'],
          movements: [
            {
              title: 'I. Allegro',
              identifiers: [
                {catalog: 'movement', value: '1', display: 'Mvt. 1', primary: true},
              ],
              key: ['G Major'],
              medium: ['continuo'],
            },
          ],
        },
      ],
      composer: [
        {
          id: 'antonio-vivaldi',
          name: 'Antonio Vivaldi',
          shortName: 'Vivaldi',
          defaultPeriod: 'Baroque',
        },
      ],
    }

    const adapted = adaptCatalog(source)
    expect(adapted.composerMap).toEqual({'Antonio Vivaldi': 'Vivaldi'})
    expect(adapted.data[0]).toMatchObject({
      composerId: 'antonio-vivaldi',
      workId: 'antonio-vivaldi-concerto-rv-114',
      composer: 'Antonio Vivaldi',
      composerShort: 'Vivaldi',
      title: 'Concerto in C Major',
      titleAlias: 'A favourite',
      op: 'RV 114',
      genre: 'Concerto',
      period: 'Baroque',
      key: ['C Major'],
      medium: ['violin', 'orchestra'],
      movements: ['I. Allegro'],
    })
    expect(adapted.data[0].movementDetails[0]).toEqual({
      title: 'I. Allegro',
      identifiers: [
        {catalog: 'movement', value: '1', display: 'Mvt. 1', primary: true},
      ],
      key: ['G Major'],
      medium: ['continuo'],
    })
    expect(source.works[0]).not.toHaveProperty('composerShort')
  })

  it('retains v1 adapter support for existing caches', () => {
    const adapted = adaptCatalog({
      schemaVersion: '1.0.0',
      catalogVersion: 'sha256-v1',
      music: [
        {
          composer: 'Antonio Vivaldi',
          title: 'Il Giustino',
          op: 'RV 717',
          genre: 'Opera',
          period: 'Baroque',
          movements: [],
        },
      ],
      composerMap: {'Antonio Vivaldi': 'Vivaldi'},
    })

    expect(adapted.data[0].composerShort).toBe('Vivaldi')
  })
})
