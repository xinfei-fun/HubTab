import { useDb } from './useDb'
import type { Tab, TabGroup } from '@/types'

const db = useDb()

const MOCK_GROUPS: { sourceBrowser: string; categoryId: string; isFavorite: boolean; hoursAgo: number; tabs: { title: string; url: string; domain: string; favicon: string }[] }[] = [
  {
    sourceBrowser: 'chrome',
    categoryId: 'work',
    isFavorite: false,
    hoursAgo: 2,
    tabs: [
      { title: 'GitHub', url: 'https://github.com', domain: 'github.com', favicon: 'https://github.com/favicon.ico' },
      { title: 'WXT - Next-gen Web Extension Framework', url: 'https://wxt.dev', domain: 'wxt.dev', favicon: 'https://wxt.dev/favicon.svg' },
      { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook', domain: 'typescriptlang.org', favicon: 'https://www.typescriptlang.org/favicon.ico' },
      { title: 'pnpm - Fast, disk space efficient package manager', url: 'https://pnpm.io', domain: 'pnpm.io', favicon: 'https://pnpm.io/favicon.ico' },
      { title: 'Vite | Next Generation Frontend Tooling', url: 'https://vitejs.dev', domain: 'vitejs.dev', favicon: 'https://vitejs.dev/favicon.svg' },
      { title: 'ESLint - Pluggable JavaScript Linter', url: 'https://eslint.org', domain: 'eslint.org', favicon: 'https://eslint.org/favicon.ico' },
    ],
  },
  {
    sourceBrowser: 'edge',
    categoryId: 'personal',
    isFavorite: true,
    hoursAgo: 6,
    tabs: [
      { title: 'Vue.js - The Progressive JavaScript Framework', url: 'https://vuejs.org', domain: 'vuejs.org', favicon: 'https://vuejs.org/logo.svg' },
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico' },
      { title: 'Stack Overflow - Where Developers Learn', url: 'https://stackoverflow.com', domain: 'stackoverflow.com', favicon: 'https://stackoverflow.com/favicon.ico' },
      { title: 'CSS: Cascading Style Sheets | MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', domain: 'developer.mozilla.org', favicon: 'https://developer.mozilla.org/favicon.ico' },
    ],
  },
  {
    sourceBrowser: 'firefox',
    categoryId: 'study',
    isFavorite: false,
    hoursAgo: 12,
    tabs: [
      { title: 'React 官方文档 - 学习 React', url: 'https://react.dev', domain: 'react.dev', favicon: 'https://react.dev/favicon.ico' },
      { title: 'Tailwind CSS - Rapidly build modern websites', url: 'https://tailwindcss.com', domain: 'tailwindcss.com', favicon: 'https://tailwindcss.com/favicon.ico' },
      { title: 'Node.js — Run JavaScript Everywhere', url: 'https://nodejs.org', domain: 'nodejs.org', favicon: 'https://nodejs.org/favicon.ico' },
      { title: 'Next.js by Vercel - The React Framework', url: 'https://nextjs.org', domain: 'nextjs.org', favicon: 'https://nextjs.org/favicon.ico' },
      { title: 'NPM - The Node Package Manager', url: 'https://www.npmjs.com', domain: 'npmjs.com', favicon: 'https://www.npmjs.com/favicon.ico' },
    ],
  },
  {
    sourceBrowser: 'chrome',
    categoryId: 'work',
    isFavorite: false,
    hoursAgo: 25,
    tabs: [
      { title: 'Docker Hub Container Image Library', url: 'https://hub.docker.com', domain: 'hub.docker.com', favicon: 'https://hub.docker.com/favicon.ico' },
      { title: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs', domain: 'kubernetes.io', favicon: 'https://kubernetes.io/favicon.ico' },
      { title: 'AWS Management Console', url: 'https://aws.amazon.com/console', domain: 'aws.amazon.com', favicon: 'https://aws.amazon.com/favicon.ico' },
      { title: 'Terraform by HashiCorp', url: 'https://www.terraform.io', domain: 'terraform.io', favicon: 'https://www.terraform.io/favicon.ico' },
      { title: 'Prisma ORM - Next-generation Node.js ORM', url: 'https://www.prisma.io', domain: 'prisma.io', favicon: 'https://www.prisma.io/favicon.ico' },
    ],
  },
  {
    sourceBrowser: 'edge',
    categoryId: 'personal',
    isFavorite: false,
    hoursAgo: 30,
    tabs: [
      { title: 'Stripe Docs - API Reference', url: 'https://docs.stripe.com', domain: 'stripe.com', favicon: 'https://stripe.com/favicon.ico' },
      { title: 'Figma: The Collaborative Interface Design Tool', url: 'https://www.figma.com', domain: 'figma.com', favicon: 'https://www.figma.com/favicon.ico' },
      { title: 'Notion – Your wiki, docs & projects together', url: 'https://www.notion.so', domain: 'notion.so', favicon: 'https://www.notion.so/favicon.ico' },
      { title: 'Linear – The issue tracking tool you\'ll enjoy', url: 'https://linear.app', domain: 'linear.app', favicon: 'https://linear.app/favicon.ico' },
    ],
  },
]

export async function seedMockData() {
  const count = await db.tabGroups.count()
  if (count > 0) return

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
