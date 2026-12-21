---
'@rym-lib/query-module': patch
---

Fix: `QueryRunner.many` no longer reverses `spec.middlewares` in place. Previously every call flipped the shared array, so on every other call preprocess ran in reverse order and postprocess ran in declared order (for example, `obfuscation` ran before `inflate` and left ids inside inflated JSON columns unencoded).
