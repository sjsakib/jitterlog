import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export function useShots() {
  return useLiveQuery(() => db.shots.orderBy('createdAt').reverse().toArray(), [])
}

export function useLatestShot() {
  return useLiveQuery(() => db.shots.orderBy('createdAt').reverse().first(), [])
}
