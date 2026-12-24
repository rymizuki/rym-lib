import { QueryDriverPrisma } from './'

import { beforeEach, describe, expect, it } from 'vitest'

import { QueryCriteria } from '@rym-lib/query-module'
import { createLogger } from '@rym-lib/query-module/test-utils'

import { expectQuery } from './test-utils/assertions'
import prisma from './test-utils/prisma'
import { prismaMock } from './test-utils/prisma-mock'

describe('QueryDriverPrisma - SQL generation', () => {
  let driver: any
  beforeEach(() => {
    driver = new QueryDriverPrisma(prisma, { logger: createLogger() })
    driver.source((b: any) => b.from('example'))
    prismaMock.$queryRawUnsafe.mockClear()
  })

  it('no criteria -> select *', async () => {
    await expectQuery(driver, {}, ['SELECT\n  *\nFROM\n  `example`'])
  })

  it('filter eq -> where equals', async () => {
    await driver.execute(
      new QueryCriteria(
        {},
        { filter: { value: { eq: 'example' } } },
        { allowUnmappedKeys: true },
      ),
    )
    expect(prismaMock.$queryRawUnsafe.mock.lastCall).toStrictEqual([
      'SELECT\n  *\nFROM\n  `example`\nWHERE\n  (((`value` = ?)))',
      'example',
    ])
  })

  it('orderBy -> order clause', async () => {
    await driver.execute(
      new QueryCriteria<Record<string, unknown>>(
        {},
        { orderBy: 'index:desc' },
        { allowUnmappedKeys: true },
      ),
    )
    expect(prismaMock.$queryRawUnsafe.mock.lastCall).toStrictEqual([
      'SELECT\n  *\nFROM\n  `example`\nORDER BY\n  `index` DESC',
    ])
  })
})
