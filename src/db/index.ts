import Dexie, { type Table } from 'dexie'
import { v4 as uuid } from 'uuid'
import type { Bean } from '../types/bean'
import type { Shot } from '../types/shot'
import {
  createCloudBean,
  createCloudShot,
  getCloudSyncData,
  removeCloudBean,
  removeCloudShot,
  updateCloudShot,
} from '../lib/cloudApi'

const LAST_BEAN_KEY = 'lastBeanId'
let cloudSyncEnabled = false

class CoffeeDB extends Dexie {
  beans!: Table<Bean>
  shots!: Table<Shot>

  constructor() {
    super('CoffeeTracker')
    this.version(1).stores({
      beans: 'id, origin, roastLevel, createdAt',
      shots: 'id, beanId, createdAt, rating',
    })
    this.version(2).stores({
      beans: 'id, origin, roastLevel, createdAt',
      shots: 'id, beanId, createdAt, rating',
    })
  }
}

export const db = new CoffeeDB()

export function setCloudSyncEnabled(enabled: boolean): void {
  cloudSyncEnabled = enabled
}

export function isCloudSyncEnabled(): boolean {
  return cloudSyncEnabled
}

export async function syncFromCloud(): Promise<void> {
  const data = await getCloudSyncData()
  await db.transaction('rw', db.beans, db.shots, async () => {
    await db.beans.clear()
    await db.shots.clear()
    if (data.beans.length > 0) await db.beans.bulkAdd(data.beans)
    if (data.shots.length > 0) await db.shots.bulkAdd(data.shots)
  })
}

export async function clearLocalData(): Promise<void> {
  await db.transaction('rw', db.beans, db.shots, async () => {
    await db.beans.clear()
    await db.shots.clear()
  })
  localStorage.removeItem(LAST_BEAN_KEY)
}

export async function addBean(data: Omit<Bean, 'id' | 'createdAt'>): Promise<Bean> {
  const bean: Bean = {
    ...data,
    id: uuid(),
    createdAt: new Date().toISOString(),
  }

  if (cloudSyncEnabled) {
    await createCloudBean(bean)
  }

  await db.beans.add(bean)
  return bean
}

export async function deleteBean(id: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const shotCount = await db.shots.where('beanId').equals(id).count()
  if (shotCount > 0) {
    return {
      ok: false,
      reason: 'This bean has logged shots — delete those first',
    }
  }

  if (cloudSyncEnabled) {
    const remote = await removeCloudBean(id)
    if (!remote.ok) return remote
  }

  await db.beans.delete(id)
  if (getLastBeanId() === id) {
    localStorage.removeItem(LAST_BEAN_KEY)
  }
  return { ok: true }
}

export async function addShot(data: Omit<Shot, 'id' | 'createdAt'>): Promise<Shot> {
  const shot: Shot = {
    ...data,
    id: uuid(),
    createdAt: new Date().toISOString(),
  }

  if (cloudSyncEnabled) {
    await createCloudShot(shot)
  }

  await db.shots.add(shot)
  setLastBeanId(data.beanId)
  return shot
}

export async function updateShot(id: string, data: Partial<Omit<Shot, 'id' | 'createdAt'>>): Promise<Shot> {
  const existing = await db.shots.get(id)
  if (!existing) throw new Error('Shot not found')

  const updated: Shot = { ...existing, ...data }

  if (cloudSyncEnabled) {
    await updateCloudShot(updated)
  }

  await db.shots.put(updated)
  if (data.beanId) setLastBeanId(data.beanId)
  return updated
}

export async function deleteShot(id: string): Promise<void> {
  if (cloudSyncEnabled) {
    await removeCloudShot(id)
  }
  await db.shots.delete(id)
}

export function getLastBeanId(): string | null {
  return localStorage.getItem(LAST_BEAN_KEY)
}

export function setLastBeanId(id: string): void {
  localStorage.setItem(LAST_BEAN_KEY, id)
}
