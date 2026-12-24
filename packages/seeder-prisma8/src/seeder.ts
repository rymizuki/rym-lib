import type { Pool } from 'pg'

import { Prisma8RawClient } from '@rym-lib/prisma8-raw-client'
import { Seeder, type SeederOptions } from '@rym-lib/seeder'

/** pg の Pool を使ってシードを投入する PostgreSQL 用 Seeder。 */
export class SeederPrisma8 extends Seeder {
  constructor(pool: Pool, options?: SeederOptions) {
    super(new Prisma8RawClient(pool), {
      quote: '"',
      placeholder: '$',
      ...options,
    })
  }
}
