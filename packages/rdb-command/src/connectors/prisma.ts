import { DataBaseConnectorPort, TransactionCallback } from '../interfaces'

export interface PrismaRawClient {
  $executeRawUnsafe(query: string, ...values: unknown[]): Promise<unknown>
  $queryRawUnsafe(query: string, ...values: unknown[]): Promise<unknown>
}

export interface PrismaRootClient extends PrismaRawClient {
  $transaction(fn: (tx: PrismaRawClient) => Promise<void>): Promise<void>
}

export class PrismaConnector implements DataBaseConnectorPort {
  constructor(private prisma: PrismaRootClient | PrismaRawClient) {}

  async execute(sql: string, replacements: unknown[]): Promise<void> {
    await this.prisma.$executeRawUnsafe(sql, ...replacements)
  }

  async query<T>(sql: string, replacements: unknown[]): Promise<T> {
    return (await this.prisma.$queryRawUnsafe(sql, ...replacements)) as T
  }

  async transaction(exec: TransactionCallback): Promise<void> {
    if ('$transaction' in this.prisma) {
      // ルートトランザクション：新しいPrismaトランザクションを開始
      await this.prisma.$transaction(async (prisma) => {
        await exec(new PrismaConnector(prisma))
      })
    } else {
      // すでにトランザクション内：既存のコンテキストを使用
      return await exec(this)
    }
  }
}
