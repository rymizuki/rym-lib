import { describe, expect, it } from 'vitest'

import { createAdapter } from './adapter'

const URLENCODED = 'application/x-www-form-urlencoded'

const handleError = () => null

const createInput = (
  request: Request,
  options: { bodyLimit?: number; preserveEmptyString?: boolean } = {},
) =>
  createAdapter(
    { request, params: {}, context: {} },
    { handleError, ...options },
  ).createInput()

const post = (body: string, headers: Record<string, string>) =>
  new Request('http://localhost/', { method: 'POST', body, headers })

const streamOf = (size: number, chunkSize: number) => {
  const sent = { bytes: 0 }
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (sent.bytes >= size) {
        controller.close()
        return
      }
      const length = Math.min(chunkSize, size - sent.bytes)
      sent.bytes += length
      controller.enqueue(new Uint8Array(length).fill(97))
    },
  })
  return { stream, sent }
}

const postStream = (
  stream: ReadableStream<Uint8Array>,
  headers: Record<string, string>,
) =>
  new Request('http://localhost/', {
    method: 'POST',
    body: stream,
    headers,
    duplex: 'half',
  } as RequestInit)

const caught = async (promise: Promise<unknown>) =>
  promise.then(
    () => undefined,
    (error: unknown) => error,
  )

describe('nakadachi.adapter.react-router createInput', () => {
  describe('bodyLimit', () => {
    it('throws 413 when Content-Length exceeds the default limit without reading the body', async () => {
      const request = post('a=1', {
        'Content-Type': URLENCODED,
        'Content-Length': '102401',
      })
      const error = await caught(createInput(request))
      expect(error).toBeInstanceOf(Response)
      expect((error as Response).status).toBe(413)
      expect(request.bodyUsed).toBe(false)
    })

    it('throws 413 when a streamed body without Content-Length exceeds the default limit', async () => {
      const { stream, sent } = streamOf(102401, 1024)
      const error = await caught(
        createInput(postStream(stream, { 'Content-Type': URLENCODED })),
      )
      expect(error).toBeInstanceOf(Response)
      expect((error as Response).status).toBe(413)
      expect(sent.bytes).toBeLessThan(102401 + 1024 * 64)
    })

    it('throws 413 when the streamed body exceeds the limit although Content-Length declares a smaller size', async () => {
      const { stream } = streamOf(102401, 1024)
      const error = await caught(
        createInput(
          postStream(stream, {
            'Content-Type': URLENCODED,
            'Content-Length': '10',
          }),
        ),
      )
      expect(error).toBeInstanceOf(Response)
      expect((error as Response).status).toBe(413)
    })

    it.each([NaN, -1])(
      'throws RangeError when bodyLimit is %s',
      (bodyLimit) => {
        expect(() => createAdapter({}, { handleError, bodyLimit })).toThrow(
          RangeError,
        )
      },
    )

    it('accepts a body of exactly 102400 bytes', async () => {
      const value = 'a'.repeat(102400 - 2)
      const input = await createInput(
        post(`k=${value}`, { 'Content-Type': URLENCODED }),
      )
      expect(input.body).toEqual({ k: value })
    })

    it('rejects an 11 byte JSON body when bodyLimit is 10', async () => {
      const error = await caught(
        createInput(
          post('{"a":12345}', { 'Content-Type': 'application/json' }),
          {
            bodyLimit: 10,
          },
        ),
      )
      expect((error as Response).status).toBe(413)
    })

    it('accepts a 10 byte JSON body when bodyLimit is 10', async () => {
      const input = await createInput(
        post('{"a":1234}', { 'Content-Type': 'application/json' }),
        { bodyLimit: 10 },
      )
      expect(input.body).toEqual({ a: 1234 })
    })

    it('does not limit when bodyLimit is Infinity', async () => {
      const value = 'a'.repeat(200000)
      const input = await createInput(
        post(`k=${value}`, { 'Content-Type': URLENCODED }),
        { bodyLimit: Infinity },
      )
      expect(input.body).toEqual({ k: value })
    })
  })

  describe('preserveEmptyString', () => {
    it('drops empty fields of urlencoded bodies by default', async () => {
      const input = await createInput(
        post('a=&b=1', { 'Content-Type': URLENCODED }),
      )
      expect(input.body).toEqual({ b: '1' })
    })

    it('keeps empty fields of urlencoded bodies when enabled', async () => {
      const input = await createInput(
        post('a=&b=1', { 'Content-Type': URLENCODED }),
        { preserveEmptyString: true },
      )
      expect(input.body).toEqual({ a: '', b: '1' })
    })
  })

  describe('body parsing', () => {
    it('parses a small multipart body', async () => {
      const form = new FormData()
      form.append('a', '1')
      form.append('b', 'x')
      form.append('b', 'y')
      const request = new Request('http://localhost/', {
        method: 'POST',
        body: form,
      })
      const input = await createInput(request)
      expect(input.body).toEqual({ a: '1', b: ['x', 'y'] })
    })

    it('parses a small JSON body', async () => {
      const input = await createInput(
        post('{"a":{"b":1}}', { 'Content-Type': 'application/json' }),
      )
      expect(input.body).toEqual({ a: { b: 1 } })
    })

    it('does not read the body of a GET request', async () => {
      const input = await createInput(new Request('http://localhost/'))
      expect(input.body).toBeNull()
    })
  })
})
