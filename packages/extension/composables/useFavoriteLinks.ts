import { computed } from 'vue'
import { useDb } from './useDb'
import { useLiveQuery } from './useLiveQuery'
import type { SavedLink } from '@/types'

const db = useDb()
const favoriteLinks = useLiveQuery(() => db.favoriteLinks.orderBy('savedAt').reverse().toArray())
const favoriteUrls = computed(() => new Set(favoriteLinks.value.map(link => link.url)))

async function setFavorite(link: SavedLink, favorite: boolean) {
  if (!favorite) {
    await db.favoriteLinks.delete(link.url)
    return
  }
  await db.transaction('rw', db.favoriteLinks, async () => {
    if (await db.favoriteLinks.get(link.url)) return
    const { url, title, domain, favicon } = link
    await db.favoriteLinks.add({ url, title: title || domain || url, domain, favicon, savedAt: Date.now() })
  })
}

export function useFavoriteLinks() {
  return { favoriteLinks, favoriteUrls, setFavorite }
}
