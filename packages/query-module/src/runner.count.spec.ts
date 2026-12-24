import { beforeEach, describe, expect, it, vi } from 'vitest'

import { QueryRunnerInvalidCriteriaException } from './exceptions'
import { defineQuery, defineQueryWithCount } from './functions/define-query'
import { QueryRunnerMiddleware, QueryRunnerWithCount } from './interfaces'
import { createDriver, TestDriver } from './test-utils/test-driver'

type TestData = {
  id: number
  name: string
  status: 'active' | 'inactive'
}

const testData: TestData[] = [
  { id: 1, name: 'Alice', status: 'active' },
  { id: 2, name: 'Bob', status: 'inactive' },
  { id: 3, name: 'Charlie', status: 'active' },
]

describe('QueryRunner - Method: count(params?)', () => {
  let driver: TestDriver

  beforeEach(() => {
    driver = createDriver()
  })

  describe('defineQueryWithCount exposes count()', () => {
    let runner: QueryRunnerWithCount<TestData>

    beforeEach(() => {
      runner = defineQueryWithCount<TestData>(driver, {
        name: 'test-count',
        source: () => testData,
        rules: { status: 'status' },
      })
    })

    it('should call driver.executeCount with criteria', async () => {
      await runner.count()

      expect(driver.called).toHaveLength(1)
      expect(driver.called[0]!.method).toBe('executeCount')
    })

    it('should return total count without filter', async () => {
      const count = await runner.count()

      expect(count).toBe(3)
    })

    it('should pass filter criteria to driver.executeCount', async () => {
      await runner.count({
        filter: { status: { eq: 'active' } },
      })

      expect(driver.called[0]!.method).toBe('executeCount')
      const criteria = driver.called[0]!.args[0]
      expect(criteria.filter).toMatchObject({
        status: { value: { eq: 'active' } },
      })
    })

    it('should return number reflecting driver result', async () => {
      driver.returns([
        { id: 1, name: 'Alice', status: 'active' },
        { id: 2, name: 'Bob', status: 'inactive' },
      ])
      const count = await runner.count()

      expect(count).toBe(2)
    })

    it('should not mutate caller params', async () => {
      const params = { filter: { status: { eq: 'active' } } }
      const snapshot = JSON.parse(JSON.stringify(params))

      await runner.count(params)

      expect(params).toEqual(snapshot)
    })

    it('should run preprocess middleware', async () => {
      const preprocess = vi.fn()
      const middleware: QueryRunnerMiddleware<TestData> = { preprocess }
      const r = defineQueryWithCount<TestData>(driver, {
        name: 'mw-count',
        source: () => testData,
        rules: {},
        middlewares: [middleware],
      })

      await r.count()

      expect(preprocess).toHaveBeenCalledTimes(1)
    })

    it('should not run postprocess middleware', async () => {
      const postprocess = vi.fn()
      const middleware: QueryRunnerMiddleware<TestData> = { postprocess }
      const r = defineQueryWithCount<TestData>(driver, {
        name: 'mw-count',
        source: () => testData,
        rules: {},
        middlewares: [middleware],
      })

      await r.count()

      expect(postprocess).not.toHaveBeenCalled()
    })

    it('should run multiple preprocess middlewares in registration order', async () => {
      const order: string[] = []
      const r = defineQueryWithCount<TestData>(driver, {
        name: 'mw-order',
        source: () => testData,
        rules: {},
        middlewares: [
          { preprocess: () => void order.push('first') },
          { preprocess: () => void order.push('second') },
        ],
      })

      await r.count()

      expect(order).toEqual(['first', 'second'])
    })

    it('should pass spec.criteria-transformed params to driver.executeCount', async () => {
      const r = defineQueryWithCount<TestData>(driver, {
        name: 'criteria-count',
        source: () => testData,
        rules: { status: 'status' },
        criteria: () => ({ filter: { status: { eq: 'active' } } }),
      })

      await r.count()

      const passedCriteria = driver.called[0]!.args[0]
      expect(passedCriteria.filter).toBeDefined()
    })

    it('should return 0 when driver reports no rows', async () => {
      driver.returns([])
      const count = await runner.count()

      expect(count).toBe(0)
    })
  })

  describe('defineQuery does not expose count()', () => {
    it('should not expose count() in the returned type', () => {
      const runner = defineQuery<TestData>(driver, {
        name: 'no-count',
        source: () => testData,
        rules: {},
      })

      // @ts-expect-error - count is not available on runners from defineQuery
      const _count = runner.count
    })
  })

  describe('Type-level driver requirement', () => {
    it('should reject drivers without executeCount in defineQueryWithCount', () => {
      const driverWithoutCount: import('./interfaces').QueryDriverInterface = {
        source() {
          return this
        },
        async execute() {
          return []
        },
      }

      // Type-only check: defineQueryWithCount constrains the driver to
      // QueryDriverWithCountInterface, so a driver missing executeCount is
      // a compile-time error. We don't execute the call.
      const _typeCheck = () =>
        defineQueryWithCount<TestData>(
          // @ts-expect-error - driver missing executeCount cannot be used with defineQueryWithCount
          driverWithoutCount,
          {
            name: 'no-execute-count-driver',
            source: () => testData,
            rules: {},
          },
        )
      expect(typeof _typeCheck).toBe('function')
    })
  })
})

describe('QueryRunner の allowUnmappedKeys', () => {
  const runnerOf = (allowUnmappedKeys?: boolean) => {
    const driver = createDriver()
    const runner = defineQueryWithCount<{ secret: number }>(driver, {
      source: () => [],
      rules: {},
      ...(allowUnmappedKeys ? { allowUnmappedKeys } : {}),
    })
    return { driver, runner }
  }

  describe('指定しない場合', () => {
    it.each(['many', 'one', 'find', 'count'] as const)(
      '%s は rules に無い filter のキーを拒否する',
      async (method) => {
        const { driver, runner } = runnerOf()

        await expect(
          runner[method]({ filter: { secret: { eq: 1 } } }),
        ).rejects.toThrow(QueryRunnerInvalidCriteriaException)
        expect(driver.called).toEqual([])
      },
    )

    it.each(['many', 'count'] as const)(
      '%s は rules に無い orderBy のキーを拒否する',
      async (method) => {
        const { runner } = runnerOf()

        await expect(runner[method]({ orderBy: 'secret:asc' })).rejects.toThrow(
          QueryRunnerInvalidCriteriaException,
        )
      },
    )
  })

  describe('true の場合', () => {
    it.each(['many', 'count'] as const)(
      '%s は rules に無いキーを受け付ける',
      async (method) => {
        const { driver, runner } = runnerOf(true)

        await runner[method]({ filter: { secret: { eq: 1 } } })

        expect(driver.called).toHaveLength(1)
      },
    )
  })
})
