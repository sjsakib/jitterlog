import type { Bean } from '../types/bean'
import type { Grinder } from '../types/grinder'
import type { Machine } from '../types/machine'
import type { Shot } from '../types/shot'

export interface AuthUser {
  id: string
  username: string
}

export interface CloudSyncData {
  beans: Bean[]
  grinders: Grinder[]
  machines: Machine[]
  shots: Shot[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error ?? 'Request failed')
  }

  return data as T
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const data = await request<{ user: AuthUser | null }>('/api/auth/me')
  return data.user
}

export async function logoutCloud(): Promise<void> {
  await request('/api/auth/logout', { method: 'POST' })
}

export async function getCloudSyncData(): Promise<CloudSyncData> {
  return request('/api/data/sync')
}

export async function createCloudBean(bean: Bean): Promise<void> {
  await request('/api/beans', {
    method: 'POST',
    body: JSON.stringify(bean),
  })
}

export async function removeCloudBean(id: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  try {
    await request(`/api/beans/${id}`, { method: 'DELETE' })
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: (error as Error).message }
  }
}

export async function createCloudGrinder(grinder: Grinder): Promise<void> {
  await request('/api/grinders', {
    method: 'POST',
    body: JSON.stringify(grinder),
  })
}

export async function removeCloudGrinder(
  id: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  try {
    await request(`/api/grinders/${id}`, { method: 'DELETE' })
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: (error as Error).message }
  }
}

export async function createCloudMachine(machine: Machine): Promise<void> {
  await request('/api/machines', {
    method: 'POST',
    body: JSON.stringify(machine),
  })
}

export async function removeCloudMachine(
  id: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  try {
    await request(`/api/machines/${id}`, { method: 'DELETE' })
    return { ok: true }
  } catch (error) {
    return { ok: false, reason: (error as Error).message }
  }
}

export async function createCloudShot(shot: Shot): Promise<void> {
  await request('/api/shots', {
    method: 'POST',
    body: JSON.stringify(shot),
  })
}

export async function updateCloudShot(shot: Shot): Promise<void> {
  await request(`/api/shots/${shot.id}`, {
    method: 'PUT',
    body: JSON.stringify(shot),
  })
}

export async function removeCloudShot(id: string): Promise<void> {
  await request(`/api/shots/${id}`, { method: 'DELETE' })
}
