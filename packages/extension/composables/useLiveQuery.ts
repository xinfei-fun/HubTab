import { shallowRef, type ShallowRef } from 'vue'
import { liveQuery } from 'dexie'

export function useLiveQuery<T>(querier: () => Promise<T> | T, initial: T = [] as unknown as T): ShallowRef<T> {
  const data = shallowRef<T>(initial)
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
