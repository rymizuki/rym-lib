import type { Pool } from 'pg'

import { Prisma8RawClient } from '@rym-lib/prisma8-raw-client'
import type { QueryLoggerInterface } from '@rym-lib/query-module'
import { QueryDriverPrisma } from '@rym-lib/query-module-driver-prisma'
import {
  createBuilder,
  type SQLBuilderPort,
} from '@rym-lib/query-module-sql-builder'

/** pg の Pool に対して query-module のクエリを実行する PostgreSQL 用ドライバー。 */
export class QueryDriverPrisma8 extends QueryDriverPrisma {
  constructor(
    pool: Pool,
    context: { logger: QueryLoggerInterface },
    builderSetup: () => SQLBuilderPort = () =>
      createBuilder({ quote: '"', placeholder: '$' }),
  ) {
    super(new Prisma8RawClient(pool), context, builderSetup)
  }
}
