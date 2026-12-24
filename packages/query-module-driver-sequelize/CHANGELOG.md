# @rym-lib/query-module-driver-sequelize

## 2.5.1

### Patch Changes

- No functional changes. Version aligned with the other `@rym-lib/*` packages.
- Updated dependencies
  - @rym-lib/query-module-sql-builder@2.5.1

## 2.5.0

### Minor Changes

- No functional changes. Released to keep every `@rym-lib/*` package on the same version.

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@2.5.0

## 2.4.0

### Minor Changes

- No functional changes. Released to keep every `@rym-lib/*` package on the same version.

### Patch Changes

- Updated dependencies [eaf6b5d]
  - @rym-lib/query-module-sql-builder@2.4.0

## 2.3.1

### Patch Changes

- 全公開パッケージのバージョンを 2.3.1 にそろえた

  - `@rym-lib/query-module` 以外は機能の変更なし

- Updated dependencies
  - @rym-lib/query-module-sql-builder@2.3.1

## 2.3.0

### Minor Changes

- 全公開パッケージのバージョンを 2.3.0 にそろえた

  - `@rym-lib/nakadachi-adapter-react-router` 以外は機能の変更なし

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@2.3.0

## 2.2.1

### Patch Changes

- 全パッケージのバージョンを 2.2.1 にそろえた。`@rym-lib/rdb-command` の識別子の検査の追加に合わせたもので、このパッケージ自体に機能の変更はない。
- Updated dependencies
  - @rym-lib/query-module-sql-builder@2.2.1

## 2.2.0

### Minor Changes

- 全パッケージのバージョンを 2.2.0 にそろえた。`@rym-lib/rdb-command` の `createMany` の追加に合わせたもので、このパッケージ自体に機能の変更はない。

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@2.2.0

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

### Patch Changes

- Updated dependencies [1cf0adf]
  - @rym-lib/query-module-sql-builder@2.1.0

## 1.9.0

### Minor Changes

- 全公開パッケージのバージョンを 1.9.0 に揃える（モノレポ全体のバージョン横並び運用のため。seeder 以外は機能変更なし）

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.9.0

## 1.8.1

### Patch Changes

- Updated dependencies [b2e3747]
  - @rym-lib/query-module-sql-builder@1.8.1

## 1.8.0

### Minor Changes

- 全公開パッケージのバージョンを 1.8.0 に揃える

  `@rym-lib/rdb-command` の 1.8.0 リリースに合わせ、他の公開パッケージも 1.7.1 → 1.8.0 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.8.0

## 1.7.1

### Patch Changes

- fix(seeder): bigint型の主キー・カラムに対応
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.7.1

## 1.7.0

### Minor Changes

- feat(query-module): add count method

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.7.0

## 1.6.0

### Minor Changes

- update seeder

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.6.0

## 1.5.0

### Minor Changes

- update inversify to v7

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.5.0

## 1.4.7

### Patch Changes

- fix rdb-command
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.7

## 1.4.6

### Patch Changes

- fix bugs for seeder
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.6

## 1.4.5

### Patch Changes

- fix rdb-command interface
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.5

## 1.4.4

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.4

## 1.4.3

### Patch Changes

- fix install
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.3

## 1.4.2

### Patch Changes

- fixes for ci
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.2

## 1.4.1

### Patch Changes

- minimum changes
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.1

## 1.4.0

### Minor Changes

- add sync method with rdb-command

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.4.0

## 1.3.3

### Patch Changes

- fix dependencies version
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.3.3

## 1.3.1

### Patch Changes

- update dependencies and fix type problemns
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.3.1

## 1.3.0

### Minor Changes

- update query-module implementaions and breaking changes

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.3.0

## 1.2.10

### Patch Changes

- fix: remove isRawSqlExpression to prevent incorrect field name handling #55
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.10

## 1.2.9

### Patch Changes

- feat(query-module): add comprehensive test coverage and fix function-based rules implementation #54
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.9

## 1.2.8

### Patch Changes

- fix: correct customFilter test expectations #52
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.8

## 1.2.7

### Patch Changes

- feat(query-module): support SQL expression objects in function-based rules #51
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.7

## 1.2.6

### Patch Changes

- feat(query-module): add function-based rules support #50
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.6

## 1.2.5

### Patch Changes

- fix query-module bugs
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.5

## 1.2.4

### Patch Changes

- fix query-module filter type missmatch
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.4

## 1.2.3

### Patch Changes

- update query-module
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.3

## 1.2.2

### Patch Changes

- update nakadachi, query-module
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.2

## 1.2.1

### Patch Changes

- Patch release for all packages
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.1

## 1.2.0

### Minor Changes

- nakadachi: add feature for middleware hook

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.2.0

## 1.1.4

### Patch Changes

- fix seeder bugs
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.1.4

## 1.1.3

### Patch Changes

- fix sesder bug
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.1.3

## 1.1.2

### Patch Changes

- rdb-command fix bugs
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.1.2

## 1.1.1

### Patch Changes

- fix rdb-command
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.1.1

## 1.1.0

### Minor Changes

- support postgresql for db modules

### Patch Changes

- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.1.0

## 1.0.4

### Patch Changes

- fix support postgresql
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.0.4

## 1.0.3

### Patch Changes

- fix quote setting for rdb-command
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.0.3

## 1.0.2

### Patch Changes

- remove backquote for sqls
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.0.2

## 1.0.1

### Patch Changes

- afdcf5d: update query-module-driver-\*
- c34a966: update query-module-sql-builder
- Updated dependencies [afdcf5d]
- Updated dependencies [c34a966]
  - @rym-lib/query-module-sql-builder@1.0.1

## 1.0.1-alpha.1

### Patch Changes

- update query-module-sql-builder
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.0.1-alpha.1

## 1.0.1-alpha.0

### Patch Changes

- update query-module-driver-\*
- Updated dependencies
  - @rym-lib/query-module-sql-builder@1.0.1-alpha.0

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

## 0.0.14

### Patch Changes

- bump up

## 0.0.13

### Patch Changes

- bump up

## 0.0.12

### Patch Changes

- bump up

## 0.0.11

### Patch Changes

- bump up

## 0.0.10

### Patch Changes

- bump up

## 0.0.9

### Patch Changes

- bump up

## 0.0.8

### Patch Changes

- fix bungs

## 0.0.7

### Patch Changes

- bump up v0.0.7

## 0.0.6

### Patch Changes

- update minimum fix

## 0.0.5

### Patch Changes

- fix(query-module): minimum fixes

## 0.0.4

### Patch Changes

- update query-module

## 0.0.3

### Patch Changes

- fix some features.

## 0.0.2

### Patch Changes

- bump up 0.0.2

## 0.0.1

### Patch Changes

- the first release
