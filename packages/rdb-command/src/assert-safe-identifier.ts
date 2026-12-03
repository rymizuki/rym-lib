const UNQUOTED_IDENTIFIER =
  /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/

const SQL_QUOTES = ['`', '"']

/**
 * SQL に埋め込む識別子が安全でなければ例外を投げる。
 * 引用符が ` か " のときは引用符の二重化で安全に囲めるため何もしない。
 * それ以外の引用符では英数字とアンダースコア（ドット区切り可）のみ許可する。
 */
export function assertSafeIdentifier(value: string, quote: string): void {
  if (SQL_QUOTES.includes(quote)) return
  if (UNQUOTED_IDENTIFIER.test(value)) return
  throw new Error(
    `unsafe identifier: ${JSON.stringify(value)} (quote: ${JSON.stringify(quote)})`,
  )
}
