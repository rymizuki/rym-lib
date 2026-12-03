import { describe, expect, it } from 'vitest'

import { resolveQuote } from './resolve-quote'

describe('resolveQuote', () => {
  it.each([
    [{ quote: null }, ''],
    [{}, '`'],
    [{ quote: '"' }, '"'],
    [{ quote: '' }, ''],
  ])('%j は %j になる', (options, expected) => {
    expect(resolveQuote(options)).toBe(expected)
  })
})
