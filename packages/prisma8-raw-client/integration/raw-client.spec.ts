import { Pool, types } from 'pg'

import { Prisma8RawClient } from '../src'

const URL =
  process.env.PRISMA8_TEST_POSTGRES_URL ??
  'postgresql://prisma8_test:prisma8_test@127.0.0.1:5432/prisma8_test'

const utc = (
  ...args: [number, number, number, number?, number?, number?, number?]
) => new Date(Date.UTC(...args))

describe('Prisma8RawClient（実 DB）', () => {
  const pool = new Pool({ connectionString: URL })
  const prisma = new Prisma8RawClient(pool)

  const select = async (expression: string) => {
    const [row] = await prisma.$queryRawUnsafe(`SELECT ${expression} AS v`)
    return row?.v
  }

  const count = async () => {
    const [row] = await prisma.$queryRawUnsafe(
      'SELECT count(*) AS count FROM p8_raw_items',
    )
    return row?.count
  }

  beforeEach(async () => {
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS p8_raw_items')
    await prisma.$executeRawUnsafe(
      `CREATE TABLE p8_raw_items (
        ts timestamp(3), tstz timestamptz(3), d date, t time(3),
        list timestamp(3)[], amount numeric
      )`,
    )
  })

  afterAll(async () => {
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS p8_raw_items')
    await pool.end()
  })

  it('タイムゾーンが Asia/Tokyo の状態で検証している', () => {
    expect(new Date(2020, 0, 1).getTimezoneOffset()).toBe(-540)
  })

  describe('戻り値の型', () => {
    it.each([
      ['int8', "'9007199254740993'::int8", 9007199254740993n],
      [
        'timestamp',
        "'2020-01-02 03:04:05.678'::timestamp",
        utc(2020, 0, 2, 3, 4, 5, 678),
      ],
      [
        'timestamptz',
        "'2020-01-02 03:04:05.678+00'::timestamptz",
        utc(2020, 0, 2, 3, 4, 5, 678),
      ],
      ['date', "'2020-01-02'::date", utc(2020, 0, 2)],
      ['time', "'12:34:56.789'::time", utc(1970, 0, 1, 12, 34, 56, 789)],
      ['timetz', "'12:34:56+09'::timetz", utc(1970, 0, 1, 12, 34, 56)],
      [
        'numeric',
        "'12345678901234567890.123456789'::numeric",
        '12345678901234567890.123456789',
      ],
      ['oid', "'4294967295'::oid", 4294967295n],
      ['infinity', "'infinity'::timestamp", Infinity],
      ['-infinity', "'-infinity'::date", -Infinity],
    ])('%s', async (_, expression, expected) => {
      expect(await select(expression)).toEqual(expected)
    })

    it('紀元前の日付と日時は紀元前の年になる', async () => {
      const date = await select("'0044-03-15 BC'::date")
      const timestamp = await select("'0044-03-15 12:00:00 BC'::timestamp")

      expect(date).toEqual(new Date('-000043-03-15T00:00:00.000Z'))
      expect(timestamp).toEqual(new Date('-000043-03-15T12:00:00.000Z'))
    })

    it('timestamptz はセッションの TimeZone によらず同じ時刻になる', async () => {
      const tokyo = new Pool({
        connectionString: URL,
        options: '-c TimeZone=Asia/Tokyo',
      })
      const [row] = await new Prisma8RawClient(tokyo)
        .$queryRawUnsafe(
          `SELECT current_setting('TimeZone') AS zone,
            '2020-01-02 03:04:05+00'::timestamptz AS v,
            ARRAY['2020-01-02 03:04:05+00']::timestamptz[] AS list,
            '0044-03-15 12:00:00+00 BC'::timestamptz AS bc,
            'infinity'::timestamptz AS inf`,
        )
        .finally(() => tokyo.end())

      expect(row).toEqual({
        zone: 'Asia/Tokyo',
        v: utc(2020, 0, 2, 3, 4, 5),
        list: [utc(2020, 0, 2, 3, 4, 5)],
        bc: new Date('-000043-03-15T12:00:00.000Z'),
        inf: Infinity,
      })
    })

    it('利用者がグローバルに変えた型パーサーの影響を受けない', async () => {
      const original = types.getTypeParser(types.builtins.TIMESTAMPTZ)
      types.setTypeParser(types.builtins.TIMESTAMPTZ, () => 'custom')
      vi.resetModules()
      const reloaded = await import('../src')
      const [row] = await new reloaded.Prisma8RawClient(pool)
        .$queryRawUnsafe(
          "SELECT '2020-01-02'::date AS d, '2020-01-02 03:04:05+00'::timestamptz AS tstz",
        )
        .finally(() =>
          types.setTypeParser(types.builtins.TIMESTAMPTZ, original),
        )

      expect(row).toEqual({
        d: utc(2020, 0, 2),
        tstz: utc(2020, 0, 2, 3, 4, 5),
      })
    })

    it('DateStyle が ISO でない接続では、null にせず例外を投げる', async () => {
      const german = new Pool({
        connectionString: URL,
        options: '-c DateStyle=German',
      })
      const result = new Prisma8RawClient(german)
        .$queryRawUnsafe("SELECT '2020-01-02'::date AS v")
        .finally(() => german.end())

      await expect(result).rejects.toThrow('DateStyle')
    })

    it('money は pg の文字列のままになる', async () => {
      const value = await select('1234.5::numeric::money')
      const expected = await select('(1234.5::numeric::money)::text')

      expect(value).toBe(expected)
    })

    it.each([
      [
        'int8[]',
        "'{1,NULL,9007199254740993}'::int8[]",
        [1n, null, 9007199254740993n],
      ],
      [
        '入れ子の int8[]',
        "'{{1,NULL},{3,4}}'::int8[]",
        [
          [1n, null],
          [3n, 4n],
        ],
      ],
      [
        'timestamp[]',
        "ARRAY['2020-01-02 03:04:05', NULL]::timestamp[]",
        [utc(2020, 0, 2, 3, 4, 5), null],
      ],
      [
        'timestamptz[]',
        "ARRAY['2020-01-02 03:04:05+00']::timestamptz[]",
        [utc(2020, 0, 2, 3, 4, 5)],
      ],
      ['date[]', "ARRAY['2020-01-02']::date[]", [utc(2020, 0, 2)]],
      ['time[]', "ARRAY['12:34:56']::time[]", [utc(1970, 0, 1, 12, 34, 56)]],
      [
        'timetz[]',
        "ARRAY['12:34:56+09']::timetz[]",
        [utc(1970, 0, 1, 12, 34, 56)],
      ],
      [
        'numeric[]',
        "ARRAY['12345678901234567890.123456789', NULL]::numeric[]",
        ['12345678901234567890.123456789', null],
      ],
    ])('%s', async (_, expression, expected) => {
      expect(await select(expression)).toEqual(expected)
    })

    it.each([
      ['oid[]', "'{1,NULL}'::oid[]", [1n, null]],
      ['bit[]', "ARRAY[B'101', NULL]::bit(3)[]", ['101', null]],
      ['varbit[]', "ARRAY[B'10']::varbit[]", ['10']],
      ['xml[]', "ARRAY['<a>1,2</a>'::xml]", ['<a>1,2</a>']],
      ['空の date[]', "'{}'::date[]", []],
    ])('%s', async (_, expression, expected) => {
      expect(await select(expression)).toEqual(expected)
    })

    it('money[] は文字列の配列になる', async () => {
      const value = await select('ARRAY[1.5::numeric::money]')
      const expected = await select('(1.5::numeric::money)::text')

      expect(value).toEqual([expected])
    })

    it('差し替えていない型は pg の既定のままになる', async () => {
      expect(await select('1::int4')).toBe(1)
      expect(await select(`'{"a":1}'::jsonb`)).toEqual({ a: 1 })
    })
  })

  describe('引数の変換', () => {
    const value = utc(2020, 0, 2, 23, 4, 5, 678)

    it('Date は timestamp / timestamptz / date / time 列に UTC の値で入る', async () => {
      await prisma.$executeRawUnsafe(
        'INSERT INTO p8_raw_items (ts, tstz, d, t) VALUES ($1, $2, $3, $4)',
        value,
        value,
        value,
        value,
      )

      const rows = await prisma.$queryRawUnsafe(
        `SELECT ts::text, (tstz AT TIME ZONE 'UTC')::text AS tstz, d::text, t::text FROM p8_raw_items`,
      )
      expect(rows).toEqual([
        {
          ts: '2020-01-02 23:04:05.678',
          tstz: '2020-01-02 23:04:05.678',
          d: '2020-01-02',
          t: '23:04:05.678',
        },
      ])
    })

    it.each([
      ['紀元前', new Date('-000043-03-15T12:00:00.000Z')],
      ['西暦 1 年', new Date('0001-01-01T00:00:00.000Z')],
      ['西暦 10000 年以降', new Date('+012020-01-02T03:04:05.006Z')],
    ])('%sの Date は書いた値をそのまま読み戻せる', async (_, date) => {
      const [row] = await prisma.$queryRawUnsafe(
        'SELECT $1::timestamp AS ts, $1::timestamptz AS tstz',
        date,
      )

      expect(row).toEqual({ ts: date, tstz: date })
    })

    it('Date の配列は要素ごとに UTC の値で入る', async () => {
      await prisma.$executeRawUnsafe(
        'INSERT INTO p8_raw_items (list) VALUES ($1)',
        [value, null],
      )

      const rows = await prisma.$queryRawUnsafe(
        'SELECT list::text FROM p8_raw_items',
      )
      expect(rows).toEqual([{ list: '{"2020-01-02 23:04:05.678",NULL}' }])
    })

    it('toFixed を持つオブジェクトは toFixed() の文字列で入る', async () => {
      const decimal = {
        toFixed: () => '12345678901234567890.5',
        toJSON: () => '12345678901234567890.5',
      }

      await prisma.$executeRawUnsafe(
        'INSERT INTO p8_raw_items (amount) VALUES ($1)',
        decimal,
      )

      const rows = await prisma.$queryRawUnsafe(
        'SELECT amount FROM p8_raw_items',
      )
      expect(rows).toEqual([{ amount: '12345678901234567890.5' }])
    })

    it('number は丸めずに渡る', async () => {
      const [row] = await prisma.$queryRawUnsafe(
        'SELECT $1::numeric AS v',
        1.25,
      )

      expect(row?.v).toBe('1.25')
    })
  })

  it('$executeRawUnsafe は影響した行数を返す', async () => {
    const affected = await prisma.$executeRawUnsafe(
      'INSERT INTO p8_raw_items (amount) VALUES (1), (2)',
    )

    expect(affected).toBe(2)
  })

  it('複文は拒否する', async () => {
    await expect(prisma.$queryRawUnsafe('SELECT 1; SELECT 2')).rejects.toThrow(
      'multiple commands',
    )
    await expect(
      prisma.$executeRawUnsafe(
        'DELETE FROM p8_raw_items; DROP TABLE p8_raw_items',
      ),
    ).rejects.toThrow('multiple commands')
  })

  describe('$transaction', () => {
    const insert = 'INSERT INTO p8_raw_items (amount) VALUES (1)'

    it('成功すると行が残る', async () => {
      await prisma.$transaction((tx) => tx.$executeRawUnsafe(insert))

      expect(await count()).toBe(1n)
    })

    it('処理が投げるとロールバックして行が残らない', async () => {
      await expect(
        prisma.$transaction(async (tx) => {
          await tx.$executeRawUnsafe(insert)
          throw new Error('abort')
        }),
      ).rejects.toThrow('abort')

      expect(await count()).toBe(0n)
    })

    it('SQL エラーを握りつぶしても、確定していないので投げる', async () => {
      await expect(
        prisma.$transaction(async (tx) => {
          await tx.$executeRawUnsafe(insert)
          await tx.$queryRawUnsafe('SELECT 1 / 0').catch(() => undefined)
        }),
      ).rejects.toThrow('not committed')

      expect(await count()).toBe(0n)
    })

    it('並行する処理の片方が投げた後の書き込みは拒否し、行を残さない', async () => {
      const late = Promise.withResolvers<unknown>()
      await expect(
        prisma.$transaction(async (tx) => {
          const slow = async () => {
            await tx.$executeRawUnsafe(insert)
            await new Promise((resolve) => setTimeout(resolve, 50))
            await tx.$executeRawUnsafe(insert)
          }
          slow().then(late.resolve, late.resolve)
          throw new Error('abort')
        }),
      ).rejects.toThrow('abort')

      expect(await late.promise).toEqual(
        new Error('Transaction is already closed.'),
      )
      expect(await count()).toBe(0n)
    })
  })
})
