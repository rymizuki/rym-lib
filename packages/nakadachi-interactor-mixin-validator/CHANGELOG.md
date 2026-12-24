# @rym-lib/nakadachi-interactor-mixin-validator

## 2.5.1

### Patch Changes

- No functional changes. Version aligned with the other `@rym-lib/*` packages.

## 2.5.0

### Minor Changes

- No functional changes. Released to keep every `@rym-lib/*` package on the same version.

## 2.4.0

### Minor Changes

- No functional changes. Released to keep every `@rym-lib/*` package on the same version.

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

### Major Changes

- 1945a15: zod 4 に対応した。peerDependencies の zod を `>=3.0.0` から `>=4.6.6` に上げる。

  zod 4.6.6 未満には、制約付きの大きなコレクションを検証するときにメモリを使い果たす脆弱性（GHSA-mrhx-c7xc-m3w5）があり、zod 3 系には修正版がないため。

  - `InvalidParameterRequestException#issues` の型を、zod 4 の `z.core.$ZodIssue[]` にした。中身も zod 4 の形式になり、issue の `code` 名や `message` の文言が zod 3 と変わる。issues を読んでエラー表示を組み立てている場合は確認が必要
  - `validate` の型引数の制約を、zod 4 で非推奨になった `ZodSchema` から `ZodType` に変えた
  - `validate` に `z.array` や `z.record` のスキーマを渡したとき、戻り値の型がそのスキーマの出力型になるようにした
  - 対応するのは `zod`（classic）から import したスキーマだけで、`zod/mini` のスキーマは渡せない

  移行: アプリの zod を 4.6.6 以上に上げ、スキーマを zod 4 の書き方に移行してから更新する。zod 3 からの変更点は https://zod.dev/v4/changelog を参照。

## 1.9.0

### Minor Changes

- 全公開パッケージのバージョンを 1.9.0 に揃える（モノレポ全体のバージョン横並び運用のため。seeder 以外は機能変更なし）

## 1.8.1

### Patch Changes

- 全公開パッケージのバージョンを 1.8.1 に揃える

  `@rym-lib/seeder` と `@rym-lib/query-module-sql-builder` の 1.8.1 リリースに合わせ、他の公開パッケージも 1.8.0 → 1.8.1 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

## 1.8.0

### Minor Changes

- 全公開パッケージのバージョンを 1.8.0 に揃える

  `@rym-lib/rdb-command` の 1.8.0 リリースに合わせ、他の公開パッケージも 1.7.1 → 1.8.0 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

## 1.7.1

### Patch Changes

- fix(seeder): bigint型の主キー・カラムに対応
- Updated dependencies
  - @rym-lib/exception@1.7.1
  - @rym-lib/inversify-bundler@1.7.1
  - @rym-lib/nakadachi@1.7.1

## 1.7.0

### Minor Changes

- feat(query-module): add count method

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.7.0
  - @rym-lib/inversify-bundler@1.7.0
  - @rym-lib/nakadachi@1.7.0

## 1.6.0

### Minor Changes

- update seeder

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.6.0
  - @rym-lib/inversify-bundler@1.6.0
  - @rym-lib/nakadachi@1.6.0

## 1.5.0

### Minor Changes

- update inversify to v7

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.5.0
  - @rym-lib/inversify-bundler@1.5.0
  - @rym-lib/nakadachi@1.5.0

## 1.4.7

### Patch Changes

- fix rdb-command
- Updated dependencies
  - @rym-lib/exception@1.4.7
  - @rym-lib/inversify-bundler@1.4.7
  - @rym-lib/nakadachi@1.4.7

## 1.4.6

### Patch Changes

- fix bugs for seeder
- Updated dependencies
  - @rym-lib/exception@1.4.6
  - @rym-lib/inversify-bundler@1.4.6
  - @rym-lib/nakadachi@1.4.6

## 1.4.5

### Patch Changes

- fix rdb-command interface
- Updated dependencies
  - @rym-lib/exception@1.4.5
  - @rym-lib/inversify-bundler@1.4.5
  - @rym-lib/nakadachi@1.4.5

## 1.4.4

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.4.4
  - @rym-lib/inversify-bundler@1.4.4
  - @rym-lib/nakadachi@1.4.4

## 1.4.3

### Patch Changes

- fix install
- Updated dependencies
  - @rym-lib/exception@1.4.3
  - @rym-lib/inversify-bundler@1.4.3
  - @rym-lib/nakadachi@1.4.3

