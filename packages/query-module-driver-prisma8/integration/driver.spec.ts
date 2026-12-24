import { Pool } from 'pg'

import { defineQueryWithCount } from '@rym-lib/query-module'

import { QueryDriverPrisma8 } from '../src'

const URL =
  process.env.PRISMA8_TEST_POSTGRES_URL ??
  'postgresql://prisma8_test:prisma8_test@127.0.0.1:5432/prisma8_test'

type Item = { id: number; displayName: string; price: number }

describe('QueryDriverPrisma8（実 DB）', () => {
  const pool = new Pool({ connectionString: URL })
  const logger = { verbose: vi.fn(), info: vi.fn(), error: vi.fn() }
  const driver = new QueryDriverPrisma8(pool, { logger })
  const runner = defineQueryWithCount<Item, QueryDriverPrisma8>(driver, {
    source: (builder) => builder.from('p8_driver_items'),
    rules: { id: 'id', displayName: 'displayName', price: 'price' },
  })

  beforeAll(async () => {
    await pool.query('DROP TABLE IF EXISTS p8_driver_items')
    await pool.query(
      'CREATE TABLE p8_driver_items (id int PRIMARY KEY, "displayName" text, price int)',
    )
    await pool.query(
      "INSERT INTO p8_driver_items VALUES (1, 'a', 100), (2, 'b', 300), (3, 'c', 200)",
    )
  })

  afterAll(async () => {
    await pool.query('DROP TABLE IF EXISTS p8_driver_items')
    await pool.end()
  })

  it('execute は filter と orderBy を反映した行を返す', async () => {
    const { items } = await runner.many({
      filter: { price: { gte: 200 } },
      orderBy: 'price:desc',
    })

    expect(items).toEqual([
      { id: 2, displayName: 'b', price: 300 },
      { id: 3, displayName: 'c', price: 200 },
    ])
  })

  it('executeCount は filter に一致する件数を返す', async () => {
    const count = await runner.count({ filter: { displayName: { ne: 'a' } } })

    expect(count).toBe(2)
  })
})
