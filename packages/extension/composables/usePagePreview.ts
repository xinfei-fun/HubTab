import { shallowRef } from 'vue'
import type { OgData } from '@/types'

const WORKER_URL = 'https://worker.hubtab.hubgpt.cc'

const MAX_OG_CACHE = 200
const MAX_SCREENSHOT_CACHE = 50

const ogCache = shallowRef<Map<string, OgData | null>>(new Map())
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

function safeSetOg(url: string, data: OgData | null) {
  const map = new Map(ogCache.value)
  if (map.size >= MAX_OG_CACHE) {
    const firstKey = map.keys().next().value
    if (firstKey !== undefined) map.delete(firstKey)
  }
  map.set(url, data)
  ogCache.value = map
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
  if (abortController) {
    abortController.abort()
  }
  abortController = new AbortController()
  const signal = abortController.signal

  const set = new Set(loadingUrls.value)
  set.add(url)
  loadingUrls.value = set

  try {
    // Phase 1: fetch headers, parse OG
    let ogData: OgData | null = null
    const cachedOg = ogCache.value.get(url)

    if (cachedOg !== undefined) {
      ogData = cachedOg
    } else {
      try {
        const data = await fetchFromWorker(url, 'headers', signal)
        if (signal.aborted) return
        ogData = parseOgData(data.html)
        safeSetOg(url, ogData)
      } catch {
        if (signal.aborted) return
        safeSetOg(url, null)
      }
    }

    // Phase 1 done: if we have OG, stop loading and return
    if (ogData) {
      const next = new Set(loadingUrls.value)
      next.delete(url)
      loadingUrls.value = next
      return
    }

    // No OG: keep loading, proceed to Phase 2
    // Phase 2: fetch screenshot
    const cachedShot = screenshotCache.value.get(url)
    if (cachedShot) {
      const next = new Set(loadingUrls.value)
      next.delete(url)
      loadingUrls.value = next
      return
    }

    try {
      const data = await fetchFromWorker(url, 'screenshot', signal)
      if (signal.aborted) return
      if (data.screenshot) {
        safeSetScreenshot(url, data.screenshot)
      }
    } catch {
      // screenshot failed, stop loading — fallback to Globe
    }

    const next = new Set(loadingUrls.value)
    next.delete(url)
    loadingUrls.value = next
  } catch {
    const next = new Set(loadingUrls.value)
    next.delete(url)
    loadingUrls.value = next
  }
}

export function usePagePreview() {
  return { ogCache, screenshotCache, loadingUrls, fetchPreview }
}