## 1.4.2

### Patch Changes

- fixes for ci
- Updated dependencies
  - @rym-lib/exception@1.4.2
  - @rym-lib/inversify-bundler@1.4.2
  - @rym-lib/nakadachi@1.4.2

## 1.4.1

### Patch Changes

- minimum changes
- Updated dependencies
  - @rym-lib/exception@1.4.1
  - @rym-lib/inversify-bundler@1.4.1
  - @rym-lib/nakadachi@1.4.1

## 1.4.0

### Minor Changes

- add sync method with rdb-command

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.4.0
  - @rym-lib/inversify-bundler@1.4.0
  - @rym-lib/nakadachi@1.4.0

## 1.3.3

### Patch Changes

- fix dependencies version
- Updated dependencies
  - @rym-lib/exception@1.3.3
  - @rym-lib/inversify-bundler@1.3.3
  - @rym-lib/nakadachi@1.3.3

## 1.2.10

### Patch Changes

- fix: remove isRawSqlExpression to prevent incorrect field name handling #55
- Updated dependencies
  - @rym-lib/exception@1.2.10
  - @rym-lib/inversify-bundler@1.2.10
  - @rym-lib/nakadachi@1.2.10

## 1.2.9

### Patch Changes

- feat(query-module): add comprehensive test coverage and fix function-based rules implementation #54
- Updated dependencies
  - @rym-lib/exception@1.2.9
  - @rym-lib/inversify-bundler@1.2.9
  - @rym-lib/nakadachi@1.2.9

## 1.2.8

### Patch Changes

- fix: correct customFilter test expectations #52
- Updated dependencies
  - @rym-lib/exception@1.2.8
  - @rym-lib/inversify-bundler@1.2.8
  - @rym-lib/nakadachi@1.2.8

## 1.2.7

### Patch Changes

- feat(query-module): support SQL expression objects in function-based rules #51
- Updated dependencies
  - @rym-lib/exception@1.2.7
  - @rym-lib/inversify-bundler@1.2.7
  - @rym-lib/nakadachi@1.2.7

## 1.2.6

### Patch Changes

- feat(query-module): add function-based rules support #50
- Updated dependencies
  - @rym-lib/exception@1.2.6
  - @rym-lib/inversify-bundler@1.2.6
  - @rym-lib/nakadachi@1.2.6

## 1.2.5

### Patch Changes

- fix query-module bugs
- Updated dependencies
  - @rym-lib/exception@1.2.5
  - @rym-lib/inversify-bundler@1.2.5
  - @rym-lib/nakadachi@1.2.5

## 1.2.4

### Patch Changes

- fix query-module filter type missmatch
- Updated dependencies
  - @rym-lib/exception@1.2.4
  - @rym-lib/inversify-bundler@1.2.4
  - @rym-lib/nakadachi@1.2.4

## 1.2.3

### Patch Changes

- update query-module
- Updated dependencies
  - @rym-lib/exception@1.2.3
  - @rym-lib/inversify-bundler@1.2.3
  - @rym-lib/nakadachi@1.2.3

## 1.2.2

### Patch Changes

- update nakadachi, query-module
- Updated dependencies
  - @rym-lib/exception@1.2.2
  - @rym-lib/inversify-bundler@1.2.2
  - @rym-lib/nakadachi@1.2.2

## 1.2.1

### Patch Changes

- Patch release for all packages
- Updated dependencies
  - @rym-lib/exception@1.2.1
  - @rym-lib/inversify-bundler@1.2.1
  - @rym-lib/nakadachi@1.2.1

## 1.2.0

### Minor Changes

- nakadachi: add feature for middleware hook

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.2.0
  - @rym-lib/inversify-bundler@1.2.0
  - @rym-lib/nakadachi@1.2.0

## 1.1.4

### Patch Changes

- fix seeder bugs
- Updated dependencies
  - @rym-lib/exception@1.1.4
  - @rym-lib/inversify-bundler@1.1.4
  - @rym-lib/nakadachi@1.1.4

## 1.1.3

### Patch Changes

- fix sesder bug
- Updated dependencies
  - @rym-lib/exception@1.1.3
  - @rym-lib/inversify-bundler@1.1.3
  - @rym-lib/nakadachi@1.1.3

## 1.1.2

### Patch Changes

