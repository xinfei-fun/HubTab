const FEEDBACK_FORM_URL = 'https://tally.so/r/NpO8al'

type FeedbackSource = 'dashboard' | 'help'

function getExtensionVersion() {
  try {
    return browser.runtime.getManifest().version
  } catch {
    return ''
  }
}

function getBrowserInfo() {
  const userAgent = navigator.userAgent
  const userAgentData = (navigator as Navigator & {
    userAgentData?: { brands?: Array<{ brand: string; version: string }> }
  }).userAgentData

  const brand = userAgentData?.brands?.find(item => item.brand === 'Google Chrome')
    ?? userAgentData?.brands?.find(item => item.brand === 'Microsoft Edge')
    ?? userAgentData?.brands?.find(item => !item.brand.includes('Not') && item.brand !== 'Chromium')
    ?? userAgentData?.brands?.find(item => !item.brand.includes('Not'))
  if (brand?.brand) {
    return {
      browser: brand.brand.replace('Google ', ''),
      browserVersion: brand.version,
    }
  }

  const matchers: Array<[string, RegExp]> = [
    ['Edge', /Edg\/([\d.]+)/],
    ['Firefox', /Firefox\/([\d.]+)/],
    ['Chrome', /Chrome\/([\d.]+)/],
    ['Safari', /Version\/([\d.]+).*Safari/],
  ]

  for (const [browserName, pattern] of matchers) {
    const match = userAgent.match(pattern)
    if (match) return { browser: browserName, browserVersion: match[1] ?? '' }
  }

  return { browser: 'Other', browserVersion: '' }
}

function getOs() {
  const userAgent = navigator.userAgent
  if (/Windows/i.test(userAgent)) return 'Windows'
  if (/Mac OS X|Macintosh/i.test(userAgent)) return 'macOS'
  if (/Android/i.test(userAgent)) return 'Android'
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'iOS'
  if (/Linux/i.test(userAgent)) return 'Linux'
  return 'Other'
}

export function getFeedbackUrl(source: FeedbackSource, lang: string) {
  const { browser, browserVersion } = getBrowserInfo()
  const params = new URLSearchParams({
    source,
    version: getExtensionVersion(),
    lang,
    browser,
    browserVersion,
    os: getOs(),
    screen: `${window.screen.width}x${window.screen.height}`,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    dpr: String(window.devicePixelRatio || 1),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
  })

  return `${FEEDBACK_FORM_URL}?${params.toString()}`
}
