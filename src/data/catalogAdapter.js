function schemaMajor(version) {
  if (typeof version !== 'string') return null
  const major = Number.parseInt(version.split('.')[0], 10)
  return Number.isInteger(major) ? major : null
}

function adaptV1(catalog) {
  if (!Array.isArray(catalog.music)) {
    throw new Error('Catalog music must be an array')
  }
  if (!catalog.composerMap || typeof catalog.composerMap !== 'object') {
    throw new Error('Catalog composerMap must be an object')
  }

  const composerMap = {...catalog.composerMap}
  const data = catalog.music.map((work) => ({
    ...work,
    composerShort: composerMap[work.composer] || work.composer,
  }))

  return {
    data,
    composerMap,
    catalogVersion: catalog.catalogVersion,
    schemaVersion: catalog.schemaVersion,
  }
}

function adaptV2(catalog) {
  if (!Array.isArray(catalog.works)) {
    throw new Error('Catalog works must be an array')
  }
  if (!Array.isArray(catalog.composer)) {
    throw new Error('Catalog composer must be an array')
  }

  const composersById = new Map()
  const composerMap = {}
  for (const composer of catalog.composer) {
    if (
      !composer
      || typeof composer.id !== 'string'
      || typeof composer.name !== 'string'
      || typeof composer.shortName !== 'string'
    ) {
      throw new Error('Catalog contains an invalid composer')
    }
    if (composersById.has(composer.id)) {
      throw new Error(`Catalog contains duplicate composer id: ${composer.id}`)
    }
    composersById.set(composer.id, composer)
    composerMap[composer.name] = composer.shortName
  }

  const data = catalog.works.map((work) => {
    const composer = composersById.get(work?.composerId)
    if (!composer) {
      throw new Error(
        `Catalog work ${work?.workId || '<unknown>'} references an unknown composer`,
      )
    }
    if (
      !work
      || typeof work.workId !== 'string'
      || !work.title
      || typeof work.title.preferred !== 'string'
      || typeof work.genre !== 'string'
    ) {
      throw new Error('Catalog contains an invalid work')
    }

    const identifierDetails = Array.isArray(work.identifiers)
      ? work.identifiers
      : []
    const workIdentifiers = identifierDetails.map((identifier) => identifier.display)
    const primaryIdentifier = identifierDetails.find(
      (identifier) => identifier.primary === true,
    )
    const movementDetails = Array.isArray(work.movements)
      ? work.movements.map((movement) => ({
          title: movement.title,
          identifiers: Array.isArray(movement.identifiers)
            ? movement.identifiers
            : [],
          key: Array.isArray(movement.key) ? movement.key : [],
          medium: Array.isArray(movement.medium) ? movement.medium : [],
        }))
      : []

    return {
      composerId: work.composerId,
      workId: work.workId,
      composer: composer.name,
      composerShort: composer.shortName,
      title: work.title.preferred,
      titleAlias: work.title.alias || '',
      op: primaryIdentifier?.display || '',
      identifiers: workIdentifiers,
      identifierDetails,
      genre: work.genre,
      period: work.period || composer.defaultPeriod || '',
      key: Array.isArray(work.key) ? [...work.key] : [],
      medium: Array.isArray(work.medium) ? [...work.medium] : [],
      movements: movementDetails.map((movement) => movement.title),
      movementDetails,
    }
  })

  return {
    data,
    composerMap,
    catalogVersion: catalog.catalogVersion,
    schemaVersion: catalog.schemaVersion,
  }
}

export function adaptCatalog(catalog) {
  if (!catalog) {
    throw new Error('Catalog is required')
  }

  const major = schemaMajor(catalog.schemaVersion)
  if (major === 1) return adaptV1(catalog)
  if (major === 2) return adaptV2(catalog)
  throw new Error(`Unsupported catalog schema: ${catalog.schemaVersion}`)
}
