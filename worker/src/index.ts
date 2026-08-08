import { Hono, type Context } from 'hono'
import { cors } from 'hono/cors'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server'
import type {
  AuthenticatorTransportFuture,
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from '@simplewebauthn/server'

type Bindings = {
  DB: D1Database
  ASSETS: Fetcher
  RP_ID: string
  RP_NAME: string
}

type Vars = {
  userId: string
}

type BeanRow = {
  id: string
  origin: string
  blend: string
  roast_level: string
  created_at: string
}

type GrinderRow = {
  id: string
  name: string
  brand: string | null
  created_at: string
}

type MachineRow = {
  id: string
  name: string
  brand: string | null
  temperature_mode: string
  created_at: string
}

type ShotRow = {
  id: string
  bean_id: string
  dose_grams: number
  grind_clicks: number
  shot_time_sec: number
  output_grams: number
  rating: number
  notes: string | null
  grinder_id: string | null
  machine_id: string | null
  temperature: string | null
  created_at: string
}

const app = new Hono<{ Bindings: Bindings; Variables: Vars }>()
const SESSION_COOKIE = 'coffee_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30
const encoder = new TextEncoder()

app.use('/api/*', async (c, next) => {
  const requestOrigin = c.req.header('Origin') ?? new URL(c.req.url).origin
  await cors({
    origin: requestOrigin,
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  })(c, next)
})

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/auth/register/options', async (c) => {
  const { username } = await c.req.json<{ username?: string }>()
  if (!username?.trim()) return c.json({ error: 'Username required' }, 400)

  const user = await upsertUser(c.env.DB, username.trim())
  const existingCreds = await getUserCredentials(c.env.DB, user.id)

  const options = await generateRegistrationOptions({
    rpID: c.env.RP_ID,
    rpName: c.env.RP_NAME,
    userName: user.username,
    userDisplayName: user.username,
    userID: encoder.encode(user.id),
    authenticatorSelection: {
      residentKey: 'preferred',
      userVerification: 'preferred',
    },
    attestationType: 'none',
    excludeCredentials: existingCreds.map((cred) => ({
      id: cred.id,
      transports: (cred.transports ?? []) as AuthenticatorTransportFuture[],
    })),
  })

  await storeChallenge(c.env.DB, user.id, options.challenge, 'register')
  return c.json(options)
})

app.post('/api/auth/register/verify', async (c) => {
  const body = await c.req.json<{ username?: string; response?: RegistrationResponseJSON }>()
  if (!body.username || !body.response) return c.json({ error: 'Bad request' }, 400)

  const user = await getUserByUsername(c.env.DB, body.username)
  if (!user) return c.json({ error: 'User not found' }, 404)

  const expectedChallenge = await getChallenge(c.env.DB, user.id, 'register')
  if (!expectedChallenge) return c.json({ error: 'Challenge expired' }, 400)

  const verification = await verifyRegistrationResponse({
    response: body.response,
    expectedChallenge,
    expectedOrigin: getExpectedOrigin(c),
    expectedRPID: c.env.RP_ID,
    requireUserVerification: false,
  })

  if (!verification.verified || !verification.registrationInfo) {
    return c.json({ verified: false }, 400)
  }

  await c.env.DB
    .prepare(
      `INSERT INTO passkey_credentials (id, user_id, public_key, counter, transports, device_type, backed_up)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(id) DO UPDATE SET counter=excluded.counter, public_key=excluded.public_key`,
    )
    .bind(
      verification.registrationInfo.credential.id,
      user.id,
      uint8ToBase64(verification.registrationInfo.credential.publicKey),
      verification.registrationInfo.credential.counter,
      JSON.stringify(body.response.response.transports ?? []),
      verification.registrationInfo.credentialDeviceType,
      verification.registrationInfo.credentialBackedUp ? 1 : 0,
    )
    .run()

  await deleteChallenge(c.env.DB, user.id)
  const token = await createSession(c.env.DB, user.id)
  setAuthCookie(c, token)
  return c.json({ verified: true, user: { username: user.username } })
})

