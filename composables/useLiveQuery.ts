import { shallowRef, type ShallowRef } from 'vue'
import { liveQuery } from 'dexie'

export function useLiveQuery<T>(querier: () => Promise<T> | T): ShallowRef<T> {
  const data = shallowRef<T>([] as unknown as T)
  const observable = liveQuery(querier)
  observable.subscribe({
    next: (val: T) => {
      data.value = val
    },
    error: (err: unknown) => {
      console.error('liveQuery error:', err)
    },
  })
  return data
}
