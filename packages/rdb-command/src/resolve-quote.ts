/**
 * DataBase のオプションから、識別子を囲む引用符を決める。
 * `null` は引用符なし（空文字）、未指定は既定のバッククォート。
 */
export function resolveQuote(options: { quote?: string | null }): string {
  if (options.quote === null) return ''
  if (options.quote === undefined) return '`'
  return options.quote
}
