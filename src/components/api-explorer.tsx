'use client'

import { useState, useMemo, useCallback, useRef } from 'react'
import { cn } from '@/lib/cn'

// --- Types ---

interface PathParam {
  key: string
  label: string
  description: string
  required: boolean
}

interface ApiEndpoint {
  id: string
  name: string
  description: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  pathTemplate: string
  pathParams: PathParam[]
  bodyTemplate: string
  category?: string
}

interface ApiExplorerProps {
  title: string
  description: string
  baseUrl: string
  baseUrlOptions?: {
    label: string
    baseUrl: string
    pathPrefix?: string
  }[]
  endpoints: ApiEndpoint[]
  defaultAppId?: string
  defaultCustomerKey?: string
  defaultCustomerSecret?: string
}

interface EndpointState {
  bodyText: string
  pathValues: Record<string, string>
  response: { status: number; body: string; time: number } | null
}

const DEFAULT_APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID ?? ''
const DEFAULT_CUSTOMER_KEY = ''
const DEFAULT_CUSTOMER_SECRET = ''

// --- Constants ---

const METHOD_COLORS: Record<string, string> = {
  GET: '#22c55e',
  POST: '#3b82f6',
  PUT: '#f59e0b',
  PATCH: '#f59e0b',
  DELETE: '#ef4444',
}

// --- Helpers ---

function resolvePathTemplate(
  template: string,
  pathValues: Record<string, string>,
  appId: string
): string {
  let resolved = template
  const merged = { ...pathValues, appid: appId || pathValues['appid'] || '' }
  for (const [key, value] of Object.entries(merged)) {
    resolved = resolved.replaceAll(`{${key}}`, value)
  }
  return resolved
}

