# @rym-lib/rdb-command

## 2.5.1

### Patch Changes

- No functional changes. Version aligned with the other `@rym-lib/*` packages.

## 2.5.0

### Minor Changes

- 7082498: Prisma 7 の利用側で `PrismaConnector` の型が解決できなかった問題を修正しました。型定義が `@prisma/client` を参照しないようにしたので、Prisma 5〜7 の `PrismaClient` をそのまま渡せます。

## 2.4.0

### Minor Changes

- eaf6b5d: **Behavior change:** SQL expressions are now recognized only when created with `raw()`, `now()`, `cast()` or `null_value()`. If you build `{ __raw: true, sql, bindings }` objects by hand, use `raw()` instead. `RawExpression` no longer has the `__raw` property.

## 2.3.1

### Patch Changes

- 全公開パッケージのバージョンを 2.3.1 にそろえた

  - `@rym-lib/query-module` 以外は機能の変更なし

## 2.3.0

### Minor Changes

- 全公開パッケージのバージョンを 2.3.0 にそろえた

  - `@rym-lib/nakadachi-adapter-react-router` 以外は機能の変更なし

## 2.2.1

### Patch Changes

- 3f1f3e1: 引用符なしや SQL の引用符でない `quote`（`null`・`''`・`"'"` など）では、表名・列名・where のキーを英数字と `_`（`.` 区切り可）に限り、それ以外は SQL を実行せずに例外にする。where のキーに式、表名に別名を書いていた場合も例外になる。引用符あり（`` ` `` / `"`）では `encodeURIComponent` をやめて引用符の二重化で引用し、`.` はスキーマ・表の区切りとして分ける（`find` と同じ書き方に揃う）。`.` を含む 1 つの名前として書いていた場合は出力が変わる。where の値が空配列なら例外にする。`sync` の pk 生成判定はレコード自身のプロパティだけを見る。 `placeholder: '?'` のときは、`?` を含む識別子を例外にする（`?` を文字列置換する接続で値の対応がずれるため）。

## 2.2.0

### Minor Changes

- 740f023: `DataBase` と `DataBasePort` に `createMany` を追加した。同じ表への複数行を 1 つの INSERT 文で書けるので、1 行ずつの `create` による往復で txn の制限時間を超える問題を避けられる。バインド値が 65535 個を超える分は、文を分けて順に実行する。

  ```ts
  await db.txn(async (tx) => {
    await tx.createMany('users', [
      { id: '1', name: 'a' },
      { id: '2', name: 'b' },
    ])
  })
  ```

  - すべての行が 1 行目と同じ列を持つ必要がある（違えば、または列が 0 なら `Error`）。空配列なら何もしない
  - 文が複数に分かれるときは、`sync` と同じく自分で txn を張る（txn の中で呼べば、その txn に乗る）。後の文が失敗すれば、先の文で書いた行も残らない
  - `DataBasePort` を自前で実装している場合は、`createMany` の追加が必要になる

## 2.1.0

### Minor Changes

