import { SqlPrimitive } from './sql-primitive'

/**
 * RawExpression を通常の値と区別するための判別キー。
 */
export const RAW_EXPRESSION: unique symbol = Symbol.for(
  '@rym-lib/rdb-command/raw-expression',
)

/**
 * バインド値ではなく SQL 式（関数呼び出し・型キャスト等）を表す sentinel。
 *
 * `sql` 内のバインド位置は `?` で書き、SQL 組み立て時に driver の
 * placeholder（PostgreSQL なら `$n`）へ採番し直す。`bindings` は `sql` 中の
 * `?` と同数・同順で渡す。
 */
export interface RawExpression {
  readonly [RAW_EXPRESSION]: true
  readonly sql: string
  readonly bindings: SqlPrimitive[]
}
