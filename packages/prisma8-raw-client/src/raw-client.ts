import type { Pool, PoolClient } from 'pg'

import { Prisma8TransactionClient, type Queryable } from './transaction-client'

type Release = (destroy?: boolean) => void

/** pg の Pool を、rym-lib が要求する PrismaClient の生クエリの形にする。 */
export class Prisma8RawClient extends Prisma8TransactionClient {
  constructor(private readonly pool: Pool) {
    super(pool)
  }

  async $transaction<T>(
    fn: (tx: Prisma8TransactionClient) => Promise<T>,
  ): Promise<T> {
    const client = await this.pool.connect()
    const ignoreError = () => undefined
    client.on('error', ignoreError)
    const release: Release = (destroy) => {
      client.off('error', ignoreError)
      client.release(destroy)
    }

    await this.orDiscard(client.query('BEGIN'), release)
    const result = await this.orRollback(client, fn, release)
    const { command } = await this.orDiscard(client.query('COMMIT'), release)
    release()

    if (command !== 'COMMIT') {
      throw new Error(
        `Transaction was not committed: PostgreSQL responded with ${command} to COMMIT.`,
      )
    }
    return result
  }

  private async orDiscard<T>(task: Promise<T>, release: Release): Promise<T> {
    try {
      return await task
    } catch (error) {
      release(true)
      throw error
    }
  }

  private async orRollback<T>(
    client: PoolClient,
    fn: (tx: Prisma8TransactionClient) => Promise<T>,
    release: Release,
  ): Promise<T> {
    const scope = { closed: false }
    const queryable: Queryable = {
      query: async (config) => {
        if (scope.closed) throw new Error('Transaction is already closed.')
        return client.query(config)
      },
    }
    const run = async () => fn(new Prisma8TransactionClient(queryable))
    try {
      return await run().finally(() => {
        scope.closed = true
      })
    } catch (error) {
      await client.query('ROLLBACK').then(
        () => release(),
        () => release(true),
      )
      throw error
    }
  }
}
