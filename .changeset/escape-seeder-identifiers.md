---
'@rym-lib/seeder': patch
---

Escape quote characters in table and column names. Identifiers that cannot be used safely (unquoted names other than letters, digits, underscores and dots, or names containing `?` with the `?` placeholder) now throw an error.
