const UNQUOTED_IDENTIFIER =
  /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/

const SQL_QUOTES = ['`', '"']

/**
 * SQL に埋め込む識別子が安全でなければ例外を投げる。
 * プレースホルダーが ? のときは ? を含む識別子を拒否する。引用符が ` か " 以外では
 * 英数字とアンダースコア（ドット区切り可）のみ許可する。
 */
export function assertSafeIdentifier(
  value: string,
  quote: string,
  placeholder?: string,
): void {
  const collidesWithPlaceholder = placeholder === '?' && value.includes('?')
  const safe =
    !collidesWithPlaceholder &&
    (SQL_QUOTES.includes(quote) || UNQUOTED_IDENTIFIER.test(value))
  if (safe) return
  throw new Error(
    `unsafe identifier: ${JSON.stringify(value)} (quote: ${JSON.stringify(quote)}, placeholder: ${JSON.stringify(placeholder)})`,
  )
}
