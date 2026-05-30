import puppeteer from '@cloudflare/puppeteer'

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
    await page.setViewport({ width: 1280, height: 720 })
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

    const cache = caches.default
    const cached = await cache.match(request)
    if (cached) return cached

    try {
      let result
      if (mode === 'screenshot') {
        result = await takeScreenshot(url, env.BROWSER)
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
