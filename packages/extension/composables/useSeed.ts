import { BUILTIN_COLORS } from '../constants/categories'
import { useDb } from './useDb'
import type { Category, Tab, TabGroup } from '@/types'

const db = useDb()

// 仅开发演示用：确保 __seed__ 写入的示例分组有对应空间（新用户默认只有“收纳箱”）。
const DEMO_CATEGORIES: Omit<Category, 'createdAt' | 'updatedAt' | 'deletedAt'>[] = [
  { id: 'work', name: '', nameKey: 'category.work', icon: 'work', color: BUILTIN_COLORS.work, sortOrder: 1 },
  { id: 'personal', name: '', nameKey: 'category.personal', icon: 'personal', color: BUILTIN_COLORS.personal, sortOrder: 2 },
  { id: 'study', name: '', nameKey: 'category.study', icon: 'study', color: BUILTIN_COLORS.study, sortOrder: 3 },
]

type MockTab = {
  title: string; url: string; domain: string; favicon: string
  browserGroupId?: number
  browserGroupTitle?: string | null
  browserGroupColor?: string | null
  browserGroupCollapsed?: boolean | null
}

const MOCK_GROUPS: { sourceBrowser: string; categoryId: string; isFavorite: boolean; hoursAgo: number; tabs: MockTab[] }[] = [
  // ── 1. work · 2 个浏览器组 · 6 标签 ──
  {
    sourceBrowser: 'chrome',
    categoryId: 'work',
    isFavorite: false,
    hoursAgo: 2,
    tabs: [
      { title: 'GitHub', url: 'https://github.com', domain: 'github.com', favicon: 'https://github.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '前端架构', browserGroupColor: 'blue' },
      { title: 'WXT - Next-gen Web Extension Framework', url: 'https://wxt.dev', domain: 'wxt.dev', favicon: 'https://wxt.dev/favicon.svg', browserGroupId: 0, browserGroupTitle: '前端架构', browserGroupColor: 'blue' },
      { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook', domain: 'typescriptlang.org', favicon: 'https://www.typescriptlang.org/favicon.ico', browserGroupId: 0, browserGroupTitle: '前端架构', browserGroupColor: 'blue' },
      { title: 'pnpm - Fast, disk space efficient package manager', url: 'https://pnpm.io', domain: 'pnpm.io', favicon: 'https://pnpm.io/favicon.ico', browserGroupId: 1, browserGroupTitle: '工具链', browserGroupColor: 'green' },
      { title: 'Vite | Next Generation Frontend Tooling', url: 'https://vitejs.dev', domain: 'vitejs.dev', favicon: 'https://vitejs.dev/favicon.svg', browserGroupId: 1, browserGroupTitle: '工具链', browserGroupColor: 'green' },
      { title: 'ESLint - Pluggable JavaScript Linter', url: 'https://eslint.org', domain: 'eslint.org', favicon: 'https://eslint.org/favicon.ico', browserGroupId: 1, browserGroupTitle: '工具链', browserGroupColor: 'green' },
    ],
  },
  // ── 2. personal · 2 个浏览器组 · 4 标签 ──
  {
    sourceBrowser: 'edge',
    categoryId: 'personal',
    isFavorite: true,
    hoursAgo: 6,
    tabs: [
      { title: 'Vue.js - The Progressive JavaScript Framework', url: 'https://vuejs.org', domain: 'vuejs.org', favicon: 'https://vuejs.org/logo.svg', browserGroupId: 0, browserGroupTitle: '学习参考', browserGroupColor: 'purple' },
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico', browserGroupId: 0, browserGroupTitle: '学习参考', browserGroupColor: 'purple' },
      { title: 'Stack Overflow - Where Developers Learn', url: 'https://stackoverflow.com', domain: 'stackoverflow.com', favicon: 'https://stackoverflow.com/favicon.ico', browserGroupId: 1, browserGroupTitle: '问答社区', browserGroupColor: 'yellow' },
      { title: 'CSS: Cascading Style Sheets | MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico', browserGroupId: 1, browserGroupTitle: '问答社区', browserGroupColor: 'yellow' },
    ],
  },
  // ── 3. study · 1 个折叠的浏览器组 + 无组 · 5 标签 ──
  {
    sourceBrowser: 'firefox',
    categoryId: 'study',
    isFavorite: false,
    hoursAgo: 12,
    tabs: [
      { title: 'React 官方文档 - 学习 React', url: 'https://react.dev', domain: 'react.dev', favicon: 'https://react.dev/favicon.ico', browserGroupId: 0, browserGroupTitle: 'React 生态', browserGroupColor: 'cyan', browserGroupCollapsed: true },
      { title: 'Tailwind CSS - Rapidly build modern websites', url: 'https://tailwindcss.com', domain: 'tailwindcss.com', favicon: 'https://tailwindcss.com/favicon.ico', browserGroupId: 0, browserGroupTitle: 'React 生态', browserGroupColor: 'cyan', browserGroupCollapsed: true },
      { title: 'Next.js by Vercel - The React Framework', url: 'https://nextjs.org', domain: 'nextjs.org', favicon: 'https://nextjs.org/favicon.ico', browserGroupId: 0, browserGroupTitle: 'React 生态', browserGroupColor: 'cyan', browserGroupCollapsed: true },
      { title: 'Node.js — Run JavaScript Everywhere', url: 'https://nodejs.org', domain: 'nodejs.org', favicon: 'https://nodejs.org/favicon.ico' },
      { title: 'NPM - The Node Package Manager', url: 'https://www.npmjs.com', domain: 'npmjs.com', favicon: 'https://www.npmjs.com/favicon.ico' },
    ],
  },
  // ── 4. work · 1 个浏览器组 + 无组 · 5 标签 ──
  {
    sourceBrowser: 'chrome',
    categoryId: 'work',
    isFavorite: false,
    hoursAgo: 25,
    tabs: [
      { title: 'Docker Hub Container Image Library', url: 'https://hub.docker.com', domain: 'hub.docker.com', favicon: 'https://hub.docker.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '云基础设施', browserGroupColor: 'orange' },
      { title: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs', domain: 'kubernetes.io', favicon: 'https://kubernetes.io/favicon.ico', browserGroupId: 0, browserGroupTitle: '云基础设施', browserGroupColor: 'orange' },
      { title: 'Terraform by HashiCorp', url: 'https://www.terraform.io', domain: 'terraform.io', favicon: 'https://www.terraform.io/favicon.ico', browserGroupId: 0, browserGroupTitle: '云基础设施', browserGroupColor: 'orange' },
      { title: 'AWS Management Console', url: 'https://aws.amazon.com/console', domain: 'aws.amazon.com', favicon: 'https://aws.amazon.com/favicon.ico' },
      { title: 'Prisma ORM - Next-generation Node.js ORM', url: 'https://www.prisma.io', domain: 'prisma.io', favicon: 'https://www.prisma.io/favicon.ico' },
    ],
  },
  // ── 5. personal · 1 个浏览器组 + 无组 · 4 标签 ──
  {
    sourceBrowser: 'edge',
    categoryId: 'personal',
    isFavorite: false,
    hoursAgo: 30,
    tabs: [
      { title: 'Stripe Docs - API Reference', url: 'https://docs.stripe.com', domain: 'stripe.com', favicon: 'https://stripe.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '效率工具', browserGroupColor: 'pink' },
      { title: 'Notion – Your wiki, docs & projects together', url: 'https://www.notion.so', domain: 'notion.so', favicon: 'https://www.notion.so/favicon.ico', browserGroupId: 0, browserGroupTitle: '效率工具', browserGroupColor: 'pink' },
      { title: 'Figma: The Collaborative Interface Design Tool', url: 'https://www.figma.com', domain: 'figma.com', favicon: 'https://www.figma.com/favicon.ico' },
      { title: 'Linear – The issue tracking tool you\'ll enjoy', url: 'https://linear.app', domain: 'linear.app', favicon: 'https://linear.app/favicon.ico' },
    ],
  },
  // ── 6. work · 3 个浏览器组 · 8 标签（大组多组场景） ──
  {
    sourceBrowser: 'chrome',
    categoryId: 'work',
    isFavorite: true,
    hoursAgo: 3,
    tabs: [
      { title: 'Supabase | The Open Source Firebase Alternative', url: 'https://supabase.com', domain: 'supabase.com', favicon: 'https://supabase.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '后端服务', browserGroupColor: 'green' },
      { title: 'Vercel: Develop. Preview. Ship.', url: 'https://vercel.com', domain: 'vercel.com', favicon: 'https://vercel.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '后端服务', browserGroupColor: 'green' },
      { title: 'PlanetScale: The MySQL-compatible serverless database', url: 'https://planetscale.com', domain: 'planetscale.com', favicon: 'https://planetscale.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '后端服务', browserGroupColor: 'green' },
      { title: 'Zustand Documentation', url: 'https://docs.pmnd.rs/zustand', domain: 'pmnd.rs', favicon: 'https://pmnd.rs/favicon.ico', browserGroupId: 1, browserGroupTitle: '状态管理', browserGroupColor: 'red' },
      { title: 'TanStack Query | React Query', url: 'https://tanstack.com/query', domain: 'tanstack.com', favicon: 'https://tanstack.com/favicon.ico', browserGroupId: 1, browserGroupTitle: '状态管理', browserGroupColor: 'red' },
      { title: 'Pinia | The intuitive store for Vue.js', url: 'https://pinia.vuejs.org', domain: 'pinia.vuejs.org', favicon: 'https://pinia.vuejs.org/favicon.ico', browserGroupId: 1, browserGroupTitle: '状态管理', browserGroupColor: 'red' },
      { title: 'Playwright - Fast and reliable end-to-end testing', url: 'https://playwright.dev', domain: 'playwright.dev', favicon: 'https://playwright.dev/favicon.ico', browserGroupId: 2, browserGroupTitle: '', browserGroupColor: 'blue', browserGroupCollapsed: true },
      { title: 'Vitest | Next Generation Testing Framework', url: 'https://vitest.dev', domain: 'vitest.dev', favicon: 'https://vitest.dev/favicon.svg', browserGroupId: 2, browserGroupTitle: '测试', browserGroupColor: 'blue', browserGroupCollapsed: true },
    ],
  },
  // ── 7. personal · 2 个浏览器组 · 7 标签 ──
  {
    sourceBrowser: 'edge',
    categoryId: 'personal',
    isFavorite: false,
    hoursAgo: 8,
    tabs: [
      { title: 'YouTube', url: 'https://www.youtube.com', domain: 'youtube.com', favicon: 'https://www.youtube.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '影音娱乐', browserGroupColor: 'red' },
      { title: 'Spotify - Web Player', url: 'https://open.spotify.com', domain: 'spotify.com', favicon: 'https://open.spotify.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '影音娱乐', browserGroupColor: 'red' },
      { title: 'Bilibili - 哔哩哔哩弹幕视频网', url: 'https://www.bilibili.com', domain: 'bilibili.com', favicon: 'https://www.bilibili.com/favicon.ico', browserGroupId: 0, browserGroupTitle: '影音娱乐', browserGroupColor: 'red' },
      { title: 'Twitter / X', url: 'https://x.com', domain: 'x.com', favicon: 'https://x.com/favicon.ico', browserGroupId: 1, browserGroupTitle: '社交媒体', browserGroupColor: 'cyan' },
      { title: 'Reddit - Dive into anything', url: 'https://www.reddit.com', domain: 'reddit.com', favicon: 'https://www.reddit.com/favicon.ico', browserGroupId: 1, browserGroupTitle: '社交媒体', browserGroupColor: 'cyan' },
      { title: 'Hacker News', url: 'https://news.ycombinator.com', domain: 'news.ycombinator.com', favicon: 'https://news.ycombinator.com/favicon.ico', browserGroupId: 1, browserGroupTitle: '社交媒体', browserGroupColor: 'cyan' },
      { title: '豆瓣 douban', url: 'https://www.douban.com', domain: 'douban.com', favicon: 'https://www.douban.com/favicon.ico' },
    ],
  },
  // ── 8. study · 纯无组 · 5 标签（验证无浏览器组场景） ──
  {
    sourceBrowser: 'chrome',
    categoryId: 'study',
    isFavorite: false,
    hoursAgo: 20,
    tabs: [
      { title: 'Rust Programming Language', url: 'https://www.rust-lang.org', domain: 'rust-lang.org', favicon: 'https://www.rust-lang.org/favicon.ico' },
      { title: 'The Go Programming Language', url: 'https://go.dev', domain: 'go.dev', favicon: 'https://go.dev/favicon.ico' },
      { title: 'Python.org', url: 'https://www.python.org', domain: 'python.org', favicon: 'https://www.python.org/favicon.ico' },
      { title: 'The Swift Programming Language', url: 'https://www.swift.org', domain: 'swift.org', favicon: 'https://www.swift.org/favicon.ico' },
      { title: 'Deno — A modern runtime for JavaScript and TypeScript', url: 'https://deno.com', domain: 'deno.com', favicon: 'https://deno.com/favicon.ico' },
    ],
  },
  // ── 9. work · 1 个无名称的浏览器组（仅颜色） · 4 标签 ──
  {
    sourceBrowser: 'chrome',
    categoryId: 'work',
    isFavorite: false,
    hoursAgo: 40,
    tabs: [
      { title: 'Grafana: The open observability platform', url: 'https://grafana.com', domain: 'grafana.com', favicon: 'https://grafana.com/favicon.ico', browserGroupId: 0, browserGroupTitle: null, browserGroupColor: 'purple' },
      { title: 'Datadog: Cloud Monitoring as a Service', url: 'https://www.datadoghq.com', domain: 'datadoghq.com', favicon: 'https://www.datadoghq.com/favicon.ico', browserGroupId: 0, browserGroupTitle: null, browserGroupColor: 'purple' },
      { title: 'Sentry: Application Performance Monitoring', url: 'https://sentry.io', domain: 'sentry.io', favicon: 'https://sentry.io/favicon.ico', browserGroupId: 0, browserGroupTitle: null, browserGroupColor: 'purple' },
      { title: 'PostHog - Open-source product analytics', url: 'https://posthog.com', domain: 'posthog.com', favicon: 'https://posthog.com/favicon.ico', browserGroupId: 0, browserGroupTitle: null, browserGroupColor: 'purple' },
    ],
  },
]

export async function seedMockData() {
  const count = await db.tabGroups.count()
  if (count > 0) return

  // 补齐演示所需的空间（只补缺失的，不覆盖已有分类）。
  const existingIds = new Set((await db.categories.toArray()).map((c) => c.id))
  const missing = DEMO_CATEGORIES.filter((c) => !existingIds.has(c.id))
  if (missing.length > 0) {
    const seededAt = Date.now()
    await db.categories.bulkAdd(
      missing.map((c) => ({ ...c, createdAt: seededAt, updatedAt: seededAt, deletedAt: null }))
    )
  }

  const now = Date.now()

  for (const mock of MOCK_GROUPS) {
    const createdAt = now - mock.hoursAgo * 60 * 60 * 1000
    const groupId = crypto.randomUUID()

    const group: TabGroup = {
      id: groupId,
      categoryId: mock.categoryId,
      isFavorite: mock.isFavorite,
      sourceBrowser: mock.sourceBrowser,
      tabOrder: [],
      createdAt,
      updatedAt: createdAt,
      deletedAt: null,
    }

    const tabRecords: Tab[] = mock.tabs.map((t, idx) => {
      const tabId = crypto.randomUUID()
      group.tabOrder.push(tabId)
      return {
        id: tabId,
        groupId,
        categoryId: mock.categoryId,
        ...t,
        sortOrder: idx,
        browserGroupId: t.browserGroupId ?? -1,
        browserGroupTitle: t.browserGroupTitle ?? null,
        browserGroupColor: t.browserGroupColor ?? null,
        browserGroupCollapsed: t.browserGroupCollapsed ?? null,
        createdAt,
        updatedAt: createdAt,
        deletedAt: null,
      }
    })

    await db.transaction('rw', [db.tabGroups, db.tabs], async () => {
      await db.tabGroups.add(group)
      await db.tabs.bulkAdd(tabRecords)
    })
  }

  console.log('[HubTab] seed done:', MOCK_GROUPS.length, 'groups inserted')
}

declare global {
  interface Window {
    __seed__?: () => Promise<void>
  }
}

window.__seed__ = seedMockData
