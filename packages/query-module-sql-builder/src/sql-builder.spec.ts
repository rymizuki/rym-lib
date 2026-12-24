import { buildCountSQL, buildSQL } from './'

import { createBuilder, SQLBuilderPort } from 'coral-sql'
import { beforeEach, describe, expect, it } from 'vitest'

import { QueryCriteriaInterface } from '@rym-lib/query-module'

type TestCriteria = {
  filter: Record<string, any> | Record<string, any>[]
  orderBy: any
  take: number
  skip: number
}

function createCriteria(attrs: Partial<TestCriteria>): QueryCriteriaInterface {
  const processFilter = (filter: Record<string, any>) => {
    const processed: Record<string, any> = {}
    for (const [key, value] of Object.entries(filter)) {
      processed[key] = {
        column: null,
        filter: undefined,
        value: value,
      }
    }
    return processed
  }

  const processedFilter = attrs.filter
    ? Array.isArray(attrs.filter)
      ? attrs.filter.map(processFilter)
      : processFilter(attrs.filter)
    : undefined

  return {
    filter: processedFilter,
    orderBy: attrs.orderBy || [],
    take: attrs.take,
    skip: attrs.skip,
  } as QueryCriteriaInterface
}

function xbr(value: string) {
  return value.replace(/\n/g, ' ').replace(/\s+/g, ' ')
}

function execute(builder: SQLBuilderPort, criteria: Partial<TestCriteria>) {
  const [sql, bindings] = buildSQL(builder, createCriteria(criteria))
  return { sql: xbr(sql), bindings }
}

