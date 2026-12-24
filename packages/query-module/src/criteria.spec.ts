import { describe, expect, it } from 'vitest'

import { QueryCriteria } from './criteria'
import { QueryRunnerInvalidCriteriaException } from './exceptions'

describe('QueryCriteria', () => {
  describe('null/undefined value handling', () => {
    describe('when filter contains null values', () => {
      it('should filter out null values and not cause sql-builder errors', () => {
        const criteria = new QueryCriteria(
          { name: 'name', value: 'value' },
          {
            filter: {
              name: null, // この null がフィルタリングされるべき
              value: { eq: 'test' }, // この値は残るべき
            },
          },
        )

        const result = criteria.filter as any

        // null値のフィールドは除外され、有効な値のみが残る
        expect(result).toEqual({
          value: {
            column: 'value',
            value: { eq: 'test' },
            filter: undefined,
          },
        })

        // name フィールドは null だったため除外される
        expect(result).not.toHaveProperty('name')
      })
    })

    describe('when filter contains undefined values', () => {
      it('should filter out undefined values', () => {
        const criteria = new QueryCriteria(
          { name: 'name', value: 'value' },
          {
            filter: {
              name: undefined, // この undefined がフィルタリングされるべき
              value: { eq: 'test' }, // この値は残るべき
            },
          },
        )

        const result = criteria.filter as any

        // undefined値のフィールドは除外され、有効な値のみが残る
        expect(result).toEqual({
          value: {
            column: 'value',
            value: { eq: 'test' },
            filter: undefined,
          },
        })

        // name フィールドは undefined だったため除外される
        expect(result).not.toHaveProperty('name')
      })
    })

    describe('when filter array contains null/undefined elements', () => {
      it('should filter out fields with null/undefined values from each filter', () => {
        const criteria = new QueryCriteria(
          { name: 'name', value: 'value', age: 'age' },
          {
            filter: [
              {
                name: { eq: 'valid' },
                value: null, // これは除外される
              },
              {
                name: undefined, // これは除外される
                age: { gt: 18 }, // これは残る
              },
            ],
          },
        )

        const result = criteria.filter as any[]

        expect(result).toHaveLength(2)

        // 最初のフィルタ: name のみ残る (value は null で除外)
        expect(result[0]).toEqual({
          name: {
            column: 'name',
            value: { eq: 'valid' },
            filter: undefined,
          },
        })
        expect(result[0]).not.toHaveProperty('value')

        // 2番目のフィルタ: age のみ残る (name は undefined で除外)
        expect(result[1]).toEqual({
          age: {
            column: 'age',
            value: { gt: 18 },
            filter: undefined,
          },
        })
        expect(result[1]).not.toHaveProperty('name')
      })
    })

    describe('when all filter values are null/undefined', () => {
      it('should return empty filter object for single filter', () => {
        const criteria = new QueryCriteria(
          { name: 'name', value: 'value' },
          {
            filter: {
              name: null,
              value: undefined,
            },
          },
        )

        const result = criteria.filter

        // 全ての値が null/undefined の場合、空のオブジェクトが返される
        expect(result).toEqual({})
      })

      it('should exclude empty filter objects from array', () => {
        const criteria = new QueryCriteria(
          { name: 'name', value: 'value' },
          {
            filter: [
              {
                name: { eq: 'valid' }, // これは残る
              },
              {
                name: null, // このフィルタ全体が空になる
                value: undefined,
              },
            ],
          },
        )

        const result = criteria.filter as any[]

        expect(result).toHaveLength(1)
        expect(result[0]).toEqual({
          name: {
            column: 'name',
            value: { eq: 'valid' },
            filter: undefined,
          },
        })
      })
    })

    describe('edge cases', () => {
      it('should handle empty object values correctly', () => {
        const criteria = new QueryCriteria(
          { name: 'name' },
          {
            filter: {
              name: {}, // 空のオブジェクトは有効な値として扱われる
            },
          },
        )

        const result = criteria.filter as any

        expect(result).toEqual({
          name: {
            column: 'name',
            value: {},
            filter: undefined,
          },
        })
      })

      it('should handle false/0 values correctly (should not filter out)', () => {
        const criteria = new QueryCriteria(
          { active: 'active', count: 'count' },
          {
            filter: {
              active: { eq: false }, // false は有効な値
              count: { eq: 0 }, // 0 は有効な値
            },
          },
        )

        const result = criteria.filter as any

        expect(result).toEqual({
          active: {
            column: 'active',
            value: { eq: false },
            filter: undefined,
          },
          count: {
            column: 'count',
            value: { eq: 0 },
            filter: undefined,
          },
        })
      })
    })

    describe('regression test: sql-builder compatibility', () => {
      it('should not create filter structures that cause sql-builder errors', () => {
        // この修正前は、この構造が sql-builder でエラーを引き起こしていた
        const criteria = new QueryCriteria(
          { name: 'name', value: 'value' },
          {
            filter: {
              name: null, // 修正前: これが { value: null } 構造を作って sql-builder エラー
              value: { eq: 'test' },
            },
          },
        )

        const result = criteria.filter as any

        // null 値は完全に除外され、sql-builder に渡されない
        expect(result).toEqual({
          value: {
            column: 'value',
            value: { eq: 'test' },
            filter: undefined,
          },
        })

        // name は null だったため存在しない
        expect(result).not.toHaveProperty('name')

        // この結果が sql-builder に渡されても、null 値が原因でエラーは発生しない
        // なぜなら、null 値を含む構造体自体が作られないから
      })
    })
  })
})

