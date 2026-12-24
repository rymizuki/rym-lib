type FixedNotation = { toFixed: () => string }

function hasFixedNotation(value: unknown): value is FixedNotation {
  return (
    typeof value === 'object' &&
    value !== null &&
    'toFixed' in value &&
    typeof value.toFixed === 'function'
  )
}

function toUtcText(value: Date): string {
  const year = value.getUTCFullYear()
  const digits = String(year > 0 ? year : 1 - year).padStart(4, '0')
  const rest = value
    .toISOString()
    .replace(/^[+-]?\d+/, '')
    .replace('T', ' ')
    .replace('Z', '+00')
  return `${digits}${rest}${year > 0 ? '' : ' BC'}`
}

/** クエリの引数を、pg に渡して Prisma 7 と同じ値になる形へ変換する。 */
export function toBindValue(value: unknown): unknown {
  if (value instanceof Date) {
    return toUtcText(value)
  }
  if (Array.isArray(value)) return value.map(toBindValue)
  if (hasFixedNotation(value)) return value.toFixed()
  return value
}