- 1cf0adf: coral-sql を `^1.5.3` から `^1.8.0` に上げた。`@rym-lib/rdb-command` の peerDependencies も `*` から `^1.8.0` にした。

  1.6.0〜1.8.0 で入った SQL injection 対策を取り込むための更新で、生成される SQL と例外の条件が変わる。詳細は coral-sql の CHANGELOG を参照。

  - case_when の THEN / ELSE の文字列と json_object のキーが、SQL に直接埋め込まれずバインドされる（PostgreSQL では json_object のキーが `$N::text` になる）。同じ case_when / json_object を SELECT と GROUP BY の両方に置いている場合、PostgreSQL では両者のプレースホルダの番号が別になるため、同じ式とみなされず `must appear in the GROUP BY clause` になりうる
  - case_when / coalesce を WHERE で使うとバインド値が消えていた不具合が直った。case_when の when() に `in` / `not in` / `between` と配列を渡したときの SQL は `IN (?,?)` / `NOT IN (?,?)` / `BETWEEN ? AND ?` になる
  - 識別子に含まれるクォート文字を二重化する。`'name'` のように、設定と違うクォート文字で囲んだ識別子は素通しせずクォートし直す。二重化済みのクォート文字を含む識別子（`` `a``b` `` / `"a""b"`）ももう一度二重化するので、エスケープ済みの値を渡していた場合はエスケープ前の値（`` a`b ``/`a"b`）を渡す
  - limit() / offset() に 0 以上の安全な整数以外を渡すと例外を投げる。criteria の `take` / `skip`、`@rym-lib/query-module-pagination` の `page` / `rows` に数値文字列（クエリパラメータの `'10'` など）を渡している場合は、`Number()` で変換してから渡す
  - 未対応の演算子を where() に渡すと例外を投げる
  - `SQLBuilderConditionExpressionPort` を自前で実装している場合は、値を `options.bindings.create()` で共有の bindings に積む必要がある
  - 文字列の select() と join の ON 条件は非推奨になった（文字列を渡したときの動作は変わらない）。ON 条件に exists() / column_ref() / Field や空の条件を渡すと例外を投げる
  - `SQLBuilderPort` を自前で実装している場合は、select と ON 条件に RawSQLPort / Conditions を受け取る overload が必要
  - unescape() の戻り値の型が RawSQLPort になった。その戻り値を受けた変数に column_ref() や Field を再代入している場合は、型注釈を FieldPort に広げる

## 1.9.0

### Minor Changes

- 全公開パッケージのバージョンを 1.9.0 に揃える（モノレポ全体のバージョン横並び運用のため。seeder 以外は機能変更なし）

## 1.8.1

### Patch Changes

- 全公開パッケージのバージョンを 1.8.1 に揃える

  `@rym-lib/seeder` と `@rym-lib/query-module-sql-builder` の 1.8.1 リリースに合わせ、他の公開パッケージも 1.8.0 → 1.8.1 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

## 1.8.0

### Minor Changes

- 579a991: 原子的な `upsert`（`INSERT ... ON CONFLICT`）API を追加

  直 SQL を書かずに ON CONFLICT を表現できるよう、`DataBase.upsert(table, data, conflict, options?)` を追加した。既存の `updateOrCreate` は SELECT → create/update の非原子的 2 ステップで競合に無防備だったが、`upsert` は単一クエリで原子的に実行する。

  - `raw(sql, ...bindings)` sentinel により、SQL 式とバインド値の混在（`?::uuid` / `?::jsonb` / `now()` / `ST_SetSRID(ST_MakePoint(?, ?), 4326)` 等）を表現できる。
  - ショートハンド `now()` / `null_value()` / `cast(value, type)` を追加。命名は coral-sql（`coalesce` / `json_object` 等）のトップレベル snake_case に揃えた。
  - `DO NOTHING` / `DO UPDATE SET`（excluded 列リスト・明示値の両対応）/ 部分 unique index（`ON CONFLICT (...) WHERE ...`）/ `RETURNING` に対応。
  - PostgreSQL 専用（MySQL の `?` placeholder では例外を throw）。複数行バルク VALUES は将来対応。
  - 既存 `create` / `update` / `delete` / `sync` / `updateOrCreate` の SQL 生成は変更していない（後方互換）。

## 1.7.1

### Patch Changes

- fix(seeder): bigint型の主キー・カラムに対応

## 1.7.0

### Minor Changes

- feat(query-module): add count method

## 1.6.0

### Minor Changes

- update seeder

## 1.5.0

### Minor Changes

- update inversify to v7

## 1.4.7

### Patch Changes

- fix rdb-command

## 1.4.6

### Patch Changes

- fix bugs for seeder

## 1.4.5

### Patch Changes

- fix rdb-command interface

## 1.4.4

### Patch Changes

- fix bugs

## 1.4.3

### Patch Changes

- fix install

## 1.4.2

### Patch Changes

- fixes for ci

## 1.4.1

### Patch Changes

- minimum changes

## 1.4.0

### Minor Changes

- add sync method with rdb-command

## 1.3.3

### Patch Changes

