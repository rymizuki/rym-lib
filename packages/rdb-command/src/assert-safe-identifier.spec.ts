import { describe, expect, it } from 'vitest'

import { assertSafeIdentifier } from './assert-safe-identifier'

describe('assertSafeIdentifier', () => {
  describe.each(['`', '"'])('引用符が %s の場合', (quote) => {
    it.each(['a)SELECT(1)--', 'a-b', '日本 語', 'a`b', 'a"b', 'a.b', ''])(
      '%j は通す',
      (value) => {
        expect(() => assertSafeIdentifier(value, quote)).not.toThrow()
      },
    )
  })

  describe.each(['', "'", ' ', 'x'])('引用符が %j の場合', (quote) => {
    it.each(['users', 'created_at', '_x1', 'public.users'])(
      '%s は通す',
      (value) => {
        expect(() => assertSafeIdentifier(value, quote)).not.toThrow()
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
      'a\n)SELECT(1)--',
      'a\n',
      '\na',
    ])('%j は unsafe identifier として拒否する', (value) => {
      expect(() => assertSafeIdentifier(value, quote)).toThrow(
        'unsafe identifier',
      )
    })
  })

  describe.each(['`', '"'])(
    'プレースホルダーが ? で引用符が %j の場合',
    (quote) => {
      it.each(['a?b', '?', 'a.b?'])(
        '%j は unsafe identifier として拒否する',
        (value) => {
          expect(() => assertSafeIdentifier(value, quote, '?')).toThrow(
            'unsafe identifier',
          )
        },
      )

      it.each(['users', 'a-b', 'a$1'])('%j は通す', (value) => {
        expect(() => assertSafeIdentifier(value, quote, '?')).not.toThrow()
      })
    },
  )

  describe.each(['`', '"'])(
    'プレースホルダーが $ で引用符が %j の場合',
    (quote) => {
      it('? を含む名前は通す', () => {
        expect(() => assertSafeIdentifier('a?b', quote, '$')).not.toThrow()
      })
    },
  )
})
