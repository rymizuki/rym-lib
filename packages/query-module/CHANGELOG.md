# @rym-lib/query-module

## 2.5.1

### Patch Changes

- No functional changes. Version aligned with the other `@rym-lib/*` packages.
- Updated dependencies
  - @rym-lib/exception@2.5.1

## 2.5.0

### Minor Changes

- No functional changes. Released to keep every `@rym-lib/*` package on the same version.

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@2.5.0

## 2.4.0

### Minor Changes

- eaf6b5d: **Behavior change:** criteria are now validated, and invalid ones throw `QueryRunnerInvalidCriteriaException`.

  - `filter` and `orderBy` keys that are not defined in `rules` are rejected. To keep the previous behavior of using such keys as column names, set `allowUnmappedKeys: true` in the query specification (or pass it as the third argument of `QueryCriteria`). Use it only for trusted input.
  - Each filter condition must be a plain object of known operators. `in` requires an array, and `contains` / `not_contains` do not accept arrays or objects.
  - Conditions that resolve to the same column are all kept and combined with AND instead of overwriting each other.
  - `having:` keys must also be defined in `rules`, for example `'having:total': 'total'`. Such a mapping now produces a HAVING condition.
  - A filter array with named properties, for example one created by `Object.assign(filter, { tenantId })`, throws instead of ignoring those conditions.

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@2.4.0

## 2.3.1

### Patch Changes

- c8fc695: Fix: `QueryRunner.many` no longer reverses `spec.middlewares` in place. Previously every call flipped the shared array, so on every other call preprocess ran in reverse order and postprocess ran in declared order (for example, `obfuscation` ran before `inflate` and left ids inside inflated JSON columns unencoded).
- Updated dependencies
  - @rym-lib/exception@2.3.1

## 2.3.0

### Minor Changes

- 全公開パッケージのバージョンを 2.3.0 にそろえた

  - `@rym-lib/nakadachi-adapter-react-router` 以外は機能の変更なし

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@2.3.0

## 2.2.1

### Patch Changes

- 全パッケージのバージョンを 2.2.1 にそろえた。`@rym-lib/rdb-command` の識別子の検査の追加に合わせたもので、このパッケージ自体に機能の変更はない。
- Updated dependencies
  - @rym-lib/exception@2.2.1

## 2.2.0

### Minor Changes

- 全パッケージのバージョンを 2.2.0 にそろえた。`@rym-lib/rdb-command` の `createMany` の追加に合わせたもので、このパッケージ自体に機能の変更はない。

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@2.2.0

## 2.1.0

### Patch Changes

- 全パッケージのバージョンを 2.1.0 にそろえた。このパッケージ自体に機能の変更はない。
- Updated dependencies
  - @rym-lib/exception@2.1.0

## 1.9.0

### Minor Changes

- 全公開パッケージのバージョンを 1.9.0 に揃える（モノレポ全体のバージョン横並び運用のため。seeder 以外は機能変更なし）

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.9.0

## 1.8.1

### Patch Changes

- 全公開パッケージのバージョンを 1.8.1 に揃える

  `@rym-lib/seeder` と `@rym-lib/query-module-sql-builder` の 1.8.1 リリースに合わせ、他の公開パッケージも 1.8.0 → 1.8.1 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

- Updated dependencies
  - @rym-lib/exception@1.8.1

## 1.8.0

### Minor Changes

- 全公開パッケージのバージョンを 1.8.0 に揃える

  `@rym-lib/rdb-command` の 1.8.0 リリースに合わせ、他の公開パッケージも 1.7.1 → 1.8.0 に揃える（このリポジトリはモノレポ全体でバージョンを横並びに保つ運用のため）。機能変更はなくバージョン統一のための bump。

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.8.0

## 1.7.1

### Patch Changes

- fix(seeder): bigint型の主キー・カラムに対応
- Updated dependencies
  - @rym-lib/exception@1.7.1

## 1.7.0

### Minor Changes

- feat(query-module): add count method

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.7.0

## 1.6.0

### Minor Changes

- update seeder

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.6.0

## 1.5.0

### Minor Changes

- update inversify to v7

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.5.0

## 1.4.7

### Patch Changes

- fix rdb-command
- Updated dependencies
  - @rym-lib/exception@1.4.7

## 1.4.6

### Patch Changes

- fix bugs for seeder
- Updated dependencies
  - @rym-lib/exception@1.4.6

## 1.4.5

### Patch Changes

- fix rdb-command interface
- Updated dependencies
  - @rym-lib/exception@1.4.5

## 1.4.4

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.4.4

## 1.4.3

### Patch Changes

- fix install
- Updated dependencies
  - @rym-lib/exception@1.4.3

## 1.4.2

### Patch Changes

- fixes for ci
- Updated dependencies
  - @rym-lib/exception@1.4.2

## 1.4.1

### Patch Changes

- minimum changes
- Updated dependencies
  - @rym-lib/exception@1.4.1

## 1.4.0

### Minor Changes

- add sync method with rdb-command

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.4.0

## 1.3.3

### Patch Changes

