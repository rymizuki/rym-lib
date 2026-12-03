const UNQUOTED_IDENTIFIER =
  /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/

/**
 * SQL に埋め込む識別子が安全でなければ例外を投げる。
 * 引用符なしでは英数字とアンダースコア（ドット区切り可）のみ許可し、
 * 引用符ありでは符号化後に引用符が残る値を拒否する。
 */
export function assertSafeIdentifier(value: string, quote: string): void {
  const safe =
    quote === ''
      ? UNQUOTED_IDENTIFIER.test(value)
      : !encodeURIComponent(value).includes(quote)
  if (safe) return
  throw new Error(
    `unsafe identifier: ${JSON.stringify(value)} (quote: ${JSON.stringify(quote)})`,
  )
}
