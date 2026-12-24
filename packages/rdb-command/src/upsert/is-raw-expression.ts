import { RAW_EXPRESSION, RawExpression } from './raw-expression'

/**
 * 値が RawExpression（SQL 式 sentinel）かどうかを判定する型ガード。
 *
 * @param value 判定対象
 * @returns RawExpression なら true
 */
export function isRawExpression(value: unknown): value is RawExpression {
  return (
    typeof value === 'object' &&
    value !== null &&
    RAW_EXPRESSION in value &&
    value[RAW_EXPRESSION] === true
  )
}
