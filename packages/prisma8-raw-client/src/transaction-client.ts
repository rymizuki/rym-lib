import type { QueryConfig, QueryResult } from 'pg'

import { toBindValue } from './to-bind-value'
import { typeParsers } from './type-parsers'

type ExtendedQueryConfig = QueryConfig & { queryMode: 'extended' }

export type Queryable = {
  query: (
    config: ExtendedQueryConfig,
  ) => Promise<QueryResult<Record<string, unknown>>>
}

/** 1 つの接続（または Pool）へ生 SQL を流す。トランザクション内ではこれを受け取る。 */
export class Prisma8TransactionClient {
  constructor(private readonly queryable: Queryable) {}

  async $queryRawUnsafe(
    query: string,
    ...values: unknown[]
  ): Promise<Record<string, unknown>[]> {
    const result = await this.send(query, values)
    return result.rows
  }

  async $executeRawUnsafe(
    query: string,
    ...values: unknown[]
  ): Promise<number> {
    const result = await this.send(query, values)
    return result.rowCount ?? 0
  }

  private send(
    text: string,
    values: unknown[],
  ): Promise<QueryResult<Record<string, unknown>>> {
    const config: ExtendedQueryConfig = {
      text,
      values: values.map(toBindValue),
      types: typeParsers,
      queryMode: 'extended',
    }
    return this.queryable.query(config)
  }
}
