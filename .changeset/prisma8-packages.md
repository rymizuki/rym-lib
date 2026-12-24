---
'@rym-lib/prisma8-raw-client': minor
'@rym-lib/query-module-driver-prisma8': minor
'@rym-lib/rdb-command-connector-prisma8': minor
'@rym-lib/seeder-prisma8': minor
'@rym-lib/query-module-driver-prisma': patch
'@rym-lib/seeder': patch
---

Prisma 8 向けのパッケージを追加しました（PostgreSQL のみ）。`pg` の `Pool` を渡して、query-module のドライバー、rdb-command のコネクター、seeder を使えます。

`@rym-lib/query-module-driver-prisma` と `@rym-lib/seeder` の `@prisma/client` を任意の peer 依存にしました。
