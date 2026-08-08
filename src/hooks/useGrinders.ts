import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export function useGrinders() {
  return useLiveQuery(() => db.grinders.orderBy('createdAt').reverse().toArray(), [])
}

export function useGrinder(id: string | undefined) {
  return useLiveQuery(
    () => (id ? db.grinders.get(id) : undefined),
    [id],
  )
}
