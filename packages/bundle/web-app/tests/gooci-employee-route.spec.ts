import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { describe, expect, it } from 'vitest'
import { createGoociEmployeeSessions } from '../src/gooci-employee-sessions.ts'
import { goociEmployeeSessionRoute } from '../src/gooci-employee-route.ts'

async function exchange(method: string, cookie?: string, list: readonly string[] = ['AI_HUB']) {
  const req = new IncomingMessage(new Socket())
  req.method = method
  req.url = '/gooci/session'
  req.headers = { host: '127.0.0.1:8888', origin: 'http://127.0.0.1:8888', ...(cookie ? { cookie } : {}) }
  const res = new ServerResponse(req)
  const chunks: Buffer[] = []
  const take = (chunk: unknown) => {
    if (typeof chunk === 'string' || chunk instanceof Uint8Array) chunks.push(Buffer.from(chunk))
  }
  const write = res.write.bind(res)
  const end = res.end.bind(res)
  res.write = ((chunk: unknown, ...rest: unknown[]) => {
    take(chunk)
    return write(chunk as never, ...rest as [])
  }) as typeof res.write
  res.end = ((chunk?: unknown, ...rest: unknown[]) => {
    if (typeof chunk !== 'function') take(chunk)
    return end(chunk as never, ...rest as [])
  }) as typeof res.end
  const sessions = createGoociEmployeeSessions(async () => ({
    deploymentId: '11111111-1111-1111-1111-111111111111',
    userId: 'u1',
    appCode: 'AI_HUB',
    modules: ['AI_HUB', 'APP_EQKB'],
  }))
  const established = await sessions.establish('a'.repeat(43))
  if (cookie === 'session') req.headers.cookie = `gooci_employee=${established.token}`
  await goociEmployeeSessionRoute('http://127.0.0.1:8888', sessions, async () => list).handler(req, res)
  return { status: res.statusCode, body: Buffer.concat(chunks).toString('utf8'), catalog: res.getHeader('X-Gooci-Catalog') }
}

describe('Gooci employee session catalog', () => {
  it('marks every reply as a live catalog and returns current customer-visible modules', async () => {
    const anonymous = await exchange('GET')
    expect(anonymous.status).toBe(401)
    expect(anonymous.catalog).toBeUndefined()
    const session = await exchange('GET', 'session', ['AI_HUB'])
    expect(session.status).toBe(200)
    expect(session.catalog).toBe('1')
    expect(JSON.parse(session.body).modules).toEqual(['AI_HUB'])
  })
})
