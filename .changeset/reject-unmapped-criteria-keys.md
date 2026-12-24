---
'@rym-lib/query-module': minor
---

**Behavior change:** criteria are now validated, and invalid ones throw `QueryRunnerInvalidCriteriaException`.

- `filter` and `orderBy` keys that are not defined in `rules` are rejected. To keep the previous behavior of using such keys as column names, set `allowUnmappedKeys: true` in the query specification (or pass it as the third argument of `QueryCriteria`). Use it only for trusted input.
- Each filter condition must be a plain object of known operators. `in` requires an array, and `contains` / `not_contains` do not accept arrays or objects.
- Conditions that resolve to the same column are all kept and combined with AND instead of overwriting each other.
- `having:` keys must also be defined in `rules`, for example `'having:total': 'total'`. Such a mapping now produces a HAVING condition.
- A filter array with named properties, for example one created by `Object.assign(filter, { tenantId })`, throws instead of ignoring those conditions.
