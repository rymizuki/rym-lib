const UNQUOTED_IDENTIFIER =
  /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/

/**
 * DataBase のオプションから、識別子を囲む引用符を決める。
 * `null` は引用符なし（空文字）、未指定は既定のバッククォート。
 */
export function resolveQuote(options: { quote?: string | null }): string {
  if (options.quote === null) return ''
  if (options.quote === undefined) return '`'
  return options.quote
}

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
