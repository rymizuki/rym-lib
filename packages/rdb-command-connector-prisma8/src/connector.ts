import type { Pool } from 'pg'

import { Prisma8RawClient } from '@rym-lib/prisma8-raw-client'
import { PrismaConnector } from '@rym-lib/rdb-command/connector/prisma'

/** pg の Pool を使う rdb-command の PostgreSQL 用コネクター。 */
export class Prisma8Connector extends PrismaConnector {
  constructor(pool: Pool) {
    super(new Prisma8RawClient(pool))
  }
}
