export type BrowserName = 'chrome' | 'edge' | 'firefox' | 'other'

export function detectBrowser(): BrowserName {
  const ua = navigator.userAgent
  if (ua.includes('Edg/')) return 'edge'
  if (ua.includes('Firefox/')) return 'firefox'
  if (ua.includes('Chrome/')) return 'chrome'
  return 'other'
}

const BROWSER_DISPLAY: Record<BrowserName, string> = {
  chrome: 'Chrome',
  edge: 'Edge',
  firefox: 'Firefox',
  other: 'Other',
}

export function getBrowserDisplayName(name: BrowserName | string | null): string {
  if (!name) return ''
  return BROWSER_DISPLAY[name as BrowserName] ?? name
}
