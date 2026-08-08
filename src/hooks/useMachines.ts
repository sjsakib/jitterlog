import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export function useMachines() {
  return useLiveQuery(() => db.machines.orderBy('createdAt').reverse().toArray(), [])
}

export function useMachine(id: string | undefined) {
  return useLiveQuery(
    () => (id ? db.machines.get(id) : undefined),
    [id],
  )
}