app.post('/api/auth/login/options', async (c) => {
  const { username } = await c.req.json<{ username?: string }>()
  if (!username?.trim()) return c.json({ error: 'Username required' }, 400)

  const user = await getUserByUsername(c.env.DB, username.trim())
  if (!user) return c.json({ error: 'User not found' }, 404)

  const creds = await getUserCredentials(c.env.DB, user.id)
  if (creds.length === 0) return c.json({ error: 'No passkey registered' }, 400)

  const options = await generateAuthenticationOptions({
    rpID: c.env.RP_ID,
    userVerification: 'preferred',
    allowCredentials: creds.map((cred) => ({
      id: cred.id,
      transports: (cred.transports ?? []) as AuthenticatorTransportFuture[],
    })),
  })

  await storeChallenge(c.env.DB, user.id, options.challenge, 'login')
  return c.json(options)
})

app.post('/api/auth/login/verify', async (c) => {
  const body = await c.req.json<{ username?: string; response?: AuthenticationResponseJSON }>()
  if (!body.username || !body.response) return c.json({ error: 'Bad request' }, 400)

  const user = await getUserByUsername(c.env.DB, body.username)
  if (!user) return c.json({ error: 'User not found' }, 404)

  const challenge = await getChallenge(c.env.DB, user.id, 'login')
  if (!challenge) return c.json({ error: 'Challenge expired' }, 400)

  const cred = await c.env.DB
    .prepare('SELECT * FROM passkey_credentials WHERE id = ?1 AND user_id = ?2')
    .bind(body.response.id, user.id)
    .first<{ id: string; public_key: string; counter: number; transports: string | null }>()

  if (!cred) return c.json({ error: 'Credential not found' }, 404)

  const verification = await verifyAuthenticationResponse({
    response: body.response,
    expectedChallenge: challenge,
    expectedOrigin: getExpectedOrigin(c),
    expectedRPID: c.env.RP_ID,
    credential: {
      id: cred.id,
      publicKey: base64ToBuffer(cred.public_key),
      counter: cred.counter,
      transports: cred.transports ? JSON.parse(cred.transports) : [],
    },
    requireUserVerification: false,
  })

  if (!verification.verified) return c.json({ verified: false }, 400)

  await c.env.DB
    .prepare('UPDATE passkey_credentials SET counter = ?1 WHERE id = ?2')
    .bind(verification.authenticationInfo.newCounter, cred.id)
    .run()

  await deleteChallenge(c.env.DB, user.id)
  const token = await createSession(c.env.DB, user.id)
  setAuthCookie(c, token)
  return c.json({ verified: true, user: { username: user.username } })
})

app.post('/api/auth/logout', async (c) => {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?1').bind(token).run()
  }
  clearAuthCookie(c)
  return c.json({ ok: true })
})

app.use('/api/data/*', requireAuth)
app.use('/api/beans/*', requireAuth)
app.use('/api/grinders/*', requireAuth)
app.use('/api/machines/*', requireAuth)
app.use('/api/shots/*', requireAuth)

app.get('/api/data/sync', async (c) => {
  const userId = c.get('userId')
  const beans = await c.env.DB
    .prepare('SELECT id, origin, blend, roast_level, created_at FROM beans WHERE user_id = ?1 ORDER BY created_at DESC')
    .bind(userId)
    .all<BeanRow>()

  const grinders = await c.env.DB
    .prepare('SELECT id, name, brand, created_at FROM grinders WHERE user_id = ?1 ORDER BY created_at DESC')
    .bind(userId)
    .all<GrinderRow>()

  const machines = await c.env.DB
    .prepare('SELECT id, name, brand, temperature_mode, created_at FROM machines WHERE user_id = ?1 ORDER BY created_at DESC')
    .bind(userId)
    .all<MachineRow>()

  const shots = await c.env.DB
    .prepare('SELECT id, bean_id, dose_grams, grind_clicks, shot_time_sec, output_grams, rating, notes, grinder_id, machine_id, temperature, created_at FROM shots WHERE user_id = ?1 ORDER BY created_at DESC')
    .bind(userId)
    .all<ShotRow>()

  return c.json({
    beans: (beans.results ?? []).map(mapBean),
    grinders: (grinders.results ?? []).map(mapGrinder),
    machines: (machines.results ?? []).map(mapMachine),
    shots: (shots.results ?? []).map(mapShot),
  })
})