- rdb-command fix bugs
- Updated dependencies
  - @rym-lib/exception@1.1.2
  - @rym-lib/inversify-bundler@1.1.2
  - @rym-lib/nakadachi@1.1.2

## 1.1.1

### Patch Changes

- fix rdb-command
- Updated dependencies
  - @rym-lib/exception@1.1.1
  - @rym-lib/inversify-bundler@1.1.1
  - @rym-lib/nakadachi@1.1.1

## 1.1.0

### Minor Changes

- support postgresql for db modules

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.1.0
  - @rym-lib/inversify-bundler@1.1.0
  - @rym-lib/nakadachi@1.1.0

## 1.0.4

### Patch Changes

- fix support postgresql
- Updated dependencies
  - @rym-lib/exception@1.0.4
  - @rym-lib/inversify-bundler@1.0.4
  - @rym-lib/nakadachi@1.0.4

## 1.0.3

### Patch Changes

- fix quote setting for rdb-command
- Updated dependencies
  - @rym-lib/exception@1.0.3
  - @rym-lib/inversify-bundler@1.0.3
  - @rym-lib/nakadachi@1.0.3

## 1.0.2

### Patch Changes

- remove backquote for sqls
- Updated dependencies
  - @rym-lib/exception@1.0.2
  - @rym-lib/inversify-bundler@1.0.2
  - @rym-lib/nakadachi@1.0.2

## 1.0.1

### Patch Changes

- afdcf5d: update query-module-driver-\*
- c34a966: update query-module-sql-builder
- Updated dependencies [afdcf5d]
- Updated dependencies [c34a966]
  - @rym-lib/exception@1.0.1
  - @rym-lib/inversify-bundler@1.0.1
  - @rym-lib/nakadachi@1.0.1

## 1.0.1-alpha.1

### Patch Changes

- update query-module-sql-builder
- Updated dependencies
  - @rym-lib/exception@1.0.1-alpha.1
  - @rym-lib/inversify-bundler@1.0.1-alpha.1
  - @rym-lib/nakadachi@1.0.1-alpha.1

## 1.0.1-alpha.0

### Patch Changes

- update query-module-driver-\*
- Updated dependencies
  - @rym-lib/exception@1.0.1-alpha.0
  - @rym-lib/inversify-bundler@1.0.1-alpha.0
  - @rym-lib/nakadachi@1.0.1-alpha.0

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
- Updated dependencies [e8d2223]
- Updated dependencies [6013328]
- Updated dependencies [3332bf4]
- Updated dependencies [66c9cd9]
- Updated dependencies [96e3994]
- Updated dependencies [7ce0a23]
- Updated dependencies [fc3b944]
- Updated dependencies [c86d92c]
- Updated dependencies [ddf8d6a]
- Updated dependencies [331df3c]
- Updated dependencies [8f64765]
- Updated dependencies [5881810]
- Updated dependencies [3e1a0c5]
- Updated dependencies [90fc17b]
- Updated dependencies [51023ab]
- Updated dependencies [f9fc090]
- Updated dependencies [7c609ea]
  - @rym-lib/exception@1.0.0
  - @rym-lib/inversify-bundler@1.0.0
  - @rym-lib/nakadachi@1.0.0

## 1.0.0-alpha.16

### Patch Changes

- update packages
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.16
  - @rym-lib/inversify-bundler@1.0.0-alpha.16
  - @rym-lib/nakadachi@1.0.0-alpha.16

## 1.0.0-alpha.15

### Patch Changes

- add tests
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.15
  - @rym-lib/inversify-bundler@1.0.0-alpha.15
  - @rym-lib/nakadachi@1.0.0-alpha.15

## 1.0.0-alpha.14

### Patch Changes

- update uri package
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.14
  - @rym-lib/inversify-bundler@1.0.0-alpha.14
  - @rym-lib/nakadachi@1.0.0-alpha.14

## 1.0.0-alpha.13

### Patch Changes

- support minimum feature for nakadachi-adapter-remix
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.13
  - @rym-lib/inversify-bundler@1.0.0-alpha.13
  - @rym-lib/nakadachi@1.0.0-alpha.13

## 1.0.0-alpha.12

### Patch Changes

- missing include index.d.mts
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.12
  - @rym-lib/inversify-bundler@1.0.0-alpha.12
  - @rym-lib/nakadachi@1.0.0-alpha.12