- fix dependencies version
- Updated dependencies
  - @rym-lib/exception@1.3.3

## 1.3.1

### Patch Changes

- update dependencies and fix type problemns
- Updated dependencies
  - @rym-lib/exception@1.3.1

## 1.3.0

### Minor Changes

- update query-module implementaions and breaking changes

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.3.0

## 1.2.10

### Patch Changes

- fix: remove isRawSqlExpression to prevent incorrect field name handling #55
- Updated dependencies
  - @rym-lib/exception@1.2.10

## 1.2.9

### Patch Changes

- feat(query-module): add comprehensive test coverage and fix function-based rules implementation #54
- Updated dependencies
  - @rym-lib/exception@1.2.9

## 1.2.8

### Patch Changes

- fix: correct customFilter test expectations #52
- Updated dependencies
  - @rym-lib/exception@1.2.8

## 1.2.7

### Patch Changes

- feat(query-module): support SQL expression objects in function-based rules #51
- Updated dependencies
  - @rym-lib/exception@1.2.7

## 1.2.6

### Patch Changes

- feat(query-module): add function-based rules support #50
- Updated dependencies
  - @rym-lib/exception@1.2.6

## 1.2.5

### Patch Changes

- fix query-module bugs
- Updated dependencies
  - @rym-lib/exception@1.2.5

## 1.2.4

### Patch Changes

- fix query-module filter type missmatch
- Updated dependencies
  - @rym-lib/exception@1.2.4

## 1.2.3

### Patch Changes

- update query-module
- Updated dependencies
  - @rym-lib/exception@1.2.3

## 1.2.2

### Patch Changes

- update nakadachi, query-module
- Updated dependencies
  - @rym-lib/exception@1.2.2

## 1.2.1

### Patch Changes

- Patch release for all packages
- Updated dependencies
  - @rym-lib/exception@1.2.1

## 1.2.0

### Minor Changes

- nakadachi: add feature for middleware hook

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.2.0

## 1.1.4

### Patch Changes

- fix seeder bugs
- Updated dependencies
  - @rym-lib/exception@1.1.4

## 1.1.3

### Patch Changes

- fix sesder bug
- Updated dependencies
  - @rym-lib/exception@1.1.3

## 1.1.2

### Patch Changes

- rdb-command fix bugs
- Updated dependencies
  - @rym-lib/exception@1.1.2

## 1.1.1

### Patch Changes

- fix rdb-command
- Updated dependencies
  - @rym-lib/exception@1.1.1

## 1.1.0

### Minor Changes

- support postgresql for db modules

### Patch Changes

- Updated dependencies
  - @rym-lib/exception@1.1.0

## 1.0.4

### Patch Changes

- fix support postgresql
- Updated dependencies
  - @rym-lib/exception@1.0.4

## 1.0.3

### Patch Changes

- fix quote setting for rdb-command
- Updated dependencies
  - @rym-lib/exception@1.0.3

## 1.0.2

### Patch Changes

- remove backquote for sqls
- Updated dependencies
  - @rym-lib/exception@1.0.2

## 1.0.1

### Patch Changes

- afdcf5d: update query-module-driver-\*
- c34a966: update query-module-sql-builder
- Updated dependencies [afdcf5d]
- Updated dependencies [c34a966]
  - @rym-lib/exception@1.0.1

## 1.0.1-alpha.1

### Patch Changes

- update query-module-sql-builder
- Updated dependencies
  - @rym-lib/exception@1.0.1-alpha.1

## 1.0.1-alpha.0

### Patch Changes

- update query-module-driver-\*
- Updated dependencies
  - @rym-lib/exception@1.0.1-alpha.0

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

## 1.0.0-alpha.16

### Patch Changes

- update packages
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.16

## 1.0.0-alpha.15

### Patch Changes

- add tests
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.15

## 1.0.0-alpha.14

### Patch Changes

- update uri package
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.14

## 1.0.0-alpha.13

### Patch Changes

- support minimum feature for nakadachi-adapter-remix
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.13

## 1.0.0-alpha.12

### Patch Changes

- missing include index.d.mts
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.12

## 1.0.0-alpha.11

### Patch Changes

- fix exports settings
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.11

## 1.0.0-alpha.10

### Patch Changes

- update ui
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.10

## 1.0.0-alpha.9

### Patch Changes

- fix bug
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.9

## 1.0.0-alpha.8

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.8

## 1.0.0-alpha.7

### Patch Changes

- add features for query-modules
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.7

## 1.0.0-alpha.6

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.6

## 1.0.0-alpha.5

### Patch Changes

- update features
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.5

## 1.0.0-alpha.4

### Patch Changes

- fix bugs
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.4

## 1.0.0-alpha.3

### Patch Changes

- add fixes
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.3

## 1.0.0-alpha.2

### Patch Changes

- add features and fixes
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.2

## 1.0.0-alpha.1

### Patch Changes

- bump up
- Updated dependencies
  - @rym-lib/exception@1.0.0-alpha.1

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

- add criteria method in spec

## 0.0.1

### Patch Changes

- the first release
