import { Pool } from 'pg'

import { SeederPrisma8 } from '../src'

const URL =
  process.env.PRISMA8_TEST_POSTGRES_URL ??
  'postgresql://prisma8_test:prisma8_test@127.0.0.1:5432/prisma8_test'

const OLD = new Date('2000-01-01T00:00:00.000Z')
const OCCURRED_AT = new Date('2020-01-02T03:04:05.678Z')

describe('SeederPrisma8（実 DB）', () => {
  const pool = new Pool({ connectionString: URL })
  const seeder = new SeederPrisma8(pool, { updated_at: true })
  const columns = ['id', 'name', 'occurred_at']
  const load = (records: [number, string, Date][]) =>
    seeder.load('p8_seeder_items', 'id', columns, records)
  const select = async () => {
    const { rows } = await pool.query<{
      id: number
      name: string
      occurred_at: string
      updated_at: string | null
    }>(
      'SELECT id, name, occurred_at::text, updated_at::text FROM p8_seeder_items ORDER BY id',
    )
    return rows
  }

  beforeAll(() => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
  })

  beforeEach(async () => {
    await pool.query('DROP TABLE IF EXISTS p8_seeder_items')
    await pool.query(
      'CREATE TABLE p8_seeder_items (id int PRIMARY KEY, name text, occurred_at timestamp(3), updated_at timestamp(3))',
    )
  })

  afterAll(async () => {
    await pool.query('DROP TABLE IF EXISTS p8_seeder_items')
    await pool.end()
  })

  it('新規の行を投入できる', async () => {
    await load([[1, 'a', OCCURRED_AT]])

    expect(await select()).toEqual([
      {
        id: 1,
        name: 'a',
        occurred_at: '2020-01-02 03:04:05.678',
        updated_at: expect.any(String),
      },
    ])
  })

  it('差分のある行だけ更新し、新規の行を追加する', async () => {
    await load([
      [1, 'same', OCCURRED_AT],
      [2, 'before', OCCURRED_AT],
    ])
    await pool.query('UPDATE p8_seeder_items SET updated_at = $1', [
      '2000-01-01 00:00:00',
    ])

    await load([
      [1, 'same', OCCURRED_AT],
      [2, 'after', OCCURRED_AT],
      [3, 'new', OCCURRED_AT],
    ])

    const rows = await select()
    expect(rows.map((row) => row.name)).toEqual(['same', 'after', 'new'])
    expect(rows[0]?.updated_at).toBe('2000-01-01 00:00:00')
    expect(Date.parse(`${rows[1]?.updated_at}Z`)).toBeGreaterThan(OLD.getTime())
  })

  it('同じ Date を読み込み直しても updated_at は更新しない', async () => {
    await load([[1, 'a', OCCURRED_AT]])

    await pool.query('UPDATE p8_seeder_items SET updated_at = $1', [
      '2000-01-01 00:00:00',
    ])

    await load([[1, 'a', new Date(OCCURRED_AT.getTime())]])

    expect((await select())[0]?.updated_at).toBe('2000-01-01 00:00:00')
  })
})
