const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function onRequestOptions() {
  return new Response(null, { headers: CORS })
}

export async function onRequestPost({ env, request }) {
  const body = await request.json()
  const code = crypto.randomUUID().slice(0, 7)

  await env.HUBTAB_SHARES.put(`share:${code}`, JSON.stringify({
    ...body,
    createdAt: Date.now(),
  }), { expirationTtl: 30 * 24 * 60 * 60 })

  return Response.json(
    { code, url: `https://hubtab.hubgpt.cc/s/${code}` },
    { headers: CORS }
  )
}
