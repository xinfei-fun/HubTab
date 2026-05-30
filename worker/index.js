export default {
  async fetch(request) {
    const url = new URL(request.url).searchParams.get('url')
    if (!url) {
      return new Response(JSON.stringify({ error: 'missing url' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }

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

      return new Response(JSON.stringify({ headers, html, ok: res.ok }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    } catch {
      return new Response(JSON.stringify({ headers: {}, html: '', ok: false }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      })
    }
  }
}
