import { Pool } from 'pg'

import { DataBase } from '@rym-lib/rdb-command'

import { Prisma8Connector } from '../src'

const URL =
  process.env.PRISMA8_TEST_POSTGRES_URL ??
  'postgresql://prisma8_test:prisma8_test@127.0.0.1:5432/prisma8_test'

describe('Prisma8Connector（実 DB）', () => {
  const pool = new Pool({ connectionString: URL })
  const logger = {
    debug: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
    critical: vi.fn(),
  }
  const db = new DataBase(new Prisma8Connector(pool), logger, { quote: '"' })
  const find = (id: number) => db.find('p8_connector_items', { id })

  beforeEach(async () => {
    await pool.query('DROP TABLE IF EXISTS p8_connector_items')
    await pool.query(
      'CREATE TABLE p8_connector_items (id int PRIMARY KEY, name text, created_at timestamp(3))',
    )
  })

  afterAll(async () => {
    await pool.query('DROP TABLE IF EXISTS p8_connector_items')
    await pool.end()
  })

  it('create した行を find で取得できる', async () => {
    const created_at = new Date('2020-01-02T03:04:05.678Z')

    await db.create('p8_connector_items', { id: 1, name: 'a', created_at })

    expect(await find(1)).toEqual({ id: 1, name: 'a', created_at })
  })

  it('txn が投げるとロールバックする', async () => {
    await expect(
      db.txn(async (tx) => {
        await tx.create('p8_connector_items', { id: 1, name: 'a' })
        throw new Error('abort')
      }),
    ).rejects.toThrow('abort')

    expect(await find(1)).toBeNull()
  })

  it('入れ子の txn は同じトランザクションになり、まとめて確定する', async () => {
    await db.txn(async (tx) => {
      await tx.create('p8_connector_items', { id: 1, name: 'a' })
      await tx.txn(async (nested) => {
        await nested.create('p8_connector_items', { id: 2, name: 'b' })
      })
      expect(await find(1)).toBeNull()
    })

    expect(await find(1)).not.toBeNull()
    expect(await find(2)).not.toBeNull()
  })

  it('入れ子の txn の後で外側が投げると、内側の変更も残らない', async () => {
    await expect(
      db.txn(async (tx) => {
        await tx.txn(async (nested) => {
          await nested.create('p8_connector_items', { id: 2, name: 'b' })
        })
        throw new Error('abort')
      }),
    ).rejects.toThrow('abort')

    expect(await find(2)).toBeNull()
  })
})