## 1.0.0-alpha.11

### Patch Changes

- fix exports settings
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.11
  - @rym-lib/inversify-bundler@1.0.0-alpha.11
  - @rym-lib/nakadachi@1.0.0-alpha.11

## 1.0.0-alpha.10

### Patch Changes

- update ui
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.10
  - @rym-lib/inversify-bundler@1.0.0-alpha.10
  - @rym-lib/nakadachi@1.0.0-alpha.10

## 1.0.0-alpha.9

### Patch Changes

- fix bug
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.9
  - @rym-lib/inversify-bundler@1.0.0-alpha.9
  - @rym-lib/nakadachi@1.0.0-alpha.9

## 1.0.0-alpha.8

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.8
  - @rym-lib/inversify-bundler@1.0.0-alpha.8
  - @rym-lib/nakadachi@1.0.0-alpha.8

## 1.0.0-alpha.7

### Patch Changes

- add features for query-modules
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.7
  - @rym-lib/inversify-bundler@1.0.0-alpha.7
  - @rym-lib/nakadachi@1.0.0-alpha.7

## 1.0.0-alpha.6

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.6
  - @rym-lib/inversify-bundler@1.0.0-alpha.6
  - @rym-lib/nakadachi@1.0.0-alpha.6

## 1.0.0-alpha.5

### Patch Changes

- update features
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.5
  - @rym-lib/inversify-bundler@1.0.0-alpha.5
  - @rym-lib/nakadachi@1.0.0-alpha.5

## 1.0.0-alpha.4

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.4
  - @rym-lib/inversify-bundler@1.0.0-alpha.4
  - @rym-lib/nakadachi@1.0.0-alpha.4

## 1.0.0-alpha.3

### Patch Changes

- add fixes
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.3
  - @rym-lib/inversify-bundler@1.0.0-alpha.3
  - @rym-lib/nakadachi@1.0.0-alpha.3

## 1.0.0-alpha.2

### Patch Changes

- add features and fixes
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.2
  - @rym-lib/inversify-bundler@1.0.0-alpha.2
  - @rym-lib/nakadachi@1.0.0-alpha.2

## 1.0.0-alpha.1

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.1
  - @rym-lib/inversify-bundler@1.0.0-alpha.1
  - @rym-lib/nakadachi@1.0.0-alpha.1

## 1.0.0-alpha.0

### Major Changes

- initial release 1.0.0

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.0
  - @rym-lib/inversify-bundler@1.0.0-alpha.0
  - @rym-lib/nakadachi@1.0.0-alpha.0

## 0.0.17

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.17
  - @rym-lib/inversify-bundler@0.0.17
  - @rym-lib/nakadachi@0.0.17

## 0.0.16

### Patch Changes

- bump
- Updated dependencies
  - @rym-lib/exception@0.0.16
  - @rym-lib/inversify-bundler@0.0.16
  - @rym-lib/nakadachi@0.0.16

## 0.0.15

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.15
  - @rym-lib/inversify-bundler@0.0.15
  - @rym-lib/nakadachi@0.0.15

## 0.0.14

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.14
  - @rym-lib/inversify-bundler@0.0.14
  - @rym-lib/nakadachi@0.0.14

## 0.0.13

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.13
  - @rym-lib/inversify-bundler@0.0.13
  - @rym-lib/nakadachi@0.0.13

## 0.0.12

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.12
  - @rym-lib/inversify-bundler@0.0.12
  - @rym-lib/nakadachi@0.0.12

## 0.0.11

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.11
  - @rym-lib/inversify-bundler@0.0.11
  - @rym-lib/nakadachi@0.0.11

## 0.0.10

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.10
  - @rym-lib/inversify-bundler@0.0.10
  - @rym-lib/nakadachi@0.0.10

## 0.0.9

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@0.0.9
  - @rym-lib/inversify-bundler@0.0.9
  - @rym-lib/nakadachi@0.0.9

## 0.0.8

### Patch Changes

- fix bungs
- Updated dependencies
  - @rym-lib/exception@0.0.8
  - @rym-lib/inversify-bundler@0.0.8
  - @rym-lib/nakadachi@0.0.8

## 0.0.7

### Patch Changes

- bump up v0.0.7
- Updated dependencies
  - @rym-lib/exception@0.0.7
  - @rym-lib/inversify-bundler@0.0.7
  - @rym-lib/nakadachi@0.0.7
