import type { Pool, PoolClient } from 'pg'
import { describe, expect, it, vi } from 'vitest'
import { mock } from 'vitest-mock-extended'

import { Prisma8RawClient } from './raw-client'
import type { Prisma8TransactionClient } from './transaction-client'

type Responses = Partial<Record<string, Error | { command: string }>>

const setup = (responses: Responses = {}) => {
  const issued: string[] = []
  const client = mock<PoolClient>()
  const query = vi.fn(async (input: string | { text: string }) => {
    const sql = typeof input === 'string' ? input : input.text
    issued.push(sql)
    const response = responses[sql]
    if (response instanceof Error) throw response
    return { command: sql, rows: [], rowCount: 0, ...response }
  })
  Object.assign(client, { query })
  const pool = mock<Pool>()
  Object.assign(pool, { connect: vi.fn(async () => client) })
  return { issued, client, prisma: new Prisma8RawClient(pool) }
}

describe('Prisma8RawClient.$transaction', () => {
  const work = async (tx: {
    $executeRawUnsafe: (sql: string) => Promise<number>
  }) => {
    await tx.$executeRawUnsafe('WORK')
    return 'done'
  }

  it('成功すると BEGIN、処理、COMMIT の順に発行し、接続を 1 回返却する', async () => {
    const { prisma, issued, client } = setup()

    await expect(prisma.$transaction(work)).resolves.toBe('done')

    expect(issued).toEqual(['BEGIN', 'WORK', 'COMMIT'])
    expect(client.release.mock.calls).toEqual([[undefined]])
  })

  it('接続の error リスナーを付けて、返却時に同じものを外す', async () => {
    const { prisma, client } = setup()

    await prisma.$transaction(work)

    const [event, listener] = client.on.mock.calls[0] ?? []
    expect(event).toBe('error')
    expect(client.off.mock.calls).toEqual([['error', listener]])
  })

  it('処理が投げたら ROLLBACK して返却し、元の例外を投げる', async () => {
    const { prisma, issued, client } = setup()
    const failure = new Error('failure')

    await expect(
      prisma.$transaction(async () => {
        throw failure
      }),
    ).rejects.toBe(failure)

    expect(issued).toEqual(['BEGIN', 'ROLLBACK'])
    expect(client.release.mock.calls).toEqual([[undefined]])
  })

  it('ROLLBACK も失敗したら接続を捨てて、元の例外を投げる', async () => {
    const { prisma, issued, client } = setup({
      ROLLBACK: new Error('rollback failure'),
    })
    const failure = new Error('failure')

    await expect(
      prisma.$transaction(async () => {
        throw failure
      }),
    ).rejects.toBe(failure)

    expect(issued).toEqual(['BEGIN', 'ROLLBACK'])
    expect(client.release.mock.calls).toEqual([[true]])
  })

  it('BEGIN が失敗したら処理を呼ばず、接続を捨ててその例外を投げる', async () => {
    const failure = new Error('begin failure')
    const { prisma, issued, client } = setup({ BEGIN: failure })

    await expect(prisma.$transaction(work)).rejects.toBe(failure)

    expect(issued).toEqual(['BEGIN'])
    expect(client.release.mock.calls).toEqual([[true]])
  })

  it('COMMIT が失敗したら接続を捨てて、その例外を投げる', async () => {
    const failure = new Error('commit failure')
    const { prisma, issued, client } = setup({ COMMIT: failure })

    await expect(prisma.$transaction(work)).rejects.toBe(failure)

    expect(issued).toEqual(['BEGIN', 'WORK', 'COMMIT'])
    expect(client.release.mock.calls).toEqual([[true]])
  })

  it('COMMIT の応答が ROLLBACK なら、確定していない旨の例外を投げて接続を返却する', async () => {
    const { prisma, issued, client } = setup({
      COMMIT: { command: 'ROLLBACK' },
    })

    await expect(prisma.$transaction(work)).rejects.toThrow('not committed')

    expect(issued).toEqual(['BEGIN', 'WORK', 'COMMIT'])
    expect(client.release.mock.calls).toEqual([[undefined]])
  })

  it.each([
    ['成功した', async () => undefined],
    [
      '失敗した',
      async () => {
        throw new Error('failure')
      },
    ],
  ])('%s後のトランザクションのクライアントは使えない', async (_, finish) => {
    const { prisma, issued } = setup()
    const held: Prisma8TransactionClient[] = []
    await prisma
      .$transaction(async (tx) => {
        held.push(tx)
        await finish()
      })
      .catch(() => undefined)
    const before = [...issued]

    await expect(held[0]?.$executeRawUnsafe('LATE')).rejects.toThrow(
      'already closed',
    )
    await expect(held[0]?.$queryRawUnsafe('LATE')).rejects.toThrow(
      'already closed',
    )
    expect(issued).toEqual(before)
  })

  it('処理が同期で投げた後のトランザクションのクライアントは使えない', async () => {
    const { prisma, issued } = setup()
    const held: Prisma8TransactionClient[] = []
    await expect(
      prisma.$transaction((tx) => {
        held.push(tx)
        throw new Error('failure')
      }),
    ).rejects.toThrow('failure')

    await expect(held[0]?.$executeRawUnsafe('LATE')).rejects.toThrow(
      'already closed',
    )
    expect(issued).toEqual(['BEGIN', 'ROLLBACK'])
  })

  it('トランザクション内のクライアントは $transaction を持たない', async () => {
    const { prisma } = setup()

    await prisma.$transaction(async (tx) => {
      expect('$transaction' in tx).toBe(false)
    })
  })
})
