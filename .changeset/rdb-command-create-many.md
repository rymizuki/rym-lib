---
'@rym-lib/rdb-command': minor
---

`DataBase` と `DataBasePort` に `createMany` を追加した。同じ表への複数行を 1 つの INSERT 文で書けるので、1 行ずつの `create` による往復で txn の制限時間を超える問題を避けられる。バインド値が 65535 個を超える分は、文を分けて順に実行する。

```ts
await db.txn(async (tx) => {
  await tx.createMany('users', [
    { id: '1', name: 'a' },
    { id: '2', name: 'b' },
  ])
})
```

- すべての行が 1 行目と同じ列を持つ必要がある（違えば、または列が 0 なら `Error`）。空配列なら何もしない
- 文が複数に分かれるときは、`sync` と同じく自分で txn を張る（txn の中で呼べば、その txn に乗る）。後の文が失敗すれば、先の文で書いた行も残らない
- `DataBasePort` を自前で実装している場合は、`createMany` の追加が必要になる
