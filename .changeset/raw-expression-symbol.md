---
'@rym-lib/rdb-command': minor
---

**Behavior change:** SQL expressions are now recognized only when created with `raw()`, `now()`, `cast()` or `null_value()`. If you build `{ __raw: true, sql, bindings }` objects by hand, use `raw()` instead. `RawExpression` no longer has the `__raw` property.
