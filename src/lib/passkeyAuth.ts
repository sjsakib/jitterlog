import { startAuthentication, startRegistration } from '@simplewebauthn/browser'
import type {
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  AuthenticationResponseJSON,
  RegistrationResponseJSON,
} from '@simplewebauthn/browser'
import type { AuthUser } from './cloudApi'

async function authRequest<T>(path: string, body: object): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Authentication failed')
  return data as T
}

export async function registerWithPasskey(username: string): Promise<AuthUser> {
  const options = await authRequest<PublicKeyCredentialCreationOptionsJSON>(
    '/api/auth/register/options',
    { username },
  )
  const credential = (await startRegistration({ optionsJSON: options })) as RegistrationResponseJSON

  const result = await authRequest<{ verified: boolean; user: AuthUser }>(
    '/api/auth/register/verify',
    { username, response: credential },
  )

  if (!result.verified) throw new Error('Passkey registration failed')
  return result.user
}

export async function loginWithPasskey(username: string): Promise<AuthUser> {
  const options = await authRequest<PublicKeyCredentialRequestOptionsJSON>(
    '/api/auth/login/options',
    { username },
  )
  const credential = (await startAuthentication({ optionsJSON: options })) as AuthenticationResponseJSON

  const result = await authRequest<{ verified: boolean; user: AuthUser }>(
    '/api/auth/login/verify',
    { username, response: credential },
  )

  if (!result.verified) throw new Error('Passkey login failed')
  return result.user
}
