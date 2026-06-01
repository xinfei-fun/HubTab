import puppeteer from '@cloudflare/puppeteer'

const MAX_TITLE_HTML_BYTES = 128 * 1024

function isPrivateIPv4(hostname) {
  const match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!match) return false
  const parts = match.slice(1).map(Number)
  if (parts.some(n => n < 0 || n > 255)) return true
  const [a, b] = parts
  return a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
}

function assertSafeUrl(rawUrl) {
  let url
  try {
    url = new URL(rawUrl)
  } catch {
    return { ok: false, reason: 'invalid url' }
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, reason: 'unsupported protocol' }
  }

  const hostname = url.hostname.toLowerCase()
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname === '::1' ||
    hostname.startsWith('[') ||
    isPrivateIPv4(hostname)
  ) {
    return { ok: false, reason: 'private address is not allowed' }
  }

  url.hash = ''
  return { ok: true, url }
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
}

function extractMetaContent(html, propName) {
  const escaped = propName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(
    `<meta\\s[^>]*\\b(?:property|name)=["']${escaped}["'][^>]*\\bcontent=["']([^"']*?)["']` +
    `|<meta\\s[^>]*\\bcontent=["']([^"']*?)["'][^>]*\\b(?:property|name)=["']${escaped}["']`,
    'i'
  )
  const m = html.match(re)
  return decodeHtmlEntities((m?.[1] || m?.[2] || '').trim())
}

function extractTitle(html) {
  const metaTitle = extractMetaContent(html, 'og:title') || extractMetaContent(html, 'twitter:title')
  if (metaTitle) return { title: metaTitle, source: 'meta' }
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = decodeHtmlEntities(m?.[1]?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() || '')
  return title ? { title, source: 'title' } : { title: '', source: '' }
}

async function readLimitedText(response, limit) {
  if (!response.body) return ''

  const reader = response.body.getReader()
  const chunks = []
  let total = 0

  while (total < limit) {
    const { value, done } = await reader.read()
    if (done || !value) break
    const remaining = limit - total
    const chunk = value.byteLength > remaining ? value.slice(0, remaining) : value
    chunks.push(chunk)
    total += chunk.byteLength
    if (value.byteLength > remaining) break
  }

  try {
    await reader.cancel()
  } catch {}

  const body = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }

  return new TextDecoder().decode(body)
}

async function fetchTitle(url) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const safeUrl = new URL(url)
    safeUrl.hash = ''
    const res = await fetch(safeUrl.toString(), {
      signal: controller.signal,
      headers: {
        'Accept': 'text/html,application/xhtml+xml',
        'Range': `bytes=0-${MAX_TITLE_HTML_BYTES - 1}`,
        'User-Agent': 'Mozilla/5.0 (compatible; HubTab/1.0)'
      }
    })

    if (!res.ok) {
      return { ok: false, title: '', reason: `request failed: ${res.status}` }
    }

    const contentType = res.headers.get('content-type') || ''
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
      return { ok: false, title: '', reason: 'not an html page' }
    }

    const html = await readLimitedText(res, MAX_TITLE_HTML_BYTES)
    const result = extractTitle(html)
    if (!result.title) {
      return { ok: false, title: '', reason: 'title not found' }
    }

    return {
      ok: true,
      url: safeUrl.toString(),
      title: result.title.slice(0, 160),
      source: result.source,
    }
  } catch {
    return { ok: false, title: '', reason: 'request timeout or blocked' }
  } finally {
    clearTimeout(timeout)
  }
}

async function fetchHeaders(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HubTab/1.0)' }
    })

    const headers = {}
    res.headers.forEach((v, k) => { headers[k] = v })

    const ct = headers['content-type'] || ''
    const html = (ct.includes('text/html') || ct.includes('text/plain'))
      ? await res.text()
      : ''

    return { headers, html, ok: res.ok, screenshot: null }
  } catch {
    return { headers: {}, html: '', ok: false, screenshot: null }
  }
}

async function takeScreenshot(url, browserBinding) {
  const browser = await puppeteer.launch(browserBinding)
  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1024, height: 576 })
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 })
    const buf = await page.screenshot({ type: 'png', fullPage: false })
    const base64 = Buffer.from(buf).toString('base64')
    return { screenshot: `data:image/png;base64,${base64}`, ok: true, headers: {}, html: '' }
  } finally {
    await browser.close()
  }
}

async function respondJson(data, maxAge = 86400) {
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': `public, max-age=${maxAge}`
    }
  })
}

export default {
  async fetch(request, env) {
    const reqUrl = new URL(request.url)
    const url = reqUrl.searchParams.get('url')
    const mode = reqUrl.searchParams.get('mode') || 'headers'

    if (!url) {
      return respondJson({ error: 'missing url' }, 0)
    }

    const safe = assertSafeUrl(url)
    if (!safe.ok) {
      return respondJson({ ok: false, reason: safe.reason }, 0)
    }

    const cache = caches.default
    const cached = await cache.match(request)
    if (cached) return cached

    try {
      let result
      if (mode === 'screenshot') {
        result = await takeScreenshot(url, env.BROWSER)
      } else if (mode === 'title') {
        result = await fetchTitle(url)
      } else {
        result = await fetchHeaders(url)
      }

      const response = await respondJson(result)
      await cache.put(request, response.clone())
      return response
    } catch {
      return respondJson({ headers: {}, html: '', ok: false, screenshot: null }, 0)
    }
  }
}
