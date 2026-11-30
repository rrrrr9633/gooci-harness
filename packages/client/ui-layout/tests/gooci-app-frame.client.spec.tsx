// @vitest-environment jsdom
import type { GlobalStandardProps } from '@deepseek-ai/dsh-client-ui-slots'
import { bindSnapshotSelector } from '@deepseek-ai/dsh-client-test-runtime'
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GoociAppFrame } from '../src/client/GoociAppFrame.tsx'
import type { AppFrameProps } from '../src/client/AppFrame.tsx'
import { createLayoutStore } from '../src/client/stores.ts'

const useResource = (() => ({ status: 'none' as const, value: undefined, failure: undefined })) as GlobalStandardProps['useResource']
const useSessionPendingInteraction: AppFrameProps['useSessionPendingInteraction'] = selector => selector(new Map())

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

beforeEach(() => {
  vi.stubGlobal('innerWidth', 1280)
  vi.stubGlobal('ResizeObserver', class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 1280, height: 800, top: 0, left: 0, right: 1280, bottom: 800, x: 0, y: 0, toJSON: () => ({}),
  })
})

function json(status: number, body: unknown, catalog = true) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...(catalog ? { 'X-Gooci-Catalog': '1' } : {}) },
  })
}

function mountFrame() {
  const instance = createLayoutStore().create()
  const useStore = bindSnapshotSelector(instance)
  const usePanelInfo = bindSnapshotSelector({
    getSnapshot: () => instance.getSnapshot().panelInfo,
    subscribe: listener => instance.subscribe(listener),
  })
  const useSessions: AppFrameProps['useSessions'] = sel => sel({
    ids: [], byId: {}, current: undefined, phase: 'ready', subagentsByParent: {}, jobsBySession: {}, currentAddress: undefined,
  })
  return render(
    <GoociAppFrame
      useStore={useStore}
      actions={instance.actions}
      renderSlot={() => <div />}
      useSessions={useSessions}
      usePanelInfo={usePanelInfo}
      useSessionPendingInteraction={useSessionPendingInteraction}
      useResource={useResource}
      useWorkspaces={sel => sel({ items: [], archivedSessionIds: [], state: 'idle', phase: 'ready', error: null })}
      t={key => key}
    />,
  )
}

describe('GoociAppFrame catalog rail', () => {
  it('hides customer-invisible modules and drops them when the catalog refreshes', async () => {
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(json(200, { modules: ['AI_HUB', 'APP_EQKB'] }))
      .mockResolvedValue(json(200, { modules: ['AI_HUB'] }))
    vi.stubGlobal('fetch', request)
    const view = mountFrame()
    expect(view.getByRole('button', { name: 'AI中台' })).toBeTruthy()
    expect(await view.findByRole('button', { name: 'AI设备知识库' })).toBeTruthy()
    await waitFor(() => { expect(view.queryByRole('button', { name: 'AI排程预测' })).toBeNull() })
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => { expect(view.queryByRole('button', { name: 'AI设备知识库' })).toBeNull() })
    expect(view.getByRole('button', { name: 'AI中台' })).toBeTruthy()
  })

  it('keeps AI中台 on the first paint while the catalog request is still open', () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockReturnValue(new Promise(() => {})))
    const view = mountFrame()
    expect(view.getByRole('button', { name: 'AI中台' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'AI设备知识库' })).toBeTruthy()
  })

  it('keeps the full rail on a stock GUI without the catalog header', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(json(404, null, false)))
    const view = mountFrame()
    expect(await view.findByRole('button', { name: 'AI设备知识库' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'AI排程预测' })).toBeTruthy()
  })

  it('keeps the full rail when the catalog header arrives with an unauthenticated session', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(json(401, undefined)))
    const view = mountFrame()
    expect(await view.findByRole('button', { name: 'AI中台' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'AI设备知识库' })).toBeTruthy()
  })
})