describe('QueryCriteria の外部入力の扱い', () => {
  const conditionsOf = (criteria: QueryCriteria<Record<string, unknown>>) =>
    [criteria.filter].flat().flatMap((filter) =>
      Object.entries(filter).map(([key, property]) => ({
        key,
        column: property?.column,
        value: property?.value,
      })),
    )
  const build = (
    rules: Record<string, string | { column?: () => string; filter?: never }>,
    filter: unknown,
    options?: { allowUnmappedKeys?: boolean },
  ) =>
    new QueryCriteria<Record<string, unknown>>(
      rules,
      JSON.parse(JSON.stringify({ filter })),
      options,
    )

  describe('rules に無いキーの場合', () => {
    it.each(['i.tenant', 'having:count', '__proto__', 'toString'])(
      'filter の %s は例外になる',
      (key) => {
        const filter = JSON.parse(`{${JSON.stringify(key)}:{"eq":2}}`)

        expect(() => build({ tenantId: 'i.tenant' }, filter)).toThrow(
          QueryRunnerInvalidCriteriaException,
        )
      },
    )

    it('例外はキー名を持ち、message に値を含めない', () => {
      const run = () => build({}, { secretKey: { eq: 'secret-value' } })

      expect(run).toThrow(expect.objectContaining({ key: 'secretKey' }))
      expect(run).toThrow(/^(?!.*secret-value).*secretKey/)
    })

    it('値が null の場合は無視する', () => {
      expect(build({}, { unknown: null }).filter).toEqual({})
    })

    it('orderBy は例外になる', () => {
      expect(
        () =>
          new QueryCriteria<Record<string, unknown>>(
            {},
            { orderBy: 'secret:desc' },
          ),
      ).toThrow(QueryRunnerInvalidCriteriaException)
    })

    it('orderBy の空文字は無視する', () => {
      expect(
        () => new QueryCriteria<Record<string, unknown>>({}, { orderBy: [''] }),
      ).not.toThrow()
    })

    it('allowUnmappedKeys なら列名としてそのまま使う', () => {
      const criteria = new QueryCriteria<Record<string, unknown>>(
        {},
        { filter: { name: { eq: 'a' } }, orderBy: 'name:desc' },
        { allowUnmappedKeys: true },
      )

      expect(conditionsOf(criteria)).toEqual([
        { key: 'name', column: null, value: { eq: 'a' } },
      ])
      expect(criteria.orderBy).toBe('name:desc')
    })

    it('allowUnmappedKeys なら __proto__ のキーも条件として残る', () => {
      const filter = JSON.parse('{"__proto__":{"eq":1}}')

      const criteria = build({}, filter, { allowUnmappedKeys: true })

      expect(conditionsOf(criteria)).toEqual([
        { key: '__proto__', column: null, value: { eq: 1 } },
      ])
    })
  })

  describe('複数の条件が同じ列に解決される場合', () => {
    const rules = { tenantId: 'i.tenant', ownerId: 'i.tenant' }

    it('rules に無いキーで列名を指定すると例外になる', () => {
      const filter = {
        ...JSON.parse('{"tenantId":0,"i.tenant":{"eq":2}}'),
        tenantId: { eq: 1 },
      }

      expect(() => build({ tenantId: 'i.tenant' }, filter)).toThrow(
        QueryRunnerInvalidCriteriaException,
      )
    })

    it.each([
      [{ tenantId: { eq: 1 }, 'i.tenant': { eq: 2 } }, [1, 2]],
      [{ 'i.tenant': { eq: 2 }, tenantId: { eq: 1 } }, [2, 1]],
      [{ tenantId: { eq: 1 }, ownerId: { eq: 2 } }, [1, 2]],
    ])('%j は両方の条件を残す', (filter, expected) => {
      const criteria = build(rules, filter, { allowUnmappedKeys: true })

      expect(conditionsOf(criteria)).toEqual([
        {
          key: 'i.tenant',
          column: expect.toBeOneOf([null, 'i.tenant']),
          value: { eq: expected[0] },
        },
        { key: 'i.tenant#1', column: 'i.tenant', value: { eq: expected[1] } },
      ])
    })

    it('連番が既存のキーと衝突しない', () => {
      const criteria = build(
        rules,
        { tenantId: { eq: 1 }, 'i.tenant#1': { eq: 3 }, ownerId: { eq: 2 } },
        { allowUnmappedKeys: true },
      )

      expect(conditionsOf(criteria).map(({ key }) => key)).toEqual([
        'i.tenant',
        'i.tenant#1',
        'i.tenant#2',
      ])
    })

    it('having: のキーの衝突は列名から having: を除く', () => {
      const criteria = build(
        { total: 'having:count', 'having:count': { filter: undefined } },
        { total: { gt: 1 }, 'having:count': { lt: 5 } },
      )

      expect(conditionsOf(criteria)[1]).toEqual({
        key: 'having:count#1',
        column: 'count',
        value: { lt: 5 },
      })
    })

    it.each([
      ['having:total', 'total'],
      ['having:total', 'having:total'],
      ['total', 'having:total'],
    ])('rules が %s: %s なら total 列の HAVING になる', (key, column) => {
      const criteria = build({ [key]: column }, { [key]: { gt: 1 } })

      expect(conditionsOf(criteria)).toEqual([
        { key: 'having:total', column: 'total', value: { gt: 1 } },
      ])
    })

    it('列関数の場合は関数を引き継ぐ', () => {
      const column = () => 'expression'
      const criteria = build(
        { alias: 'name', name: { column } },
        { alias: { eq: 1 }, name: { eq: 2 } },
      )

      expect(conditionsOf(criteria)[1]).toEqual({
        key: 'name#1',
        column,
        value: { eq: 2 },
      })
    })
  })

  describe('配列の filter に名前付きのプロパティが足されている場合', () => {
    it.each([[[]], [[{ name: { contains: '' } }]]])(
      '%j は条件を捨てずに例外になる',
      (filter) => {
        const enforced = Object.assign(filter, { tenantId: { eq: 1 } })

        expect(
          () =>
            new QueryCriteria<Record<string, unknown>>(
              { tenantId: 'i.tenant', name: 'name' },
              { filter: enforced },
            ),
        ).toThrow(QueryRunnerInvalidCriteriaException)
      },
    )
  })

  describe('条件の形が不正な場合', () => {
    const rules = { tenantId: 'i.tenant', name: 'name' }

    it.each([
      { tenantId: 1 },
      { tenantId: 0 },
      { tenantId: '1' },
      { tenantId: '' },
      { tenantId: true },
      { tenantId: [{ eq: 2 }] },
      { tenantId: { '= 1 OR 1=1 --': 1 } },
      { tenantId: { toString: 1 } },
      { tenantId: JSON.parse('{"__proto__":1}') },
      { tenantId: { in: '1' } },
      { name: { contains: ['x'] } },
      { name: { not_contains: { a: 1 } } },
    ])('%j は例外になる', (filter) => {
      expect(() => build(rules, filter)).toThrow(
        QueryRunnerInvalidCriteriaException,
      )
    })

    it.each([
      { tenantId: {} },
      { tenantId: { in: null } },
      { tenantId: { in: [] } },
      { name: { contains: null } },
      { name: { contains: '' } },
      { name: { not_contains: '' } },
    ])('%j は受け付ける', (filter) => {
      expect(() => build(rules, filter)).not.toThrow()
    })

    it('filter 関数を持つキーは演算子を検査しない', () => {
      const criteria = new QueryCriteria<Record<string, unknown>>(
        { name: { filter: () => undefined } },
        JSON.parse('{"filter":{"name":{"custom":["x"]}}}'),
      )

      expect(conditionsOf(criteria)).toHaveLength(1)
    })

    it('filter 関数を持つキーでもオブジェクトでない値は例外になる', () => {
      expect(
        () =>
          new QueryCriteria<Record<string, unknown>>(
            { name: { filter: () => undefined } },
            JSON.parse('{"filter":{"name":"x"}}'),
          ),
      ).toThrow(QueryRunnerInvalidCriteriaException)
    })
  })
})
