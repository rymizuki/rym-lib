# @rym-lib/query-module-sql-builder

## 2.5.1

### Patch Changes

- No functional changes. Version aligned with the other `@rym-lib/*` packages.

## 2.5.0

### Minor Changes

- No functional changes. Released to keep every `@rym-lib/*` package on the same version.

## 2.4.0

### Minor Changes

- eaf6b5d: **Behavior change:** `in` with an empty array now matches no rows (`1 = 0`). Previously the condition was omitted. `contains` and `not_contains` with `0` or `false` are no longer omitted either.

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

- 全パッケージのバージョンを 2.2.1 にそろえた。`@rym-lib/rdb-command` の識別子の検査の追加に合わせたもので、このパッケージ自体に機能の変更はない。

## 2.2.0

### Minor Changes

- 全パッケージのバージョンを 2.2.0 にそろえた。`@rym-lib/rdb-command` の `createMany` の追加に合わせたもので、このパッケージ自体に機能の変更はない。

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

- b2e3747: PostgreSQL で使うときの不具合を修正

  件数クエリ（`count()`）の別名がバッククォートで固定されていたため、PostgreSQL で構文エラーになっていた。別名を引用符なしの `count` にした

## 1.8.0

### Minor Changes

- 全公開パッケージのバージョンを 1.8.0 に揃える

  `@rym-lib/rdb-command` の 1.8.0 リリースに合わせ、他の公開パッケージも 1.7.1 → 1.8.0 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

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

## 0.0.1

### Patch Changes

- create package
