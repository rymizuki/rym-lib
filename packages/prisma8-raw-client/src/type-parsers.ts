import { types } from 'pg'
import type { CustomTypesConfig } from 'pg'

type TextParser = (value: string) => unknown

const TEXT_ARRAY_OID: number = 1009
const OFFSET = /[+-]\d{2}(:\d{2}){0,2}$/

const parseTimestamptz: TextParser = types.getTypeParser(
  types.builtins.TIMESTAMPTZ,
)
const parseTextArray: TextParser = types.getTypeParser(TEXT_ARRAY_OID)

const stripOffset = (value: string) => value.replace(OFFSET, '')

const asUtc =
  (toDateTime: (body: string) => string): TextParser =>
  (value) => {
    if (value === 'infinity' || value === '-infinity') {
      return parseTimestamptz(value)
    }
    const era = value.endsWith(' BC') ? ' BC' : ''
    const body = value.slice(0, value.length - era.length)
    return parseTimestamptz(`${toDateTime(body)}+00${era}`)
  }

const arrayOf = (element: TextParser): TextParser => {
  const convert = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(convert)
    return typeof value === 'string' ? element(value) : value
  }
  return (value) => convert(parseTextArray(value))
}

const int8: TextParser = (value) => BigInt(value)
const text: TextParser = (value) => value
const timestamp = asUtc((body) => body)
const date = asUtc((body) => `${body} 00:00:00`)
const time = asUtc((body) => `1970-01-01 ${body}`)
const timetz = asUtc((body) => `1970-01-01 ${stripOffset(body)}`)

const PARSERS = new Map<number, TextParser>([
  [types.builtins.INT8, int8],
  [types.builtins.TIMESTAMP, timestamp],
  [types.builtins.TIMESTAMPTZ, parseTimestamptz],
  [types.builtins.DATE, date],
  [types.builtins.TIME, time],
  [types.builtins.TIMETZ, timetz],
  [types.builtins.NUMERIC, text],
  [types.builtins.MONEY, text],
  [1016, arrayOf(int8)],
  [1115, arrayOf(timestamp)],
  [1185, arrayOf(parseTimestamptz)],
  [1182, arrayOf(date)],
  [1183, arrayOf(time)],
  [1270, arrayOf(timetz)],
  [1231, arrayOf(text)],
  [791, arrayOf(text)],
])

/** クエリ単位で pg に渡す型パーサー。グローバルな設定は変更しない。 */
export const typeParsers: CustomTypesConfig = {
  getTypeParser: (id: number, format?: 'text' | 'binary') => {
    const parser = format === 'binary' ? undefined : PARSERS.get(id)
    return parser ?? types.getTypeParser(id, format)
  },
}
