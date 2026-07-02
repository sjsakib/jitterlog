import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export function useBeans() {
  return useLiveQuery(() => db.beans.orderBy('createdAt').reverse().toArray(), [])
}

export function useBean(id: string | undefined) {
  return useLiveQuery(
    () => (id ? db.beans.get(id) : undefined),
    [id],
  )
}
