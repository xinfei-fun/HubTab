const PLACEHOLDER = "data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%3E%3Crect%20fill=%27%23e2e8f0%27%20width=%2716%27%20height=%2716%27%20rx=%272%27/%3E%3C/svg%3E"

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function renderPasswordPage(code, error) {
  const errMsg = error ? `<p class="error">${escapeHtml(error)}</p>` : ''
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HubTab 分享</title>
	<link rel="icon" href="/icon/32.png">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Microsoft YaHei",sans-serif;background:#f8f9fb;display:flex;align-items:center;justify-content:center;min-height:100vh}
.card{background:#fff;border-radius:12px;padding:32px;width:360px;max-width:90vw;box-shadow:0 2px 12px rgba(0,0,0,.08);text-align:center}
h1{font-size:18px;color:#1a202c;margin-bottom:8px}
p.desc{font-size:13px;color:#718096;margin-bottom:24px}
input{width:100%;height:44px;border:1px solid #e2e8f0;border-radius:8px;text-align:center;font-size:18px;letter-spacing:8px;color:#1a202c;outline:none}
input:focus{border-color:#1372FD;box-shadow:0 0 0 3px rgba(19,114,253,.12)}
button{width:100%;height:44px;border:0;border-radius:8px;background:#1372FD;color:#fff;font-size:14px;font-weight:600;cursor:pointer;margin-top:16px}
button:hover{background:#0d5edb}
.error{font-size:13px;color:#ef4444;margin-top:12px}
.footer{margin-top:24px;font-size:12px;color:#a0a8b8;}
.footer a{color:#1372FD;text-decoration:none}
</style>
</head>
<body>
<div class="card">
  <h1>&#x1f512; 此分享需要密码</h1>
  <p class="desc">请输入 4 位数字密码查看分享内容</p>
  <form method="POST">
    <input type="text" name="passcode" maxlength="4" pattern="[0-9]{4}" inputmode="numeric" autofocus placeholder="0000" autocomplete="off">
    ${errMsg}
    <button type="submit">确 认</button>
  </form>
  <div class="footer">由 <a href="https://hubtab.hubgpt.cc">HubTab</a> 生成</div>
</div>
</body>
</html>`
}

function renderGroupPreview(data) {
  const tabs = data.tabs.map(t => `
    <a class="tab-row" href="${escapeHtml(t.url)}" target="_blank" rel="noopener">
      <img class="favicon" src="${escapeHtml(t.favicon)}" width="16" height="16" alt="" onerror="if(!this.t){this.t=1;this.src='https://www.google.com/s2/favicons?domain=${escapeHtml(t.domain)}&sz=32'}else{this.src='${PLACEHOLDER}'}">
      <span class="tab-title">${escapeHtml(t.title)}</span>
      <span class="tab-domain">${escapeHtml(t.domain)}</span>
    </a>`).join('')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(data.title)} - HubTab 分享</title>
	<link rel="icon" href="/icon/32.png">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Microsoft YaHei",sans-serif;background:#f8f9fb;min-height:100vh}
.header{background:#fff;border-bottom:1px solid #e2e8f0;padding:16px 24px;display:flex;align-items:center;gap:8px}
.logo{font-size:16px;font-weight:700;color:#1372FD}
.cat-tag{font-size:12px;color:#718096;background:#f1f5f9;padding:2px 8px;border-radius:4px}
.container{max-width:640px;margin:0 auto;padding:24px}
h2{font-size:16px;color:#1a202c;margin-bottom:16px}
.tab-row{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#fff;border:1px solid #edf0f3;border-radius:8px;text-decoration:none;margin-bottom:6px;transition:box-shadow .15s}
.tab-row:hover{box-shadow:0 2px 8px rgba(0,0,0,.06)}
.favicon{flex:none;width:16px;height:16px}
.tab-title{flex:1;font-size:13px;color:#1372FD;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tab-domain{flex:none;font-size:12px;color:#a0a8b8}
.footer{text-align:center;padding:24px;font-size:12px;color:#a0a8b8}
.footer a{color:#1372FD;text-decoration:none}
</style>
</head>
<body>
<div class="header">
  <span class="logo">HubTab</span>
  <span class="cat-tag">${escapeHtml(data.categoryName || '')}</span>
</div>
<div class="container">
  <h2>${escapeHtml(data.title)}</h2>
  ${tabs}
</div>
<div class="footer">由 <a href="https://hubtab.hubgpt.cc">HubTab</a> 生成</div>
</body>
</html>`
}

function renderAllPreview(data) {
  const cats = data.categories.map(c => `
    <div class="cat-section">
      <h3 class="cat-name">${escapeHtml(c.name)}</h3>
      ${c.groups.map(g => `
        <div class="group-card">
          <h4 class="group-title">${escapeHtml(g.title)}</h4>
          ${g.tabs.map(t => `
            <a class="tab-row" href="${escapeHtml(t.url)}" target="_blank" rel="noopener">
              <img class="favicon" src="${escapeHtml(t.favicon)}" width="16" height="16" alt="" onerror="if(!this.t){this.t=1;this.src='https://www.google.com/s2/favicons?domain=${escapeHtml(t.domain)}&sz=32'}else{this.src='${PLACEHOLDER}'}">
              <span class="tab-title">${escapeHtml(t.title)}</span>
              <span class="tab-domain">${escapeHtml(t.domain)}</span>
            </a>`).join('')}
        </div>`).join('')}
    </div>`).join('')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HubTab 分享</title>
	<link rel="icon" href="/icon/32.png">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Microsoft YaHei",sans-serif;background:#f8f9fb;min-height:100vh}
.header{background:#fff;border-bottom:1px solid #e2e8f0;padding:16px 24px;display:flex;align-items:center;gap:8px}
.logo{font-size:16px;font-weight:700;color:#1372FD}
.container{max-width:640px;margin:0 auto;padding:24px}
.cat-section{margin-bottom:24px}
.cat-name{font-size:13px;font-weight:600;color:#718096;margin-bottom:12px;padding-left:4px}
.group-card{background:#fff;border:1px solid #edf0f3;border-radius:10px;padding:16px;margin-bottom:12px}
.group-title{font-size:14px;font-weight:600;color:#1a202c;margin-bottom:10px}
.tab-row{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#f8f9fb;border-radius:8px;text-decoration:none;margin-bottom:4px;transition:box-shadow .15s}
.tab-row:hover{box-shadow:0 2px 8px rgba(0,0,0,.06)}
.favicon{flex:none;width:16px;height:16px}
.tab-title{flex:1;font-size:13px;color:#1372FD;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tab-domain{flex:none;font-size:12px;color:#a0a8b8}
.footer{text-align:center;padding:24px;font-size:12px;color:#a0a8b8}
.footer a{color:#1372FD;text-decoration:none}
</style>
</head>
<body>
<div class="header"><span class="logo">HubTab</span></div>
<div class="container">${cats}</div>
<div class="footer">由 <a href="https://hubtab.hubgpt.cc">HubTab</a> 生成</div>
</body>
</html>`
}

export async function onRequestGet({ env, params }) {
  const raw = await env.HUBTAB_SHARES.get(`share:${params.code}`)
  if (!raw) {
    return new Response('链接已失效或不存在', { status: 404, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
  }

  const data = JSON.parse(raw)

  if (data.passcode) {
    return new Response(renderPasswordPage(params.code, ''), {
      headers: { 'Content-Type': 'text/html;charset=utf-8' },
    })
  }

  const html = data.type === 'all' ? renderAllPreview(data) : renderGroupPreview(data)
  return new Response(html, { headers: { 'Content-Type': 'text/html;charset=utf-8' } })
}

export async function onRequestPost({ env, params, request }) {
  const raw = await env.HUBTAB_SHARES.get(`share:${params.code}`)
  if (!raw) {
    return new Response('链接已失效或不存在', { status: 404, headers: { 'Content-Type': 'text/plain;charset=utf-8' } })
  }

  const data = JSON.parse(raw)

  const formData = await request.formData()
  const input = formData.get('passcode')?.toString() || ''

  if (input !== data.passcode) {
    return new Response(renderPasswordPage(params.code, '密码错误，请重试'), {
      headers: { 'Content-Type': 'text/html;charset=utf-8' },
    })
  }

  const html = data.type === 'all' ? renderAllPreview(data) : renderGroupPreview(data)
  return new Response(html, { headers: { 'Content-Type': 'text/html;charset=utf-8' } })
}
