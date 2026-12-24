# rdb-command-connector-prisma8

rdb-command connector for Prisma 8 (PostgreSQL)

## Installation

```
npm i @rym-lib/rdb-command @rym-lib/rdb-command-connector-prisma8 coral-sql pg
npm i -D @types/pg
```

## Usage

同じ `pg.Pool` を Prisma 8 と共有できます。

```ts
import postgres from '@prisma/orm-postgres/runtime'
import { contractFromJson } from '@prisma/orm-postgres/static'
import { DataBase } from '@rym-lib/rdb-command'
import { Prisma8Connector } from '@rym-lib/rdb-command-connector-prisma8'
import { Pool } from 'pg'

import type { Contract } from './prisma/contract.d'
import contractJson from './prisma/contract.json' with { type: 'json' }

export const pool = new Pool({ connectionString: process.env.DATABASE_URL })

export const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  pg: pool,
})

export const database = new DataBase(new Prisma8Connector(pool), logger, {
  quote: '"',
})
```

## 戻り値の型

Prisma 7 の生クエリに揃えています。

| PostgreSQL の型 | 戻り値 |
|------|------|
| `int8` / `oid` | `bigint` |
| `timestamptz` | `Date`（接続の `TimeZone` によらず正しい時刻） |
| `timestamp` / `date` | `Date`（UTC として読む） |
| `time` / `timetz` | `Date`（1970-01-01 の UTC。`timetz` のオフセットは捨てる） |
| `numeric` / `money` | `string` |
| 上記の配列型 | 要素を同じ規則で変換した配列 |
| `bit[]` / `varbit[]` / `xml[]` | 文字列の配列 |
| その他 | `pg` の既定 |

次の値は Prisma 7 と異なります。

- `numeric` / `money` は `Decimal` ではなく文字列です（`money` は通貨記号を含みます）。
- 接続の `TimeZone` が UTC 以外でも、`timestamptz` の時刻はずれません（Prisma 7 はオフセットを読み捨てるため、差の分だけずれます）。
- 日時の `infinity` / `-infinity` は、数値の `Infinity` / `-Infinity` です。
- Prisma 7 が対応しない `interval` や `point` などは、エラーにならず `pg` の既定の値を返します。

## 引数の変換

引数の `Date` は UTC の値として渡します。`toFixed` を持つオブジェクト（Decimal.js / BigNumber）は `toFixed()` の文字列にします。

## 外部入力の扱い

- 値は、項目と型を検証してから渡してください。テーブル名・列名には外部入力を使わないでください。
- `raw()` の第 1 引数に外部入力を渡さないでください。渡した文字列は、そのまま SQL として実行されます。
- トランザクションの中で設定を変えるときは、`SET` ではなく `SET LOCAL` を使ってください。`SET` の設定は接続に残り、同じ `pg.Pool` を使う Prisma 8 や別のリクエストにも影響します。

## 制約

- PostgreSQL のみ対応します。
- 接続の `DateStyle` は ISO（PostgreSQL の既定）にしてください。ISO 以外では、日時を読むときに例外を投げます。
- Prisma 8 の `db.transaction()` と rym-lib の `txn()` は別の接続を使うため、1 つのトランザクションにまとめられません。
- `txn()` のコールバックが終わった後に、引数で受け取った `tx` を使うと例外を投げます。
