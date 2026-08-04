import type { Bean } from '../types/bean'
import type { Shot } from '../types/shot'

export interface AuthUser {
  id: string
  username: string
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

export async function getCloudSyncData(): Promise<{ beans: Bean[]; shots: Shot[] }> {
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
