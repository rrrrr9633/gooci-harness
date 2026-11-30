/** Managed workbench reads the live customer-visible catalog; standalone keeps the full rail. */
import { useEffect, useState } from 'react'
import { AppFrame } from './AppFrame.tsx'
import type { AppFrameProps } from './AppFrame.tsx'
import { readEmployeeCatalog, sameEmployeeCatalog } from './employee-catalog.ts'
import type { EmployeeCatalog } from './employee-catalog.ts'

const REFRESH_MS = 8_000

/** Absent catalog is the stock GUI. Do not start empty-managed or AI中台 disappears. */
export function GoociAppFrame(props: AppFrameProps) {
  const [catalog, setCatalog] = useState<EmployeeCatalog>({ kind: 'standalone' })
  useEffect(() => {
    let cancelled = false
    let standalone = false
    let incoming: AbortController | undefined
    const load = async () => {
      if (standalone) return
      incoming?.abort()
      const ac = new AbortController()
      incoming = ac
      try {
        const next = await readEmployeeCatalog(fetch, ac.signal)
        if (cancelled || ac.signal.aborted) return
        if (next.kind === 'standalone') standalone = true
        setCatalog(current => sameEmployeeCatalog(current, next) ? current : next)
      } catch {
        if (cancelled || ac.signal.aborted) return
        setCatalog(current => current.kind === 'standalone' ? current : { kind: 'standalone' })
      }
    }
    void load()
    const onShow = () => { if (document.visibilityState === 'visible') void load() }
    window.addEventListener('focus', onShow)
    document.addEventListener('visibilitychange', onShow)
    const timer = window.setInterval(() => { void load() }, REFRESH_MS)
    return () => {
      cancelled = true
      incoming?.abort()
      window.removeEventListener('focus', onShow)
      document.removeEventListener('visibilitychange', onShow)
      window.clearInterval(timer)
    }
  }, [])
  const managed = catalog.kind === 'managed'
  return <AppFrame {...props} managedAccess={managed} {...(managed ? { allowedModuleIds: catalog.modules } : {})} />
}
