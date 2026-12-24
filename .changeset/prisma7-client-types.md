---
'@rym-lib/rdb-command': patch
'@rym-lib/seeder': patch
---

Prisma 7 の利用側で `PrismaConnector` と `Seeder` の型が解決できなかった問題を修正しました。型定義が `@prisma/client` を参照しないようにしたので、Prisma 5〜7 の `PrismaClient` をそのまま渡せます。
