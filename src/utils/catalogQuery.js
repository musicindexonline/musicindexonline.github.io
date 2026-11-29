export const FILTER_PARAM_NAMES = Object.freeze([
  'composer',
  'genre',
  'period',
  'key',
  'medium',
])

export function emptyFilters() {
  return Object.fromEntries(FILTER_PARAM_NAMES.map((name) => [name, []]))
}

export function readFilters(searchParams) {
  return Object.fromEntries(
    FILTER_PARAM_NAMES.map((name) => [name, searchParams.getAll(name)]),
  )
}

export function writeFilterParams(searchParams, filters) {
  const next = new URLSearchParams(searchParams)
  for (const name of FILTER_PARAM_NAMES) {
    next.delete(name)
    for (const value of filters[name] || []) {
      if (typeof value === 'string' && value) next.append(name, value)
    }
  }
  return next
}

export function writeSearchParam(searchParams, searchTerm) {
  const next = new URLSearchParams(searchParams)
  if (searchTerm.trim()) {
    next.set('q', searchTerm)
  } else {
    next.delete('q')
  }
  return next
}

export function filtersMatch(left, right) {
  return FILTER_PARAM_NAMES.every((name) => {
    const leftValues = left[name] || []
    const rightValues = right[name] || []
    return leftValues.length === rightValues.length
      && leftValues.every((value, index) => value === rightValues[index])
  })
}

export function filterOptionsFor(filters) {
  return {
    composer: filters.composers || [],
    genre: filters.genres || [],
    period: filters.periods || [],
    key: filters.keys || [],
    medium: filters.mediums || [],
  }
}

export function sanitizeFilters(filters, options) {
  return Object.fromEntries(
    FILTER_PARAM_NAMES.map((name) => [
      name,
      (filters[name] || []).filter((value) => options[name].includes(value)),
    ]),
  )
}
