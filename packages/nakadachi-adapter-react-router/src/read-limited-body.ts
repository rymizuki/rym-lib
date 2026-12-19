/**
 * Reads the request body into a Blob, throwing a 413 Response when the Content-Length header or the bytes read exceed `limit`.
 */
export async function readLimitedBody(
  request: Request,
  limit: number,
): Promise<Blob> {
  const declared = request.headers.get('Content-Length')
  if (declared !== null && /^\d+$/.test(declared.trim())) {
    if (Number(declared) > limit) {
      throw createPayloadTooLarge()
    }
  }
  if (request.body === null) {
    return new Blob([])
  }
  const chunks = await collect(request.body.getReader(), limit, [], 0)
  return new Blob(chunks)
}

async function collect(
  reader: ReadableStreamDefaultReader<Uint8Array<ArrayBuffer>>,
  limit: number,
  chunks: Uint8Array<ArrayBuffer>[],
  total: number,
): Promise<Uint8Array<ArrayBuffer>[]> {
  const { done, value } = await reader.read()
  if (done) {
    return chunks
  }
  const next = total + value.byteLength
  if (next > limit) {
    await reader.cancel()
    throw createPayloadTooLarge()
  }
  chunks.push(value)
  return collect(reader, limit, chunks, next)
}

function createPayloadTooLarge() {
  return new Response('Payload Too Large', {
    status: 413,
    statusText: 'Payload Too Large',
  })
}
