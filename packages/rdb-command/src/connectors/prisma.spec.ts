import { describe, expect, it, vi } from 'vitest'

import { PrismaConnector } from './prisma'
import type { PrismaRawClient, PrismaRootClient } from './prisma'

const createRawClient = () => ({
  $executeRawUnsafe: vi.fn<PrismaRawClient['$executeRawUnsafe']>(),
  $queryRawUnsafe: vi.fn<PrismaRawClient['$queryRawUnsafe']>(),
})

describe('PrismaConnector', () => {
  describe('execute', () => {
    it('SQL と値を展開して $executeRawUnsafe に渡す', async () => {
      const client = createRawClient()

      await new PrismaConnector(client).execute(
        'DELETE FROM t WHERE id = $1',
        [1],
      )

      expect(client.$executeRawUnsafe).toHaveBeenCalledWith(
        'DELETE FROM t WHERE id = $1',
        1,
      )
    })
  })

  describe('query', () => {
    it('SQL と値を展開して $queryRawUnsafe に渡し、結果を返す', async () => {
      const client = createRawClient()
      client.$queryRawUnsafe.mockResolvedValue([{ id: 1 }])

      const rows = await new PrismaConnector(client).query(
        'SELECT * FROM t WHERE id = $1 AND name = $2',
        [1, 'a'],
      )

      expect(client.$queryRawUnsafe).toHaveBeenCalledWith(
        'SELECT * FROM t WHERE id = $1 AND name = $2',
        1,
        'a',
      )
      expect(rows).toEqual([{ id: 1 }])
    })
  })

  describe('transaction', () => {
    describe('ルートのクライアントの場合', () => {
      it('$transaction を使い、tx の connector を渡す', async () => {
        const tx = createRawClient()
        const client = {
          ...createRawClient(),
          $transaction: vi.fn<PrismaRootClient['$transaction']>((fn) => fn(tx)),
        }

        await new PrismaConnector(client).transaction(async (connector) => {
          await connector.execute('DELETE FROM t', [])
        })

        expect(client.$transaction).toHaveBeenCalledTimes(1)
        expect(tx.$executeRawUnsafe).toHaveBeenCalledWith('DELETE FROM t')
        expect(client.$executeRawUnsafe).not.toHaveBeenCalled()
      })
    })

    describe('$transaction の無いクライアントの場合', () => {
      it('自身の connector を渡す', async () => {
        const connector = new PrismaConnector(createRawClient())
        const exec = vi.fn(async () => {})

        await connector.transaction(exec)

        expect(exec).toHaveBeenCalledWith(connector)
      })
    })
  })
})
