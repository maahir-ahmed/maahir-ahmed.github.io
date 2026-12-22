// Which columns a Prisma unique-constraint error (P2002) is about. The classic
// engine reports them in meta.target; through a driver adapter (this app uses
// @prisma/adapter-pg) they only appear as constraint fields or inside the
// index name, which Prisma builds as `<Model>_<field>[_<field>]_key`.
export function uniqueViolationFields(error) {
  if (error?.code !== 'P2002') return []
  const target = error.meta?.target
  if (target) return [target].flat().map(String)

  const constraint = error.meta?.driverAdapterError?.cause?.constraint
  if (Array.isArray(constraint?.fields)) return constraint.fields.map(String)
  const match = /^[A-Za-z0-9]+_(.+)_key$/.exec(constraint?.index ?? '')
  return match ? match[1].split('_') : []
}
