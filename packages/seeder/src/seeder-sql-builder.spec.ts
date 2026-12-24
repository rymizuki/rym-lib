import { describe, expect, it } from 'vitest'

import { SeederSqlBuilder } from './seeder-sql-builder'

describe('SeederSqlBuilder', () => {
  describe('fromOptions', () => {
    const placeholderOf = (
      options: Parameters<typeof SeederSqlBuilder.fromOptions>[0],
    ) => SeederSqlBuilder.fromOptions(options).selectByPk('t', 'id', 1).sql

    describe('placeholder を指定しない場合', () => {
      it('quote も未指定なら ` と ? で組み立てる', () => {
        expect(placeholderOf({})).toBe(
          'SELECT * FROM `t` WHERE `id` = ? LIMIT 1',
        )
      })

      it('quote が ` なら ? で組み立てる', () => {
        expect(placeholderOf({ quote: '`' })).toBe(
          'SELECT * FROM `t` WHERE `id` = ? LIMIT 1',
        )
      })

      it('quote が " なら $ で組み立てる', () => {
        expect(placeholderOf({ quote: '"' })).toBe(
          'SELECT * FROM "t" WHERE "id" = $1 LIMIT 1',
        )
      })

      it('quote が空なら $ で組み立てる', () => {
        expect(placeholderOf({ quote: '' })).toBe(
          'SELECT * FROM t WHERE id = $1 LIMIT 1',
        )
      })
    })

    describe('placeholder を指定した場合', () => {
      it('quote が ` でも指定した $ を使う', () => {
        expect(placeholderOf({ quote: '`', placeholder: '$' })).toBe(
          'SELECT * FROM `t` WHERE `id` = $1 LIMIT 1',
        )
      })

      it('quote が " でも指定した ? を使う', () => {
        expect(placeholderOf({ quote: '"', placeholder: '?' })).toBe(
          'SELECT * FROM "t" WHERE "id" = ? LIMIT 1',
        )
      })
    })
  })

  describe('プレースホルダーが $ の場合', () => {
    const builder = new SeederSqlBuilder('`', '$')

    describe('selectByPk', () => {
      it('主キー1件の SELECT と値を返す', () => {
        expect(builder.selectByPk('users', 'id', 7)).toEqual({
          sql: 'SELECT * FROM `users` WHERE `id` = $1 LIMIT 1',
          values: [7],
        })
      })
    })

    describe('selectByPks', () => {
      it('番号付きの IN 句を返す', () => {
        expect(builder.selectByPks('users', 'id', [1, 2, 3])).toEqual({
          sql: 'SELECT * FROM `users` WHERE `id` IN ($1, $2, $3)',
          values: [1, 2, 3],
        })
      })
    })

    describe('insert', () => {
      it('1行なら単一 VALUES の INSERT を返す', () => {
        expect(builder.insert('users', ['id', 'name'], [[1, 'a']])).toEqual({
          sql: 'INSERT INTO `users` (`id`, `name`) VALUES ($1, $2)',
          values: [1, 'a'],
        })
      })

      it('複数行なら番号を通しで振り、値を行優先で並べる', () => {
        expect(
          builder.insert(
            'users',
            ['id', 'name'],
            [
              [1, 'a'],
              [2, 'b'],
            ],
          ),
        ).toEqual({
          sql: 'INSERT INTO `users` (`id`, `name`) VALUES ($1, $2), ($3, $4)',
          values: [1, 'a', 2, 'b'],
        })
      })
    })

    describe('update', () => {
      it('SET の後ろに主キーの番号を振り、値の末尾に主キーを置く', () => {
        expect(
          builder.update('users', 'id', ['name', 'age'], ['a', 3], 9),
        ).toEqual({
          sql: 'UPDATE `users` SET `name` = $1, `age` = $2 WHERE `id` = $3',
          values: ['a', 3, 9],
        })
      })
    })
  })

  describe('プレースホルダーが ? の場合', () => {
    const builder = new SeederSqlBuilder('"', '?')

    it('select は全位置を番号なしの ? にし、引用符を指定のものにする', () => {
      expect(builder.selectByPks('users', 'id', [1, 2]).sql).toBe(
        'SELECT * FROM "users" WHERE "id" IN (?, ?)',
      )
    })

    it('insert は全位置を番号なしの ? にし、引用符を指定のものにする', () => {
      expect(
        builder.insert(
          'users',
          ['id', 'name'],
          [
            [1, 'a'],
            [2, 'b'],
          ],
        ).sql,
      ).toBe('INSERT INTO "users" ("id", "name") VALUES (?, ?), (?, ?)')
    })

    it('update は全位置を番号なしの ? にし、引用符を指定のものにする', () => {
      expect(builder.update('users', 'id', ['name'], ['a'], 1).sql).toBe(
        'UPDATE "users" SET "name" = ? WHERE "id" = ?',
      )
    })
  })

  describe('引用符が空の場合', () => {
    it('識別子を引用しない', () => {
      expect(
        new SeederSqlBuilder('', '$').selectByPk('users', 'id', 1).sql,
      ).toBe('SELECT * FROM users WHERE id = $1 LIMIT 1')
    })
  })

  describe('readsSchema', () => {
    it('placeholder が $ なら true', () => {
      expect(new SeederSqlBuilder('"', '$').readsSchema()).toBe(true)
    })

    it('placeholder が ? なら false', () => {
      expect(new SeederSqlBuilder('`', '?').readsSchema()).toBe(false)
    })
  })

  describe('columnsOf', () => {
    it('現在のスキーマのテーブルの列情報を、テーブル名を束縛して読む', () => {
      expect(new SeederSqlBuilder('"', '$').columnsOf('users')).toEqual({
        sql: 'SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = $1',
        values: ['users'],
      })
    })
  })
})

