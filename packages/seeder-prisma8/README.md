# seeder-prisma8

Seeder for Prisma 8 (PostgreSQL)

## Installation

```
npm i @rym-lib/seeder-prisma8 pg
npm i -D @types/pg
```

## Usage

同じ `pg.Pool` を Prisma 8 と共有できます。

```ts
import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'
import { SeederPrisma8 } from '@rym-lib/seeder-prisma8'
import { Pool } from 'pg'

import type { Contract } from './prisma/contract.d'
import contractJson from './prisma/contract.json' with { type: 'json' }

export const pool = new Pool({ connectionString: process.env.DATABASE_URL })

export const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  pg: pool,
})

export const seeder = new SeederPrisma8(pool, { updated_at: true })

await seeder.load('items', 'id', ['id', 'name'], [[1, 'a']])
```

## 引数の変換

引数の `Date` は UTC の値として渡します。`toFixed` を持つオブジェクト（Decimal.js / BigNumber）は `toFixed()` の文字列にします。

## 外部入力の扱い

テーブル名・列名には、コードに書いた固定の名前だけを使ってください。

## 制約

- PostgreSQL のみ対応します。
- 接続の `DateStyle` は ISO（PostgreSQL の既定）にしてください。ISO 以外では、日時を読むときに例外を投げます。
- Prisma 8 の `db.transaction()` には参加しません（別の接続を使います）。
