---
'@rym-lib/query-module-sql-builder': minor
---

**Behavior change:** `in` with an empty array now matches no rows (`1 = 0`). Previously the condition was omitted. `contains` and `not_contains` with `0` or `false` are no longer omitted either.
