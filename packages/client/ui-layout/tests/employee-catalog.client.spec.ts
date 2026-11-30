// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readEmployeeCatalog, sameEmployeeCatalog } from '../src/client/employee-catalog.ts'

afterEach(() => { vi.unstubAllGlobals() })

function json(status: number, body: unknown, catalog = true) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(catalog ? { 'X-Gooci-Catalog': '1' } : {}),
    },
  })
}

describe('employee catalog', () => {
  it('treats a missing catalog header as the standalone GUI', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(json(200, { modules: ['AI_HUB'] }, false))
    await expect(readEmployeeCatalog(request)).resolves.toEqual({ kind: 'standalone' })
  })

  it('keeps only customer-visible modules from a managed session', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(json(200, {
      userId: 'u1', deploymentId: 'd1', modules: ['AI_HUB', 'APP_EQKB', 'AI_HUB'],
    }))
    await expect(readEmployeeCatalog(request)).resolves.toEqual({ kind: 'managed', modules: ['AI_HUB', 'APP_EQKB'] })
    expect(request).toHaveBeenCalledExactlyOnceWith('/gooci/session', expect.objectContaining({
      method: 'GET', credentials: 'same-origin', cache: 'no-store',
    }))
  })

  it('keeps the stock GUI when the employee session is missing', async () => {
    await expect(readEmployeeCatalog(vi.fn<typeof fetch>().mockResolvedValue(json(401, undefined)))).resolves
      .toEqual({ kind: 'standalone' })
  })

  it('hides every module when a managed snapshot is invalid', async () => {
    await expect(readEmployeeCatalog(vi.fn<typeof fetch>().mockResolvedValue(json(200, { modules: ['bad'] })))).resolves
      .toEqual({ kind: 'managed', modules: [] })
  })

  it('does not treat two catalogs as equal when a module is hidden', () => {
    expect(sameEmployeeCatalog({ kind: 'managed', modules: ['AI_HUB', 'APP_EQKB'] }, { kind: 'managed', modules: ['AI_HUB'] })).toBe(false)
    expect(sameEmployeeCatalog({ kind: 'managed', modules: ['AI_HUB'] }, { kind: 'managed', modules: ['AI_HUB'] })).toBe(true)
  })
})