function buildCurlCommand(
  baseUrl: string,
  path: string,
  method: string,
  customerKey: string,
  customerSecret: string,
  body: string | null
): string {
  const auth = customerKey && customerSecret
    ? ` \\\n  -u "${customerKey}:${customerSecret}"`
    : ''

  const bodyFlag = body && ['POST', 'PUT', 'PATCH'].includes(method)
    ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`
    : ''

  return `curl -X ${method}${auth}${bodyFlag} \\\n  "${baseUrl}${path}"`
}

function groupEndpointsByCategory(endpoints: ApiEndpoint[]): Record<string, ApiEndpoint[]> {
  const groups: Record<string, ApiEndpoint[]> = {}
  for (const ep of endpoints) {
    const cat = ep.category ?? '默认'
    if (!groups[cat]) {
      groups[cat] = []
    }
    groups[cat].push(ep)
  }
  return groups
}

function statusColorClass(status: number): string {
  if (status >= 200 && status < 300) return 'bg-green-100 text-green-700'
  if (status >= 400 && status < 500) return 'bg-red-100 text-red-700'
  return 'bg-red-100 text-red-700'
}

/** Extract known keys (resourceid, sid, etc.) from a JSON response body */
function extractResponseKeys(body: string): Record<string, string> {
  const result: Record<string, string> = {}
  try {
    const parsed = JSON.parse(body)
    const payload = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed
    // Cloud recording acquire → resourceId
    if (payload.resourceId) result['resourceid'] = payload.resourceId
    // Cloud recording start → sid
    if (payload.sid) result['sid'] = payload.sid
    // Conversational AI → agent_id
    if (payload.agent_id) result['agentId'] = payload.agent_id
    // Cloud player → player.id
    if (payload.player?.id) result['playerId'] = payload.player.id
    // RTMP converter → converter.id
    if (payload.converter?.id) result['converterId'] = payload.converter.id
    // RTMP gateway → instance.id
    if (payload.instance?.id) result['instanceId'] = payload.instance.id
    // Translation task → taskId
    if (payload.taskId) result['taskId'] = payload.taskId
  } catch {
    // not JSON, skip
  }
  return result
}

// --- Component ---

export function ApiExplorer({ title, description, baseUrl, baseUrlOptions, endpoints, defaultAppId, defaultCustomerKey, defaultCustomerSecret }: ApiExplorerProps) {
  // Credentials (pre-filled from props or env)
  const [customerKey, setCustomerKey] = useState(defaultCustomerKey ?? DEFAULT_CUSTOMER_KEY)
  const [customerSecret, setCustomerSecret] = useState(defaultCustomerSecret ?? DEFAULT_CUSTOMER_SECRET)
  const [appId, setAppId] = useState(defaultAppId ?? DEFAULT_APP_ID)
  const [credentialsOpen, setCredentialsOpen] = useState(true)
  const [selectedBaseUrl, setSelectedBaseUrl] = useState(baseUrlOptions?.[0]?.baseUrl ?? baseUrl)

  // Selection
  const [selectedId, setSelectedId] = useState(endpoints[0]?.id ?? '')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Per-endpoint state cache: preserves body, path params, and response across switches
  const [stateCache, setStateCache] = useState<Record<string, EndpointState>>({})

  // Shared path values extracted from responses (resourceid, sid, etc.)
  const sharedValuesRef = useRef<Record<string, string>>({})

  const [loading, setLoading] = useState(false)

  const endpoint = endpoints.find((e) => e.id === selectedId) ?? endpoints[0]
  const grouped = useMemo(() => groupEndpointsByCategory(endpoints), [endpoints])

  // Get or initialize state for current endpoint
  const currentState = useMemo<EndpointState>(() => {
    if (stateCache[endpoint.id]) return stateCache[endpoint.id]
    return {
      bodyText: endpoint.bodyTemplate,
      pathValues: {},
      response: null,
    }
  }, [stateCache, endpoint.id, endpoint.bodyTemplate])

  const { bodyText, pathValues, response } = currentState

  // Helper to update a field in the current endpoint's cached state
  const updateCurrentState = useCallback(
    (patch: Partial<EndpointState>) => {
      setStateCache((prev) => ({
        ...prev,
        [endpoint.id]: { ...prev[endpoint.id] ?? { bodyText: endpoint.bodyTemplate, pathValues: {}, response: null }, ...patch },
      }))
    },
    [endpoint.id, endpoint.bodyTemplate]
  )

  const setBodyText = useCallback((v: string) => updateCurrentState({ bodyText: v }), [updateCurrentState])
  const setResponse = useCallback((v: EndpointState['response']) => updateCurrentState({ response: v }), [updateCurrentState])

  // Merge shared values into current path values for display
  const effectivePathValues = useMemo(() => {
    const merged = { ...sharedValuesRef.current }
    // Per-endpoint values override shared
    for (const [k, v] of Object.entries(pathValues)) {
      if (v) merged[k] = v
    }
    return merged
  }, [pathValues])

  const resolvedPath = useMemo(
    () => resolvePathTemplate(endpoint.pathTemplate, effectivePathValues, appId),
    [endpoint.pathTemplate, effectivePathValues, appId]
  )
  const selectedBaseUrlOption = baseUrlOptions?.find((option) => option.baseUrl === selectedBaseUrl)
  const requestPath = `${selectedBaseUrlOption?.pathPrefix ?? ''}${resolvedPath}`

  const curlCommand = useMemo(
    () => buildCurlCommand(
      selectedBaseUrl,
      requestPath,
      endpoint.method,
      customerKey,
      customerSecret,
      ['POST', 'PUT', 'PATCH'].includes(endpoint.method) ? bodyText : null
    ),
    [selectedBaseUrl, requestPath, endpoint.method, customerKey, customerSecret, bodyText]
  )

  const handleSelectEndpoint = useCallback(
    (ep: ApiEndpoint) => {
      setSelectedId(ep.id)
      setSidebarOpen(false)
      // State is preserved in stateCache — no reset needed
    },
    []
  )

  const handlePathParamChange = useCallback(
    (key: string, value: string) => {
      const newPathValues = { ...pathValues, [key]: value }
      updateCurrentState({ pathValues: newPathValues })
      // Also update shared values so other endpoints can use them
      sharedValuesRef.current = { ...sharedValuesRef.current, [key]: value }
    },
    [pathValues, updateCurrentState]
  )

  async function handleExecute() {
    setLoading(true)
    setResponse(null)
    const start = performance.now()

    try {
      // Auto-replace token placeholders before sending
      let currentBody = bodyText
      if (currentBody.includes('<your_token>')) {
        try {
          const parsed = JSON.parse(currentBody)
          const channelName = parsed.cname || parsed.channelName || parsed.rtcConfig?.channelName || 'demo_channel'
          const uid = parsed.uid || parsed.rtcConfig?.pubBotUid
            ? Number(parsed.uid || parsed.rtcConfig?.pubBotUid)
            : undefined
          const tokenRes = await fetch(`/api/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ channelName, uid, role: 'host' }),
          })
          const tokenData = await tokenRes.json()
          if (tokenData.success && tokenData.data?.token) {
            currentBody = currentBody.replaceAll('<your_token>', tokenData.data.token)
            setBodyText(currentBody)
          }
        } catch {
          // Token auto-fill failed, proceed with original body
        }
      }

      let parsedBody: unknown = undefined
      if (['POST', 'PUT', 'PATCH'].includes(endpoint.method) && currentBody.trim()) {
        parsedBody = JSON.parse(currentBody)
      }

      const res = await fetch('/api/agora-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: selectedBaseUrl,
          path: requestPath,
          method: endpoint.method,
          customerKey,
          customerSecret,
          body: parsedBody,
        }),
      })

      const elapsed = Math.round(performance.now() - start)
      const text = await res.text()

      let formatted: string
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2)
      } catch {
        formatted = text
      }

      setResponse({ status: res.status, body: formatted, time: elapsed })

      // Extract keys from response and store as shared values
      if (res.status >= 200 && res.status < 300) {
        const extracted = extractResponseKeys(formatted)
        if (Object.keys(extracted).length > 0) {
          sharedValuesRef.current = { ...sharedValuesRef.current, ...extracted }
        }
      }
    } catch (err) {
      const elapsed = Math.round(performance.now() - start)
      const message = err instanceof Error ? err.message : 'Unknown error'
      setResponse({ status: 0, body: message, time: elapsed })
    } finally {
      setLoading(false)
    }
  }

  async function handleCopyCurl() {
    await navigator.clipboard.writeText(curlCommand)
  }

  const hasBody = ['POST', 'PUT', 'PATCH'].includes(endpoint.method)

  return (
    <div className="min-h-screen bg-surface-secondary">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-surface px-6 py-3 text-sm text-text-secondary">
        <a href="/" className="hover:text-primary">首页</a>
        <span className="mx-2">/</span>
        <span className="text-text-primary">{title}</span>
      </div>

      {/* Credentials Bar */}
      <div className="sticky top-0 z-20 border-b border-border bg-surface">
        <button
          onClick={() => setCredentialsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-6 py-3 text-sm font-medium text-text-primary hover:bg-surface-secondary"
        >
          <span>认证凭据</span>
          <svg
            className={cn('h-4 w-4 transition-transform', credentialsOpen && 'rotate-180')}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {credentialsOpen && (
          <div className={cn(
            'grid gap-4 border-t border-border px-6 py-4 sm:grid-cols-3',
            baseUrlOptions && 'lg:grid-cols-4'
          )}>
            {baseUrlOptions && (
              <div>
                <label className="mb-1 block text-xs font-medium text-text-secondary">服务版本</label>
                <select
                  value={selectedBaseUrl}
                  onChange={(e) => setSelectedBaseUrl(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  {baseUrlOptions.map((option) => (
                    <option key={`${option.baseUrl}${option.pathPrefix ?? ''}`} value={option.baseUrl}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Customer Key</label>
              <input
                type="text"
                value={customerKey}
                onChange={(e) => setCustomerKey(e.target.value)}
                placeholder="输入 Customer Key"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Customer Secret</label>
              <input
                type="password"
                value={customerSecret}
                onChange={(e) => setCustomerSecret(e.target.value)}
                placeholder="输入 Customer Secret"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">App ID</label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="输入 App ID"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile sidebar toggle */}
      <div className="border-b border-border bg-surface px-4 py-2 lg:hidden">
        <button
          onClick={() => setSidebarOpen((v) => !v)}
          className="rounded-lg bg-surface-secondary px-3 py-1.5 text-sm font-medium text-text-secondary"
        >
          {sidebarOpen ? '隐藏接口列表' : '选择接口'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside
          className={cn(
            'w-full shrink-0 border-b border-border bg-surface lg:w-72 lg:border-b-0 lg:border-r',
            'overflow-y-auto lg:sticky lg:top-[110px] lg:h-[calc(100vh-110px)]',
            sidebarOpen ? 'block' : 'hidden lg:block'
          )}
        >
          <div className="p-4">
            <h2 className="mb-1 text-lg font-semibold text-text-primary">{title}</h2>
            <p className="mb-4 text-sm text-text-secondary">{description}</p>
          </div>

          <nav className="px-2 pb-4">
            {Object.entries(grouped).map(([category, eps]) => (
              <div key={category} className="mb-3">
                <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  {category}
                </div>
                {eps.map((ep) => {
                  const hasResponse = !!stateCache[ep.id]?.response
                  return (
                    <button
                      key={ep.id}
                      onClick={() => handleSelectEndpoint(ep)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors',
                        selectedId === ep.id
                          ? 'bg-primary/10 text-primary'
                          : 'text-text-secondary hover:bg-surface-secondary'
                      )}
                    >
                      <MethodBadge method={ep.method} size="sm" />
                      <span className="truncate">{ep.name}</span>
                      {hasResponse && (
                        <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" title="已有响应" />
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-6">
          {/* Endpoint Header */}
          <div className="mb-6 rounded-lg border border-border bg-surface p-4">
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <MethodBadge method={endpoint.method} size="lg" />
              <code className="break-all text-sm font-mono text-text-primary">
                {selectedBaseUrl}{requestPath}
              </code>
            </div>
            <p className="text-sm text-text-secondary">{endpoint.description}</p>
          </div>

          {/* Path Parameters */}
          {endpoint.pathParams.length > 0 && (
            <section className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-text-primary">路径参数</h3>
              <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
                {endpoint.pathParams.map((param) => (
                  <div key={param.key}>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                      <code>{param.label}</code>
                      {param.required && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      value={
                        param.key === 'appid'
                          ? appId || effectivePathValues[param.key] || ''
                          : effectivePathValues[param.key] || ''
                      }
                      onChange={(e) => {
                        if (param.key === 'appid') {
                          setAppId(e.target.value)
                        } else {
                          handlePathParamChange(param.key, e.target.value)
                        }
                      }}
                      placeholder={param.description}
                      className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-mono outline-none focus:border-primary"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Request Body */}
          {hasBody && (
            <section className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-text-primary">请求体</h3>
              <textarea
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                rows={12}
                className="w-full rounded-lg border border-border bg-surface p-4 font-mono text-sm leading-relaxed outline-none focus:border-primary"
              />
            </section>
          )}

          {/* Execute Button */}
          <button
            onClick={handleExecute}
            disabled={loading}
            className={cn(
              'mb-6 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors',
              loading ? 'cursor-not-allowed opacity-60' : 'hover:bg-primary/90'
            )}
          >
            {loading ? '请求中...' : '发送请求'}
          </button>

          {/* Response */}
          {response && (
            <section className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-text-primary">响应</h3>
              <div className="rounded-lg border border-border bg-surface">
                <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                      response.status === 0
                        ? 'bg-gray-100 text-gray-700'
                        : statusColorClass(response.status)
                    )}
                  >
                    {response.status === 0 ? 'Error' : response.status}
                  </span>
                  <span className="text-xs text-text-secondary">{response.time}ms</span>
                </div>
                <pre className="max-h-96 overflow-auto p-4 font-mono text-sm leading-relaxed text-text-primary">
                  {response.body}
                </pre>
              </div>
            </section>
          )}

          {/* cURL Preview */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">cURL</h3>
              <button
                onClick={handleCopyCurl}
                className="rounded px-2 py-1 text-xs text-text-secondary hover:bg-surface-secondary"
              >
                复制
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border bg-surface p-4 font-mono text-sm leading-relaxed text-text-secondary">
              {curlCommand}
            </pre>
          </section>
        </main>
      </div>
    </div>
  )
}

// --- Sub-components ---

function MethodBadge({ method, size }: { method: string; size: 'sm' | 'lg' }) {
  const color = METHOD_COLORS[method] ?? '#6b7280'

  return (
    <span
      className={cn(
        'inline-block shrink-0 rounded font-mono font-bold uppercase',
        size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-xs'
      )}
      style={{ backgroundColor: `${color}20`, color }}
    >
      {method}
    </span>
  )
}
