import { PrismaConnector } from '@rym-lib/rdb-command/connector/prisma'
import { Seeder } from '@rym-lib/seeder'

import type { PrismaClient } from '../generated/prisma/client.js'

export const acceptsClient = (prisma: PrismaClient) => [
  new PrismaConnector(prisma),
  new Seeder(prisma, {}),
]

export const acceptsTransactionClient = (prisma: PrismaClient) =>
  prisma.$transaction(async (tx) => {
    new PrismaConnector(tx)
    new Seeder(tx, {})
  })

export const acceptsExtendedClient = (prisma: PrismaClient) => {
  const extended = prisma.$extends({})
  return [
    new PrismaConnector(extended),
    new Seeder(extended, {}),
    extended.$transaction(async (tx) => {
      new PrismaConnector(tx)
      new Seeder(tx, {})
    }),
  ]
}

export const rejectsUnrelatedValue = () => [
  // @ts-expect-error
  new PrismaConnector({}),
  // @ts-expect-error
  new Seeder({}, {}),
]
