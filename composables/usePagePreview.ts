import { shallowRef } from 'vue'
import type { PagePreviewInfo, OgData } from '@/types'

const WORKER_URL = 'https://worker.hubtab.hubgpt.cc'

const MAX_CACHE_SIZE = 200
const MAX_SCREENSHOT_CACHE = 50

const previewCache = shallowRef<Map<string, PagePreviewInfo>>(new Map())
const screenshotCache = shallowRef<Map<string, string>>(new Map())
const loadingUrls = shallowRef<Set<string>>(new Set())
let abortController: AbortController | null = null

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

function safeSetScreenshot(url: string, screenshot: string) {
  const map = new Map(screenshotCache.value)
  if (map.size >= MAX_SCREENSHOT_CACHE) {
    const firstKey = map.keys().next().value
    if (firstKey !== undefined) map.delete(firstKey)
  }
  map.set(url, screenshot)
  screenshotCache.value = map
}

async function fetchFromWorker(url: string, mode: string, signal?: AbortSignal) {
  const reqUrl = `${WORKER_URL}?mode=${mode}&url=${encodeURIComponent(url)}`
  const res = await fetch(reqUrl, { signal })
  return res.json()
}

async function fetchPreview(url: string) {
  if (previewCache.value.has(url) && screenshotCache.value.has(url)) return
  if (previewCache.value.has(url) && previewCache.value.get(url)?.screenshot) return

  if (abortController) {
    abortController.abort()
  }
  abortController = new AbortController()
  const signal = abortController.signal

  const set = new Set(loadingUrls.value)
  set.add(url)
  loadingUrls.value = set

  try {
    let hasScreenshot = screenshotCache.value.has(url)

    // Phase 1: fetch headers for OG data (fast)
    if (!previewCache.value.has(url)) {
      try {
        const data = await fetchFromWorker(url, 'headers', signal)
        const ogData = parseOgData(data.html)
        safeSetCache(url, { screenshot: null, ogData })
      } catch {
        if (signal.aborted) return
        safeSetCache(url, { screenshot: null, ogData: null })
      }
    }

    // Phase 2: fetch screenshot (slow, may come from Worker cache)
    if (!hasScreenshot) {
      try {
        const data = await fetchFromWorker(url, 'screenshot', signal)
        if (data.screenshot) {
          safeSetScreenshot(url, data.screenshot)
          const existing = previewCache.value.get(url)
          safeSetCache(url, { screenshot: data.screenshot, ogData: existing?.ogData ?? null })
        }
      } catch {
        // screenshot failed, keep OG/fallback from Phase 1
      }
    }
  } finally {
    const next = new Set(loadingUrls.value)
    next.delete(url)
    loadingUrls.value = next
  }
}

export function usePagePreview() {
  return { previewCache, screenshotCache, loadingUrls, fetchPreview }
}