app.post('/api/beans', async (c) => {
  const userId = c.get('userId')
  const bean = await c.req.json<{ id: string; origin: string; blend: string; roastLevel: string; createdAt: string }>()

  await c.env.DB
    .prepare('INSERT INTO beans (id, user_id, origin, blend, roast_level, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)')
    .bind(bean.id, userId, bean.origin, bean.blend, bean.roastLevel, bean.createdAt)
    .run()

  return c.json({ ok: true })
})

app.delete('/api/beans/:id', async (c) => {
  const userId = c.get('userId')
  const beanId = c.req.param('id')

  const countResult = await c.env.DB
    .prepare('SELECT COUNT(*) as count FROM shots WHERE user_id = ?1 AND bean_id = ?2')
    .bind(userId, beanId)
    .first<{ count: number }>()

  if ((countResult?.count ?? 0) > 0) {
    return c.json({ ok: false, reason: 'This bean has logged shots — delete those first' }, 400)
  }

  await c.env.DB
    .prepare('DELETE FROM beans WHERE user_id = ?1 AND id = ?2')
    .bind(userId, beanId)
    .run()

  return c.json({ ok: true })
})

app.post('/api/grinders', async (c) => {
  const userId = c.get('userId')
  const grinder = await c.req.json<{ id: string; name: string; brand?: string; createdAt: string }>()

  await c.env.DB
    .prepare('INSERT INTO grinders (id, user_id, name, brand, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
    .bind(grinder.id, userId, grinder.name, grinder.brand ?? null, grinder.createdAt)
    .run()

  return c.json({ ok: true })
})

app.delete('/api/grinders/:id', async (c) => {
  const userId = c.get('userId')
  const grinderId = c.req.param('id')

  const countResult = await c.env.DB
    .prepare('SELECT COUNT(*) as count FROM shots WHERE user_id = ?1 AND grinder_id = ?2')
    .bind(userId, grinderId)
    .first<{ count: number }>()

  if ((countResult?.count ?? 0) > 0) {
    return c.json({ ok: false, reason: 'This grinder has logged shots — delete those first' }, 400)
  }

  await c.env.DB
    .prepare('DELETE FROM grinders WHERE user_id = ?1 AND id = ?2')
    .bind(userId, grinderId)
    .run()

  return c.json({ ok: true })
})

app.post('/api/machines', async (c) => {
  const userId = c.get('userId')
  const machine = await c.req.json<{
    id: string
    name: string
    brand?: string
    temperatureMode: string
    createdAt: string
  }>()

  await c.env.DB
    .prepare(
      'INSERT INTO machines (id, user_id, name, brand, temperature_mode, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)',
    )
    .bind(
      machine.id,
      userId,
      machine.name,
      machine.brand ?? null,
      machine.temperatureMode,
      machine.createdAt,
    )
    .run()

  return c.json({ ok: true })
})

app.delete('/api/machines/:id', async (c) => {
  const userId = c.get('userId')
  const machineId = c.req.param('id')

  const countResult = await c.env.DB
    .prepare('SELECT COUNT(*) as count FROM shots WHERE user_id = ?1 AND machine_id = ?2')
    .bind(userId, machineId)
    .first<{ count: number }>()

  if ((countResult?.count ?? 0) > 0) {
    return c.json({ ok: false, reason: 'This machine has logged shots — delete those first' }, 400)
  }

  await c.env.DB
    .prepare('DELETE FROM machines WHERE user_id = ?1 AND id = ?2')
    .bind(userId, machineId)
    .run()

  return c.json({ ok: true })
})

app.post('/api/shots', async (c) => {
  const userId = c.get('userId')
  const shot = await c.req.json<{
    id: string
    beanId: string
    createdAt: string
    doseGrams: number
    grindClicks: number
    shotTimeSec: number
    outputGrams: number
    rating: number
    notes?: string
    grinderId?: string
    machineId?: string
    temperature?: string
  }>()

  await c.env.DB
    .prepare(
      'INSERT INTO shots (id, user_id, bean_id, dose_grams, grind_clicks, shot_time_sec, output_grams, rating, notes, grinder_id, machine_id, temperature, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)',
    )
    .bind(
      shot.id,
      userId,
      shot.beanId,
      shot.doseGrams,
      shot.grindClicks,
      shot.shotTimeSec,
      shot.outputGrams,
      shot.rating,
      shot.notes ?? null,
      shot.grinderId ?? null,
      shot.machineId ?? null,
      shot.temperature ?? null,
      shot.createdAt,
    )
    .run()

  return c.json({ ok: true })
})

app.put('/api/shots/:id', async (c) => {
  const userId = c.get('userId')
  const shotId = c.req.param('id')
  const shot = await c.req.json<{
    beanId: string
    doseGrams: number
    grindClicks: number
    shotTimeSec: number
    outputGrams: number
    rating: number
    notes?: string
    grinderId?: string
    machineId?: string
    temperature?: string
  }>()

  const result = await c.env.DB
    .prepare(
      `UPDATE shots
       SET bean_id = ?1, dose_grams = ?2, grind_clicks = ?3, shot_time_sec = ?4,
           output_grams = ?5, rating = ?6, notes = ?7, grinder_id = ?8, machine_id = ?9,
           temperature = ?10
       WHERE user_id = ?11 AND id = ?12`,
    )
    .bind(
      shot.beanId,
      shot.doseGrams,
      shot.grindClicks,
      shot.shotTimeSec,
      shot.outputGrams,
      shot.rating,
      shot.notes ?? null,
      shot.grinderId ?? null,
      shot.machineId ?? null,
      shot.temperature ?? null,
      userId,
      shotId,
    )
    .run()

  if ((result.meta.changes ?? 0) === 0) {
    return c.json({ error: 'Shot not found' }, 404)
  }

  return c.json({ ok: true })
})

app.delete('/api/shots/:id', async (c) => {
  const userId = c.get('userId')
  const shotId = c.req.param('id')

  await c.env.DB
    .prepare('DELETE FROM shots WHERE user_id = ?1 AND id = ?2')
    .bind(userId, shotId)
    .run()

  return c.json({ ok: true })
})

app.get('/api/auth/me', async (c) => {
  const token = getCookie(c, SESSION_COOKIE)
  if (!token) return c.json({ user: null })

  const session = await c.env.DB
    .prepare('SELECT sessions.user_id as user_id, users.username as username, sessions.expires_at as expires_at FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token = ?1')
    .bind(token)
    .first<{ user_id: string; username: string; expires_at: string }>()

  if (!session || new Date(session.expires_at).getTime() <= Date.now()) {
    clearAuthCookie(c)
    return c.json({ user: null })
  }

  return c.json({ user: { id: session.user_id, username: session.username } })
})

app.all('*', async (c) => {
  return c.env.ASSETS.fetch(c.req.raw)
})

async function requireAuth(c: Context<{ Bindings: Bindings; Variables: Vars }>, next: () => Promise<void>) {
  const token = getCookie(c, SESSION_COOKIE)
  if (!token) return c.json({ error: 'Unauthorized' }, 401)

  const session = await c.env.DB
    .prepare('SELECT user_id, expires_at FROM sessions WHERE token = ?1')
    .bind(token)
    .first<{ user_id: string; expires_at: string }>()

  if (!session || new Date(session.expires_at).getTime() <= Date.now()) {
    clearAuthCookie(c)
    return c.json({ error: 'Unauthorized' }, 401)
  }

  c.set('userId', session.user_id)
  await next()
}

async function upsertUser(db: D1Database, username: string) {
  const existing = await getUserByUsername(db, username)
  if (existing) return existing

  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()
  await db
    .prepare('INSERT INTO users (id, username, created_at) VALUES (?1, ?2, ?3)')
    .bind(id, username, createdAt)
    .run()

  return { id, username }
}

async function getUserByUsername(db: D1Database, username: string) {
  return db
    .prepare('SELECT id, username FROM users WHERE username = ?1')
    .bind(username)
    .first<{ id: string; username: string }>()
}

async function getUserCredentials(db: D1Database, userId: string) {
  const rows = await db
    .prepare('SELECT id, transports FROM passkey_credentials WHERE user_id = ?1')
    .bind(userId)
    .all<{ id: string; transports: string | null }>()

  return (rows.results ?? []).map((r) => ({
    id: r.id,
    transports: r.transports ? JSON.parse(r.transports) : [],
  }))
}

async function storeChallenge(db: D1Database, userId: string, challenge: string, kind: 'register' | 'login') {
  const expires = new Date(Date.now() + 5 * 60 * 1000).toISOString()
  await db
    .prepare(
      'INSERT INTO auth_challenges (user_id, challenge, kind, expires_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id) DO UPDATE SET challenge=excluded.challenge, kind=excluded.kind, expires_at=excluded.expires_at',
    )
    .bind(userId, challenge, kind, expires)
    .run()
}

async function getChallenge(db: D1Database, userId: string, kind: 'register' | 'login') {
  const row = await db
    .prepare('SELECT challenge, expires_at FROM auth_challenges WHERE user_id = ?1 AND kind = ?2')
    .bind(userId, kind)
    .first<{ challenge: string; expires_at: string }>()

  if (!row) return null
  if (new Date(row.expires_at).getTime() <= Date.now()) return null
  return row.challenge
}

async function deleteChallenge(db: D1Database, userId: string) {
  await db.prepare('DELETE FROM auth_challenges WHERE user_id = ?1').bind(userId).run()
}

async function createSession(db: D1Database, userId: string) {
  const token = crypto.randomUUID()
  const createdAt = new Date().toISOString()
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString()

  await db
    .prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)')
    .bind(token, userId, expiresAt, createdAt)
    .run()

  return token
}

