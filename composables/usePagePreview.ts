import { shallowRef } from 'vue'
import type { PagePreviewInfo, OgData } from '@/types'

const WORKER_URL = 'https://worker.hubtab.hubgpt.cc'

const MAX_CACHE_SIZE = 200

const previewCache = shallowRef<Map<string, PagePreviewInfo>>(new Map())
const loadingUrls = shallowRef<Set<string>>(new Set())
let abortController: AbortController | null = null

function checkCspHeaders(headers: Record<string, string>): boolean {
  const xfo = (headers['x-frame-options'] || headers['X-Frame-Options'] || '').toLowerCase()
  if (xfo === 'deny' || xfo === 'sameorigin') return false

  const csp = (headers['content-security-policy'] || headers['Content-Security-Policy'] || '').toLowerCase()
  const faMatch = csp.match(/frame-ancestors\s+([^;]+)/)
  if (faMatch) {
    const sources = faMatch[1].trim().split(/\s+/)
    for (const src of sources) {
      if (src === "'none'" || src === "'self'") return false
      if (src.startsWith('http')) {
        const origin = self.location.origin
        if (origin.startsWith('chrome-extension:') || origin.startsWith('moz-extension:')) {
          return !src.startsWith('http')
        }
      }
    }
  }

  return true
}

function extractMetaContent(html: string, propName: string): string {
  const escaped = propName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(
    `<meta\\s[^>]*\\b(?:property|name)=["']${escaped}["'][^>]*\\bcontent=["']([^"']*?)["']` +
    `|<meta\\s[^>]*\\bcontent=["']([^"']*?)["'][^>]*\\b(?:property|name)=["']${escaped}["']`,
    'i'
  )
  const m = html.match(re)
  return (m?.[1] || m?.[2] || '').trim()
}

function extractTitle(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return m?.[1]?.replace(/<[^>]+>/g, '').trim() || ''
}

function parseOgData(html: string): OgData | null {
  if (!html) return null

  const title = extractMetaContent(html, 'og:title') ||
    extractMetaContent(html, 'twitter:title') ||
    extractTitle(html)

  const description = extractMetaContent(html, 'og:description') ||
    extractMetaContent(html, 'twitter:description') ||
    extractMetaContent(html, 'description')

  const image = extractMetaContent(html, 'og:image') ||
    extractMetaContent(html, 'twitter:image')

  const siteName = extractMetaContent(html, 'og:site_name')

  if (!title && !description && !image) return null

  return { title, description, image, siteName }
}

function safeSetCache(url: string, info: PagePreviewInfo) {
  const map = new Map(previewCache.value)
  if (map.size >= MAX_CACHE_SIZE) {
    const firstKey = map.keys().next().value
    if (firstKey !== undefined) map.delete(firstKey)
  }
  map.set(url, info)
  previewCache.value = map
}

async function fetchPreview(url: string) {
  if (previewCache.value.has(url)) return

  if (abortController) {
    abortController.abort()
  }
  abortController = new AbortController()

  const set = new Set(loadingUrls.value)
  set.add(url)
  loadingUrls.value = set

  try {
    const reqUrl = `${WORKER_URL}?url=${encodeURIComponent(url)}`
    const res = await fetch(reqUrl, { signal: abortController.signal })

    if (abortController.signal.aborted) return

    const { headers, html, ok } = await res.json()
    const allowIframe = ok ? checkCspHeaders(headers) : true
    const ogData = parseOgData(html)
    safeSetCache(url, { allowIframe, ogData })
  } catch {
    safeSetCache(url, { allowIframe: true, ogData: null })
  } finally {
    const next = new Set(loadingUrls.value)
    next.delete(url)
    loadingUrls.value = next
  }
}

export function usePagePreview() {
  return { previewCache, loadingUrls, fetchPreview }
}
