---
'@rym-lib/nakadachi-adapter-react-router': minor
---

`createAdapter` now rejects request bodies larger than 100kb (102400 bytes) by throwing a `413 Payload Too Large` Response. Previously the whole body was read into memory before any middleware (such as authentication) ran. If you accept larger bodies, pass `bodyLimit` (bytes, `Infinity` to disable).

Also added:

- `preserveEmptyString` option to keep empty-string fields of `application/x-www-form-urlencoded` bodies (default `false`)
- `ErrorHandler` and `AdapterOptions` types are now exported
