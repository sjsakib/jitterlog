import Dexie, { type Table } from 'dexie'
import { v4 as uuid } from 'uuid'
import type { Bean } from '../types/bean'
import type { Grinder } from '../types/grinder'
import type { Machine } from '../types/machine'
import type { Shot } from '../types/shot'
import {
  createCloudBean,
  createCloudGrinder,
  createCloudMachine,
  createCloudShot,
  getCloudSyncData,
  removeCloudBean,
  removeCloudGrinder,
  removeCloudMachine,
  removeCloudShot,
  updateCloudShot,
} from '../lib/cloudApi'

const LAST_BEAN_KEY = 'lastBeanId'
const LAST_GRINDER_KEY = 'lastGrinderId'
const LAST_MACHINE_KEY = 'lastMachineId'
let cloudSyncEnabled = false

class CoffeeDB extends Dexie {
  beans!: Table<Bean>
  grinders!: Table<Grinder>
  machines!: Table<Machine>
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
    this.version(3).stores({
      beans: 'id, origin, roastLevel, createdAt',
      grinders: 'id, name, createdAt',
      machines: 'id, name, createdAt',
      shots: 'id, beanId, grinderId, machineId, createdAt, rating',
    }).upgrade(async (tx) => {
      await tx.table('shots').toCollection().modify((shot: Record<string, unknown>) => {
        if (shot.temperatureCelsius != null) {
          shot.temperature = String(shot.temperatureCelsius)
          delete shot.temperatureCelsius
        }
        delete shot.grinder
        delete shot.machine
      })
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
  await db.transaction('rw', db.beans, db.grinders, db.machines, db.shots, async () => {
    await db.beans.clear()
    await db.grinders.clear()
    await db.machines.clear()
    await db.shots.clear()
    if (data.beans.length > 0) await db.beans.bulkAdd(data.beans)
    if (data.grinders.length > 0) await db.grinders.bulkAdd(data.grinders)
    if (data.machines.length > 0) await db.machines.bulkAdd(data.machines)
    if (data.shots.length > 0) await db.shots.bulkAdd(data.shots)
  })
}

export async function clearLocalData(): Promise<void> {
  await db.transaction('rw', db.beans, db.grinders, db.machines, db.shots, async () => {
    await db.beans.clear()
    await db.grinders.clear()
    await db.machines.clear()
    await db.shots.clear()
  })
  localStorage.removeItem(LAST_BEAN_KEY)
  localStorage.removeItem(LAST_GRINDER_KEY)
  localStorage.removeItem(LAST_MACHINE_KEY)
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

export async function addGrinder(data: Omit<Grinder, 'id' | 'createdAt'>): Promise<Grinder> {
  const grinder: Grinder = {
    ...data,
    id: uuid(),
    createdAt: new Date().toISOString(),
  }

  if (cloudSyncEnabled) {
    await createCloudGrinder(grinder)
  }

  await db.grinders.add(grinder)
  return grinder
}

export async function deleteGrinder(
  id: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const shotCount = await db.shots.where('grinderId').equals(id).count()
  if (shotCount > 0) {
    return {
      ok: false,
      reason: 'This grinder has logged shots — delete those first',
    }
  }

  if (cloudSyncEnabled) {
    const remote = await removeCloudGrinder(id)
    if (!remote.ok) return remote
  }

  await db.grinders.delete(id)
  if (getLastGrinderId() === id) {
    localStorage.removeItem(LAST_GRINDER_KEY)
  }
  return { ok: true }
}

export async function addMachine(data: Omit<Machine, 'id' | 'createdAt'>): Promise<Machine> {
  const machine: Machine = {
    ...data,
    id: uuid(),
    createdAt: new Date().toISOString(),
  }

  if (cloudSyncEnabled) {
    await createCloudMachine(machine)
  }

  await db.machines.add(machine)
  return machine
}

export async function deleteMachine(
  id: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const shotCount = await db.shots.where('machineId').equals(id).count()
  if (shotCount > 0) {
    return {
      ok: false,
      reason: 'This machine has logged shots — delete those first',
    }
  }

  if (cloudSyncEnabled) {
    const remote = await removeCloudMachine(id)
    if (!remote.ok) return remote
  }

  await db.machines.delete(id)
  if (getLastMachineId() === id) {
    localStorage.removeItem(LAST_MACHINE_KEY)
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
  if (data.grinderId) setLastGrinderId(data.grinderId)
  if (data.machineId) setLastMachineId(data.machineId)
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
  if (data.grinderId) setLastGrinderId(data.grinderId)
  if (data.machineId) setLastMachineId(data.machineId)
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

export function getLastGrinderId(): string | null {
  return localStorage.getItem(LAST_GRINDER_KEY)
}

export function setLastGrinderId(id: string): void {
  localStorage.setItem(LAST_GRINDER_KEY, id)
}

export function getLastMachineId(): string | null {
  return localStorage.getItem(LAST_MACHINE_KEY)
}

export function setLastMachineId(id: string): void {
  localStorage.setItem(LAST_MACHINE_KEY, id)
}
