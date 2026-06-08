import { NextRequest, NextResponse } from 'next/server'

const ALLOWED_BASE_URLS = [
  'https://api.sd-rtn.com',
  'https://api.agora.io',
  'https://api.shengwang.cn',
]

export async function POST(req: NextRequest) {
  try {
    const { baseUrl, path, method, customerKey, customerSecret, body, queryParams } = await req.json()
    const normalizedMethod = String(method).toUpperCase()

    if (!baseUrl || !path || !method || !customerKey || !customerSecret) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(normalizedMethod)) {
      return NextResponse.json({ success: false, error: 'Invalid method' }, { status: 400 })
    }

    const base = new URL(baseUrl)
    if (!ALLOWED_BASE_URLS.includes(base.origin) || !String(path).startsWith('/')) {
      return NextResponse.json({ success: false, error: 'Invalid baseUrl' }, { status: 400 })
    }

    const url = new URL(path, base.origin)
    if (url.origin !== base.origin) {
      return NextResponse.json({ success: false, error: 'Invalid path' }, { status: 400 })
    }
    if (queryParams) {
      for (const [key, value] of Object.entries(queryParams)) {
        url.searchParams.set(key, value as string)
      }
    }

    const credentials = Buffer.from(`${customerKey}:${customerSecret}`).toString('base64')

    const fetchOptions: RequestInit = {
      method: normalizedMethod,
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
    }

    if (body && ['POST', 'PUT', 'PATCH'].includes(normalizedMethod)) {
      fetchOptions.body = JSON.stringify(body)
    }

    const response = await fetch(url.toString(), fetchOptions)

    const headers: Record<string, string> = {}
    for (const [key, value] of response.headers.entries()) {
      if (['content-type', 'x-request-id', 'x-ratelimit-remaining'].includes(key.toLowerCase())) {
        headers[key] = value
      }
    }

    let data: unknown
    try {
      data = await response.json()
    } catch {
      data = await response.text()
    }

    return NextResponse.json({ status: response.status, headers, data }, { status: response.status })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown upstream error'
    return NextResponse.json({ success: false, error: `Upstream request failed: ${message}` }, { status: 502 })
  }
}
