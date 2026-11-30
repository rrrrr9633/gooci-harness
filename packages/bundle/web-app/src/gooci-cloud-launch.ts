const CLOUD_REDEEM_URL = 'https://goocidata.top/api/cloud-launch/redeem'
const CODE = /^[A-Za-z0-9_-]{43}$/
const DEPLOYMENT_ID = /^[A-Fa-f0-9-]{36}$/
const MODULE = /^[A-Z][A-Z0-9_]{0,49}$/

export interface CloudLaunchIdentity {
  readonly deploymentId: string
  readonly userId: string
  readonly appCode: string
  readonly modules: readonly string[]
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined
}

function deploymentConfig(deploymentId: string, credential: string) {
  if (!DEPLOYMENT_ID.test(deploymentId) || !/^[\x21-\x7e]{1,256}$/.test(credential)) {
    throw new Error('Invalid Gooci deployment configuration')
  }
}

function modulesOf(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || !value.every((module): module is string => typeof module === 'string' && MODULE.test(module))) {
    return undefined
  }
  return [...new Set(value)]
}

async function postLaunch(request: typeof fetch, url: string, credential: string, body: Record<string, string>) {
  const response = await request(url, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
    headers: { 'Content-Type': 'application/json', 'X-Gooci-Deployment-Credential': credential },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    await response.body?.cancel()
    throw new Error()
  }
  const envelope = record(await response.json())
  const data = record(envelope?.data)
  if (envelope?.code !== 0 || !data) throw new Error()
  return data
}

/** Exchange a launch code on the server. The returned grants are a snapshot, not a session or a continuing authorization decision. */
export function createCloudLaunchRedeemer(deploymentId: string, credential: string, request: typeof fetch = fetch,
  redeemUrl = CLOUD_REDEEM_URL) {
  deploymentConfig(deploymentId, credential)
  return async (code: string): Promise<CloudLaunchIdentity> => {
    if (!CODE.test(code)) throw new Error('Invalid Gooci launch code')
    try {
      const data = await postLaunch(request, redeemUrl, credential, { deploymentId, code })
      const { userId, appCode } = data
      const modules = modulesOf(data.modules)
      if (typeof userId !== 'string' || !userId.trim() || userId.length > 128
        || typeof appCode !== 'string' || !MODULE.test(appCode) || !modules || !modules.includes(appCode)) throw new Error()
      return { deploymentId, userId, appCode, modules }
    } catch {
      throw new Error('Gooci launch redemption failed')
    }
  }
}

/** Current customer-visible modules for a logged-in employee. Not retained on the session. */
export function createCloudLaunchAccess(deploymentId: string, credential: string, request: typeof fetch = fetch,
  accessUrl = 'https://goocidata.top/api/cloud-launch/access') {
  deploymentConfig(deploymentId, credential)
  return async (userId: string): Promise<readonly string[]> => {
    if (!userId.trim() || userId.length > 128) throw new Error('Gooci launch access failed')
    try {
      const data = await postLaunch(request, accessUrl, credential, { deploymentId, userId })
      const modules = modulesOf(data.modules)
      if (typeof data.userId !== 'string' || data.userId !== userId || !modules) throw new Error()
      return modules
    } catch {
      throw new Error('Gooci launch access failed')
    }
  }
}
