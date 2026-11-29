export function buildWorkDisplayTitle(work) {
  let title = work.title
  const primaryIdentifier = (work.identifierDetails || []).find(
    (identifier) => identifier.primary === true,
  )

  if (primaryIdentifier?.display) {
    title += `, ${primaryIdentifier.display}`
  }
  if (work.titleAlias) {
    title += ` '${work.titleAlias}'`
  }
  return title
}