- fix dependencies version

## 1.3.1

### Patch Changes

- update dependencies and fix type problemns

## 1.3.0

### Minor Changes

- update query-module implementaions and breaking changes

## 1.2.10

### Patch Changes

- fix: remove isRawSqlExpression to prevent incorrect field name handling #55

## 1.2.9

### Patch Changes

- feat(query-module): add comprehensive test coverage and fix function-based rules implementation #54

## 1.2.8

### Patch Changes

- fix: correct customFilter test expectations #52

## 1.2.7

### Patch Changes

- feat(query-module): support SQL expression objects in function-based rules #51

## 1.2.6

### Patch Changes

- feat(query-module): add function-based rules support #50

## 1.2.5

### Patch Changes

- fix query-module bugs

## 1.2.4

### Patch Changes

- fix query-module filter type missmatch

## 1.2.3

### Patch Changes

- update query-module

## 1.2.2

### Patch Changes

- update nakadachi, query-module

## 1.2.1

### Patch Changes

- Patch release for all packages

## 1.2.0

### Minor Changes

- nakadachi: add feature for middleware hook

## 1.1.4

### Patch Changes

- fix seeder bugs

## 1.1.3

### Patch Changes

- fix sesder bug

## 1.1.2

### Patch Changes

- rdb-command fix bugs

## 1.1.1

### Patch Changes

- fix rdb-command

## 1.1.0

### Minor Changes

- support postgresql for db modules

## 1.0.4

### Patch Changes

- fix support postgresql

## 1.0.3

### Patch Changes

- fix quote setting for rdb-command

## 1.0.2

### Patch Changes

- remove backquote for sqls

## 1.0.1

### Patch Changes

- afdcf5d: update query-module-driver-\*
- c34a966: update query-module-sql-builder

## 1.0.1-alpha.1

### Patch Changes

- update query-module-sql-builder

## 1.0.1-alpha.0

### Patch Changes

- update query-module-driver-\*

## 1.0.0

### Major Changes

- 51023ab: initial release 1.0.0

### Patch Changes

- e8d2223: fix bugs
- 6013328: add tests
- 3332bf4: fix bugs
- 66c9cd9: add features for query-modules
- 96e3994: missing include index.d.mts
- 7ce0a23: update uri package
- fc3b944: add features and fixes
- c86d92c: fix exports settings
- ddf8d6a: update ui
- 331df3c: bump up
- 8f64765: update features
- 5881810: fix bugs
- 3e1a0c5: update packages
- 90fc17b: fix bug
- f9fc090: support minimum feature for nakadachi-adapter-remix
- 7c609ea: add fixes

## 1.0.0-alpha.16

### Patch Changes

- update packages

## 1.0.0-alpha.15

### Patch Changes

- add tests

## 1.0.0-alpha.14

### Patch Changes

- update uri package

## 1.0.0-alpha.13

### Patch Changes

- support minimum feature for nakadachi-adapter-remix

## 1.0.0-alpha.12

### Patch Changes

- missing include index.d.mts

## 1.0.0-alpha.11

### Patch Changes

- fix exports settings

## 1.0.0-alpha.10

### Patch Changes

- update ui

## 1.0.0-alpha.9

### Patch Changes

- fix bug

## 1.0.0-alpha.8

### Patch Changes

- fix bugs

## 1.0.0-alpha.7

### Patch Changes

- add features for query-modules

## 1.0.0-alpha.6

### Patch Changes

- fix bugs

## 1.0.0-alpha.5

### Patch Changes

- update features

## 1.0.0-alpha.4

### Patch Changes

- fix bugs

## 1.0.0-alpha.3

### Patch Changes

- add fixes

## 1.0.0-alpha.2

### Patch Changes

- add features and fixes

## 1.0.0-alpha.1

### Patch Changes

- bump up

## 1.0.0-alpha.0

### Major Changes

- initial release 1.0.0

## 0.0.17

### Patch Changes

- bump up

## 0.0.16

### Patch Changes

- bump

## 0.0.15

### Patch Changes

- bump up
