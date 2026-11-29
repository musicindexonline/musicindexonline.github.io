import {describe, expect, it} from 'vitest'
import {
  filtersMatch,
  readFilters,
  sanitizeFilters,
  writeFilterParams,
  writeSearchParam,
} from './catalogQuery'

describe('catalog query parameters', () => {
  it('reads repeated filter parameters from the URL', () => {
    const params = new URLSearchParams(
      'q=minor&composer=Bach&composer=Vivaldi&key=C+Major&medium=violin',
    )

    expect(readFilters(params)).toEqual({
      composer: ['Bach', 'Vivaldi'],
      genre: [],
      period: [],
      key: ['C Major'],
      medium: ['violin'],
    })
  })

  it('writes every selected filter as a repeated parameter', () => {
    const initial = new URLSearchParams('q=minor&unrelated=value')
    const params = writeFilterParams(initial, {
      composer: ['Bach', 'Vivaldi'],
      genre: ['Concerto'],
      period: ['Baroque'],
      key: ['C Major', 'D Minor'],
      medium: ['violin'],
    })

    expect(params.getAll('composer')).toEqual(['Bach', 'Vivaldi'])
    expect(params.getAll('genre')).toEqual(['Concerto'])
    expect(params.getAll('period')).toEqual(['Baroque'])
    expect(params.getAll('key')).toEqual(['C Major', 'D Minor'])
    expect(params.getAll('medium')).toEqual(['violin'])
    expect(params.get('q')).toBe('minor')
    expect(params.get('unrelated')).toBe('value')
  })

  it('removes filters that are reset while preserving search', () => {
    const initial = new URLSearchParams(
      'q=bach&composer=Bach&key=C+Major&medium=violin',
    )
    const params = writeFilterParams(initial, {
      composer: [],
      genre: [],
      period: [],
      key: [],
      medium: [],
    })

    expect(params.get('q')).toBe('bach')
    expect(params.has('composer')).toBe(false)
    expect(params.has('key')).toBe(false)
    expect(params.has('medium')).toBe(false)
  })

  it('updates and removes the search parameter', () => {
    const withSearch = writeSearchParam(new URLSearchParams(), 'C Major')
    expect(withSearch.get('q')).toBe('C Major')
    expect(writeSearchParam(withSearch, '').has('q')).toBe(false)
  })

  it('sanitizes filter values against the active catalog', () => {
    const filters = {
      composer: ['Bach', 'Removed'],
      genre: ['Cantata'],
      period: [],
      key: ['C Major', 'Removed Key'],
      medium: [],
    }
    const sanitized = sanitizeFilters(filters, {
      composer: ['Bach'],
      genre: ['Cantata'],
      period: ['Baroque'],
      key: ['C Major'],
      medium: ['violin'],
    })

    expect(sanitized).toEqual({
      composer: ['Bach'],
      genre: ['Cantata'],
      period: [],
      key: ['C Major'],
      medium: [],
    })
    expect(filtersMatch(filters, sanitized)).toBe(false)
  })
})
