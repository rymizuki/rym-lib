const DATE_TIME =
  /^(\d+)-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(?:([+-])(\d{2})(?::(\d{2}))?(?::(\d{2}))?)?)?( BC)?$/

/**
 * PostgreSQL の ISO 形式の日時を Date にする。オフセットが無ければ UTC として読む。
 * infinity / -infinity は数値の Infinity / -Infinity になる。
 */
export function parseDateTime(source: string): Date | number {
  if (source === 'infinity') return Infinity
  if (source === '-infinity') return -Infinity

  const matches = DATE_TIME.exec(source)
  if (!matches) {
    throw new Error(
      `Cannot parse "${source}" as a date. The connection's DateStyle must be ISO.`,
    )
  }
  const part = (index: number) => Number(matches[index] ?? 0)
  const milliseconds = Number((matches[7] ?? '').slice(0, 3).padEnd(3, '0'))
  const sign = matches[8] === '-' ? -1 : 1
  const year = matches[12] ? 1 - part(1) : part(1)

  const date = new Date(0)
  date.setUTCFullYear(year, part(2) - 1, part(3))
  date.setUTCHours(
    part(4) - sign * part(9),
    part(5) - sign * part(10),
    part(6) - sign * part(11),
    milliseconds,
  )
  return date
}