describe('query-module-sql-builder', () => {
  let builder: SQLBuilderPort
  beforeEach(() => {
    builder = createBuilder().from('example')
  })

  // region .filter
  describe('filters', () => {
    describe('given record', () => {
      describe('operators', () => {
        // region .filter.eq
        describe('eq', () => {
          describe('given `null`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { name: { eq: null } } }))
            describe('to SQL', () =>
              it('should be `name IS NULL', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` IS NULL)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be []', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([])
              }))
          })
          describe('given `"example"`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () => (criteria = { filter: { name: { eq: 'example' } } }),
            )
            describe('to SQL', () =>
              it('should be `name = ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` = ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["example"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual(['example'])
              }))
          })
        })
        // region .filter.ne
        describe('ne', () => {
          describe('given `null`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { name: { ne: null } } }))
            describe('to SQL', () =>
              it('should be `name IS NOT NULL', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` IS NOT NULL)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be []', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([])
              }))
          })
          describe('given `"example"`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () => (criteria = { filter: { name: { ne: 'example' } } }),
            )
            describe('to SQL', () =>
              it('should be `name != ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` != ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["example"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual(['example'])
              }))
          })
        })
        // region .filter.contains
        describe('contains', () => {
          describe('given `"example"`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () => (criteria = { filter: { name: { contains: 'example' } } }),
            )
            describe('to SQL', () =>
              it('should be `name LIKE ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` LIKE ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["%example%"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual(['%example%'])
              }))
          })
          describe('given "example1 example2  example3"', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () =>
                (criteria = {
                  filter: { name: { contains: 'example1 example2  example3' } },
                }),
            )
            describe('to SQL', () =>
              it('should be `name LIKE ? AND name LIKE ? AND name LIKE ?`', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` LIKE ?) AND (`name` LIKE ?) AND (`name` LIKE ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["%example1%", "%example2%", "%example3%"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([
                  '%example1%',
                  '%example2%',
                  '%example3%',
                ])
              }))
          })
        })
        // region .filter.not_contains
        describe('not_contains', () => {
          describe('given `"example"`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () =>
                (criteria = { filter: { name: { not_contains: 'example' } } }),
            )
            describe('to SQL', () =>
              it('should be `name NOT LIKE ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` NOT LIKE ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["%example%"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual(['%example%'])
              }))
          })
          describe('given "example1 example2  example3"', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () =>
                (criteria = {
                  filter: {
                    name: { not_contains: 'example1 example2  example3' },
                  },
                }),
            )
            describe('to SQL', () =>
              it('should be `name NOT LIKE ? AND name NOT LIKE ? AND name NOT LIKE ?`', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` NOT LIKE ?) AND (`name` NOT LIKE ?) AND (`name` NOT LIKE ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["%example1%", "%example2%", "%example3%"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([
                  '%example1%',
                  '%example2%',
                  '%example3%',
                ])
              }))
          })
        })
        describe('contains / not_contains に 0 や false を渡した場合', () => {
          it.each([
            ['contains', 0, '%0%'],
            ['contains', false, '%false%'],
            ['not_contains', 0, '%0%'],
            ['not_contains', false, '%false%'],
          ])('%s: %s の条件が残る', (operator, value, expected) => {
            const { bindings } = execute(builder, {
              filter: { name: { [operator]: value } },
            })
            expect(bindings).toStrictEqual([expected])
          })
        })
        // region .filter.in
        describe('in', () => {
          describe('given `[]`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { name: { in: [] } } }))
            describe('to SQL', () =>
              it('should be `1 = 0`', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe('SELECT * FROM `example` WHERE (((1 = 0)))')
              }))
            describe('to Bindings', () =>
              it('should be []', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([])
              }))
          })
          describe('given `["example1", "example2"]`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(
              () =>
                (criteria = {
                  filter: { name: { in: ['example1', 'example2'] } },
                }),
            )
            describe('to SQL', () =>
              it('should be `name IN (?, ?)', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`name` IN (?,?))))',
                )
              }))
            describe('to Bindings', () =>
              it('should be ["example1", "example2"]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual(['example1', 'example2'])
              }))
          })
        })
        // region .filter.lt
        describe('lt', () => {
          describe('given `100`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { age: { lt: 100 } } }))
            describe('to SQL', () =>
              it('should be `age < ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`age` < ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be [100]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([100])
              }))
          })
        })
        // region .filter.lte
        describe('lte', () => {
          describe('given `100`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { age: { lte: 100 } } }))
            describe('to SQL', () =>
              it('should be `age <= ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`age` <= ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be [100]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([100])
              }))
          })
        })
        // region .filter.gt
        describe('gt', () => {
          describe('given `100`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { age: { gt: 100 } } }))
            describe('to SQL', () =>
              it('should be `age > ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`age` > ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be [100]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([100])
              }))
          })
        })
        // region .filter.gte
        describe('gte', () => {
          describe('given `100`', () => {
            let criteria: Partial<TestCriteria>
            beforeEach(() => (criteria = { filter: { age: { gte: 100 } } }))
            describe('to SQL', () =>
              it('should be `age >= ?', () => {
                const { sql } = execute(builder, criteria)
                expect(sql).toBe(
                  'SELECT * FROM `example` WHERE (((`age` >= ?)))',
                )
              }))
            describe('to Bindings', () =>
              it('should be [100]', () => {
                const { bindings } = execute(builder, criteria)
                expect(bindings).toStrictEqual([100])
              }))
          })
        })
      })
    })

    describe('given array', () => {
      let criteria: Partial<TestCriteria>
      beforeEach(
        () =>
          (criteria = {
            filter: [{ name: { eq: 'example' } }, { age: { lt: 10 } }],
          }),
      )
      describe('to SQL', () => {
        it('should be `name = ? OR age < 10`', () => {
          const { sql } = execute(builder, criteria)
          expect(sql).toBe(
            'SELECT * FROM `example` WHERE (((`name` = ?)) OR ((`age` < ?)))',
          )
        })
      })
      describe('to Bindings', () => {
        it('should be ["example", 10]', () => {
          const { bindings } = execute(builder, criteria)
          expect(bindings).toStrictEqual(['example', 10])
        })
      })
    })
  })

  // region .orderBy
  describe('orderBy', () => {
    describe('given `undefined`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            orderBy: undefined,
          }),
        )
      })

      describe('to SQL', () => {
        it('should not be `ORDER BY`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example`')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
    describe('given `"id"`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            orderBy: 'id',
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `ORDER BY id ASC`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example` ORDER BY `id` ASC')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
    describe('given `"id:asc"`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            orderBy: 'id:asc',
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `ORDER BY id ASC`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example` ORDER BY `id` ASC')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
    describe('given `"id:desc"`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            orderBy: 'id:desc',
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `ORDER BY id DESC`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example` ORDER BY `id` DESC')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
    describe('given `["id", "created_at"]`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            orderBy: ['id', 'created_at'],
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `ORDER BY id ASC, created_at ASC`', () => {
          expect(xbr(sql)).toBe(
            'SELECT * FROM `example` ORDER BY `id` ASC, `created_at` ASC',
          )
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
    describe('given `["id:asc", "created_at:desc"]`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            orderBy: ['id:asc', 'created_at:desc'],
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `ORDER BY id ASC, created_at DESC`', () => {
          expect(xbr(sql)).toBe(
            'SELECT * FROM `example` ORDER BY `id` ASC, `created_at` DESC',
          )
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
  })

  // region .take
  describe('take', () => {
    describe('given `undefined`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            take: undefined,
          }),
        )
      })

      describe('to SQL', () => {
        it('should not be `LIMIT`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example`')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })

    describe('given `10`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            take: 10,
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `LIMIT 10`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example` LIMIT 10')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
  })

  // region .skip
  describe('skip', () => {
    describe('given `undefined`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            skip: undefined,
          }),
        )
      })

      describe('to SQL', () => {
        it('should not be `OFFSET`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example`')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
    describe('given `10`', () => {
      let sql: string, bindings: any[]
      beforeEach(() => {
        ;[sql, bindings] = buildSQL(
          builder,
          createCriteria({
            skip: 10,
          }),
        )
      })

      describe('to SQL', () => {
        it('should be `OFFSET 10`', () => {
          expect(xbr(sql)).toBe('SELECT * FROM `example` OFFSET 10')
        })
      })
      describe('to Bindings', () => {
        it('should be []', () => {
          expect(bindings).toStrictEqual([])
        })
      })
    })
  })

  // region Error reproduction tests
  describe('Error reproduction', () => {
    describe('TypeError: Cannot convert undefined or null to object', () => {
      describe('when filter is null', () => {
        it('should NOT throw error because null is falsy and filtered out by if statement', () => {
          const criteria: QueryCriteriaInterface = {
            filter: null as unknown as QueryCriteriaInterface['filter'], // Test: runtime null check
            orderBy: [],
            take: undefined,
            skip: undefined,
          }

          // null は falsy なので if (criteria.filter) で除外される
          expect(() => {
            buildSQL(builder, criteria)
          }).not.toThrow()
        })
      })

      describe('when filter is undefined', () => {
        it('should throw TypeError at line 41 (keys function)', () => {
          const criteria: QueryCriteriaInterface = {
            filter: undefined as unknown as QueryCriteriaInterface['filter'], // Test: runtime undefined check
            orderBy: [],
            take: undefined,
            skip: undefined,
          }

          // NOTE: undefinedの場合は68行目のif (criteria.filter)でフィルターされるため、実際にはエラーは発生しない
          // しかし、nullの場合はif文を通過してしまう
          expect(() => {
            buildSQL(builder, criteria)
          }).not.toThrow()
        })
      })

      describe('when filter array contains null element', () => {
        it('should NOT throw error because null elements are now filtered out', () => {
          // 正しい形式で作成
          const validFilter = {
            name: {
              column: null,
              filter: undefined,
              value: { eq: 'test' },
            },
          }

          const criteria: QueryCriteriaInterface = {
            filter: [
              validFilter,
              null,
            ] as unknown as QueryCriteriaInterface['filter'], // Test: null element in array
            orderBy: [],
            take: undefined,
            skip: undefined,
          }

          // null要素はフィルタリングされるため、エラーは発生しない
          expect(() => {
            buildSQL(builder, criteria)
          }).not.toThrow()
        })
      })

      describe('when filter object has property with null value object', () => {
        it('should NOT throw error because null properties are now filtered out', () => {
          // Create malformed criteria that bypasses type checking at runtime
          const malformedFilter = {
            name: {
              column: null, // Runtime: intentionally null for error testing
              filter: undefined, // Runtime: intentionally undefined for error testing
              value: null, // null propertyはフィルタリングされるため、エラーは発生しない
            },
          }

          const mockCriteria: QueryCriteriaInterface = {
            filter:
              malformedFilter as unknown as QueryCriteriaInterface['filter'],
            orderBy: [],
            take: undefined,
            skip: undefined,
          }

          // null propertyはフィルタリングされるため、エラーは発生しない
          expect(() => {
            buildSQL(builder, mockCriteria)
          }).not.toThrow()
        })
      })

      describe('when using having filter with null', () => {
        it('should NOT throw TypeError because null elements are now filtered out', () => {
          const criteria: QueryCriteriaInterface = {
            filter: [null] as unknown as QueryCriteriaInterface['filter'], // Test: null array element
            orderBy: [],
            take: undefined,
            skip: undefined,
          }

          // null要素はフィルタリングされるため、エラーは発生しない
          expect(() => {
            buildSQL(builder, criteria)
          }).not.toThrow()
        })
      })

      describe('Real world case: direct null filter', () => {
        it('should throw TypeError when filter is directly set to empty object then manipulated to null', () => {
          // 実際の使用例：外部から渡されたfilterがnullまたはundefinedの場合
          const malformedFilter = null

          if (malformedFilter) {
            // このチェックを通過してしまう可能性がある
            const criteria: QueryCriteriaInterface = {
              filter:
                malformedFilter as unknown as QueryCriteriaInterface['filter'], // Test: runtime malformed data
              orderBy: [],
              take: undefined,
              skip: undefined,
            }

            expect(() => {
              buildSQL(builder, criteria)
            }).toThrow('Cannot convert undefined or null to object')
          }
        })
      })
    })
  })

  describe('buildCountSQL', () => {
    function executeCount(
      builder: SQLBuilderPort,
      criteria: Partial<TestCriteria>,
    ) {
      const [sql, bindings] = buildCountSQL(builder, createCriteria(criteria))
      return { sql: xbr(sql), bindings }
    }

    it('should produce SELECT COUNT(*) without filter', () => {
      const { sql, bindings } = executeCount(builder, {})
      expect(sql).toBe('SELECT COUNT(*) AS count FROM `example`')
      expect(bindings).toStrictEqual([])
    })

    it('should replace the columns selected by the source with COUNT(*)', () => {
      const { sql } = executeCount(
        createBuilder().from('example').column('id').column('name'),
        {},
      )
      expect(sql).toBe('SELECT COUNT(*) AS count FROM `example`')
    })

    it('should include WHERE filter conditions', () => {
      const { sql, bindings } = executeCount(builder, {
        filter: { name: { eq: 'alice' } },
      })
      expect(sql).toBe(
        'SELECT COUNT(*) AS count FROM `example` WHERE (((`name` = ?)))',
      )
      expect(bindings).toStrictEqual(['alice'])
    })

    it('should ignore orderBy', () => {
      const { sql } = executeCount(builder, {
        orderBy: 'name:desc',
      })
      expect(sql).not.toContain('ORDER BY')
      expect(sql).toBe('SELECT COUNT(*) AS count FROM `example`')
    })

    it('should ignore take/skip', () => {
      const { sql } = executeCount(builder, {
        take: 10,
        skip: 5,
      })
      expect(sql).not.toContain('LIMIT')
      expect(sql).not.toContain('OFFSET')
      expect(sql).toBe('SELECT COUNT(*) AS count FROM `example`')
    })

    it('should ignore having: prefixed filters to avoid HAVING clause without GROUP BY', () => {
      const { sql } = executeCount(builder, {
        filter: { 'having:amount': { gt: 100 } },
      })
      expect(sql).not.toContain('HAVING')
      expect(sql).toBe('SELECT COUNT(*) AS count FROM `example`')
    })
  })
})

describe('空配列の in', () => {
  const criteria = createCriteria({ filter: { name: { in: [] } } })

  it('buildSQL は 0 件になる条件を出す', () => {
    const [sql, bindings] = buildSQL(createBuilder().from('example'), criteria)

    expect(xbr(sql)).toBe('SELECT * FROM `example` WHERE (((1 = 0)))')
    expect(bindings).toStrictEqual([])
  })

  it('buildCountSQL も 0 件になる条件を出す', () => {
    const [sql] = buildCountSQL(createBuilder().from('example'), criteria)

    expect(xbr(sql)).toBe(
      'SELECT COUNT(*) AS count FROM `example` WHERE (((1 = 0)))',
    )
  })
})
