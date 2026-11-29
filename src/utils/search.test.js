import {describe, expect, it} from 'vitest'
import {filterWorks, getAllKeys, getAllMediums} from './search'

const composerMap = {
  'Antonio Vivaldi': 'Vivaldi',
  'Johann Sebastian Bach': 'Bach',
  'John Field': 'Field',
}

const works = [
  {
    composer: 'Johann Sebastian Bach',
    composerShort: 'Bach',
    title: 'Cantata',
    op: 'BWV 1',
    genre: 'Cantata',
    period: 'Baroque',
    key: ['C Major'],
    medium: ['chorus', 'orchestra'],
    movements: [],
  },
  {
    composer: 'Antonio Vivaldi',
    composerShort: 'Vivaldi',
    title: 'Concerto',
    op: 'RV 1',
    genre: 'Concerto',
    period: 'Baroque',
    key: ['D Major'],
    medium: ['violin', 'strings'],
    movements: [],
  },
  {
    composer: 'John Field',
    composerShort: 'Field',
    title: 'Nocturne No. 4',
    op: 'H. 36',
    genre: 'Nocturne',
    period: 'Romantic',
    key: ['B-Flat Minor'],
    medium: ['piano'],
    movements: [],
  },
]

describe('catalog search', () => {
  it('sorts through the active composer map', () => {
    const result = filterWorks(works, '', {composer: [], genre: [], period: []}, composerMap)
    expect(result.map((work) => work.composerShort)).toEqual(['Vivaldi', 'Bach', 'Field'])
  })

  it('filters composers through the active composer map', () => {
    const result = filterWorks(
      works,
      '',
      {composer: ['Bach'], genre: [], period: []},
      composerMap,
    )
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('Cantata')
  })

  it('filters by work-level key and medium', () => {
    const result = filterWorks(
      works,
      '',
      {
        composer: [],
        genre: [],
        period: [],
        key: ['D Major'],
        medium: ['violin'],
      },
      composerMap,
    )

    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('Concerto')
  })

  it('searches work-level key and medium', () => {
    const byKey = filterWorks(
      works,
      'flat',
      {composer: [], genre: [], period: [], key: [], medium: []},
      composerMap,
    )
    const byMedium = filterWorks(
      works,
      'piano',
      {composer: [], genre: [], period: [], key: [], medium: []},
      composerMap,
    )

    expect(byKey.map(work => work.title)).toEqual(['Nocturne No. 4'])
    expect(byMedium.map(work => work.title)).toEqual(['Nocturne No. 4'])
  })

  it('does not search movement-level key or medium', () => {
    const movementOnly = [{
      composer: 'Test Composer',
      composerShort: 'Test',
      title: 'Movement-only metadata',
      op: '',
      genre: 'Chamber',
      period: 'Modern',
      key: [],
      medium: [],
      movements: ['I. Allegro'],
      movementDetails: [{
        title: 'I. Allegro',
        key: ['Auxiliarykey'],
        medium: ['pianoish'],
      }],
    }]

    expect(filterWorks(
      movementOnly,
      'Auxiliarykey pianoish',
      {composer: [], genre: [], period: [], key: [], medium: []},
      {},
    )).toHaveLength(0)
    expect(getAllKeys(movementOnly)).toEqual([])
    expect(getAllMediums(movementOnly)).toEqual([])
  })
})
