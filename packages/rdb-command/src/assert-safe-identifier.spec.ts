import { describe, expect, it } from 'vitest'

import { assertSafeIdentifier, resolveQuote } from './assert-safe-identifier'

describe('assertSafeIdentifier', () => {
  describe('引用符なし（quote が空文字）の場合', () => {
    it.each(['users', 'created_at', '_x1', 'public.users'])(
      '%s は通す',
      (value) => {
        expect(() => assertSafeIdentifier(value, '')).not.toThrow()
      },
    )

    it.each([
      'a)SELECT(1)--',
      "a'b",
      'a-b',
      'a b',
      '1a',
      'a..b',
      '.a',
      'a.',
      '',
      'a;b',
    ])('%j は unsafe identifier として拒否する', (value) => {
      expect(() => assertSafeIdentifier(value, '')).toThrow('unsafe identifier')
    })
  })

  describe('引用符が " の場合', () => {
    it.each(['a)SELECT(1)--', 'a"b'])('%j は通す', (value) => {
      expect(() => assertSafeIdentifier(value, '"')).not.toThrow()
    })
  })

  describe("引用符が ' の場合", () => {
    it("a'b は拒否する", () => {
      expect(() => assertSafeIdentifier("a'b", "'")).toThrow(
        'unsafe identifier',
      )
    })
    it('ab は通す', () => {
      expect(() => assertSafeIdentifier('ab', "'")).not.toThrow()
    })
  })
})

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
