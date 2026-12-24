type FixedNotation = { toFixed: () => string }

function hasFixedNotation(value: unknown): value is FixedNotation {
  return (
    typeof value === 'object' &&
    value !== null &&
    'toFixed' in value &&
    typeof value.toFixed === 'function'
  )
}

/** クエリの引数を、pg に渡して Prisma 7 と同じ値になる形へ変換する。 */
export function toBindValue(value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString().replace('T', ' ').replace('Z', '+00')
  }
  if (Array.isArray(value)) return value.map(toBindValue)
  if (hasFixedNotation(value)) return value.toFixed()
  return value
}
