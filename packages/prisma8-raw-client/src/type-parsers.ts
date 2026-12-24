import { types } from 'pg'
import type { CustomTypesConfig } from 'pg'
import { parse as parseArray } from 'postgres-array'

import { parseDateTime } from './parse-date-time'

type TextParser = (value: string) => unknown

const OFFSET = /[+-]\d{2}(:\d{2}){0,2}$/

const arrayOf =
  (element: TextParser): TextParser =>
  (value) =>
    parseArray(value, element)

const int8: TextParser = (value) => BigInt(value)
const text: TextParser = (value) => value
const time: TextParser = (value) => parseDateTime(`1970-01-01 ${value}`)
const timetz: TextParser = (value) => time(value.replace(OFFSET, ''))

const PARSERS = new Map<number, TextParser>([
  [types.builtins.INT8, int8],
  [types.builtins.OID, int8],
  [types.builtins.TIMESTAMP, parseDateTime],
  [types.builtins.TIMESTAMPTZ, parseDateTime],
  [types.builtins.DATE, parseDateTime],
  [types.builtins.TIME, time],
  [types.builtins.TIMETZ, timetz],
  [types.builtins.NUMERIC, text],
  [types.builtins.MONEY, text],
  [1016, arrayOf(int8)],
  [1028, arrayOf(int8)],
  [1115, arrayOf(parseDateTime)],
  [1185, arrayOf(parseDateTime)],
  [1182, arrayOf(parseDateTime)],
  [1183, arrayOf(time)],
  [1270, arrayOf(timetz)],
  [1231, arrayOf(text)],
  [791, arrayOf(text)],
  [1561, arrayOf(text)],
  [1563, arrayOf(text)],
  [143, arrayOf(text)],
])

/** クエリ単位で pg に渡す型パーサー。グローバルな設定は変更しない。 */
export const typeParsers: CustomTypesConfig = {
  getTypeParser: (id: number, format?: 'text' | 'binary') => {
    const parser = format === 'binary' ? undefined : PARSERS.get(id)
    return parser ?? types.getTypeParser(id, format)
  },
}