describe('SeederSqlBuilder の識別子', () => {
  const injected = 'name") SELECT $1 --'
  const escaped = '"name"") SELECT $1 --"'

  describe('引用符が " で識別子に " が含まれる場合', () => {
    const builder = new SeederSqlBuilder('"', '$')

    it('insert の列名は引用符を二重化する', () => {
      expect(builder.insert('users', [injected], [['a']]).sql).toBe(
        `INSERT INTO "users" (${escaped}) VALUES ($1)`,
      )
    })

    it('insert のテーブル名は引用符を二重化する', () => {
      expect(builder.insert(injected, ['id'], [[1]]).sql).toBe(
        `INSERT INTO ${escaped} ("id") VALUES ($1)`,
      )
    })

    it('update の列名と主キー名は引用符を二重化する', () => {
      expect(builder.update('users', injected, [injected], ['a'], 1).sql).toBe(
        `UPDATE "users" SET ${escaped} = $1 WHERE ${escaped} = $2`,
      )
    })

    it('selectByPk のテーブル名と主キー名は引用符を二重化する', () => {
      expect(builder.selectByPk(injected, injected, 1).sql).toBe(
        `SELECT * FROM ${escaped} WHERE ${escaped} = $1 LIMIT 1`,
      )
    })

    it('selectByPks のテーブル名と主キー名は引用符を二重化する', () => {
      expect(builder.selectByPks(injected, injected, [1]).sql).toBe(
        `SELECT * FROM ${escaped} WHERE ${escaped} IN ($1)`,
      )
    })
  })

  describe('引用符が ` で識別子に ` が含まれる場合', () => {
    it('引用符を二重化する', () => {
      expect(
        new SeederSqlBuilder('`', '?').selectByPk('a`b', 'id', 1).sql,
      ).toBe('SELECT * FROM `a``b` WHERE `id` = ? LIMIT 1')
    })
  })

  describe('引用符が空の場合', () => {
    const builder = new SeederSqlBuilder('', '$')

    it('英数字・アンダースコア・ドット区切りはそのまま使う', () => {
      expect(builder.selectByPk('public.users', '_id1', 1).sql).toBe(
        'SELECT * FROM public.users WHERE _id1 = $1 LIMIT 1',
      )
    })

    it.each([injected, 'a b', '1a', 'a..b', ''])(
      '不正な識別子 %j は Error を投げる',
      (identifier) => {
        expect(() => builder.selectByPk(identifier, 'id', 1)).toThrow(
          'unsafe identifier',
        )
      },
    )
  })

  describe('プレースホルダーが ? で識別子に ? が含まれる場合', () => {
    it('Error を投げる', () => {
      expect(() =>
        new SeederSqlBuilder('`', '?').insert('users', ['a?'], [[1]]),
      ).toThrow('unsafe identifier')
    })
  })
})