function setAuthCookie(c: any, token: string) {
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  })
}

function clearAuthCookie(c: any) {
  deleteCookie(c, SESSION_COOKIE, {
    path: '/',
  })
}

function getExpectedOrigin(c: Context<{ Bindings: Bindings; Variables: Vars }>): string {
  return c.req.header('Origin') ?? new URL(c.req.url).origin
}

function uint8ToBase64(value: Uint8Array): string {
  let binary = ''
  for (const byte of value) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function base64ToBuffer(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes as Uint8Array<ArrayBuffer>
}

function mapBean(row: BeanRow) {
  return {
    id: row.id,
    origin: row.origin,
    blend: row.blend,
    roastLevel: row.roast_level,
    createdAt: row.created_at,
  }
}

function mapGrinder(row: GrinderRow) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand ?? undefined,
    createdAt: row.created_at,
  }
}

function mapMachine(row: MachineRow) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand ?? undefined,
    temperatureMode: row.temperature_mode,
    createdAt: row.created_at,
  }
}

function mapShot(row: ShotRow) {
  return {
    id: row.id,
    beanId: row.bean_id,
    doseGrams: row.dose_grams,
    grindClicks: row.grind_clicks,
    shotTimeSec: row.shot_time_sec,
    outputGrams: row.output_grams,
    rating: row.rating,
    notes: row.notes ?? undefined,
    grinderId: row.grinder_id ?? undefined,
    machineId: row.machine_id ?? undefined,
    temperature: row.temperature ?? undefined,
    createdAt: row.created_at,
  }
}

export default app
