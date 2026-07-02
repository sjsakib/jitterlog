import { useState } from 'react'
import { Cloud, KeyRound, LogIn, LogOut } from 'lucide-react'
import type { AuthUser } from '../../lib/cloudApi'
import { loginWithPasskey, registerWithPasskey } from '../../lib/passkeyAuth'

interface AuthPanelProps {
  user: AuthUser | null
  syncing: boolean
  onAuthenticated: (user: AuthUser) => Promise<void>
  onLogout: () => Promise<void>
}

export function AuthPanel({ user, syncing, onAuthenticated, onLogout }: AuthPanelProps) {
  const [username, setUsername] = useState('')
  const [busy, setBusy] = useState<'register' | 'login' | 'logout' | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleRegister() {
    if (!username.trim()) {
      setError('Enter a username first')
      return
    }

    setBusy('register')
    setError(null)
    try {
      const nextUser = await registerWithPasskey(username.trim())
      await onAuthenticated(nextUser)
      setUsername(nextUser.username)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  async function handleLogin() {
    if (!username.trim()) {
      setError('Enter your username')
      return
    }

    setBusy('login')
    setError(null)
    try {
      const nextUser = await loginWithPasskey(username.trim())
      await onAuthenticated(nextUser)
      setUsername(nextUser.username)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  async function handleLogout() {
    setBusy('logout')
    setError(null)
    try {
      await onLogout()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(null)
    }
  }

  if (user) {
    return (
      <div className="mb-4 flex items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 items-center gap-2 text-mocha/70">
          <Cloud size={14} className="shrink-0 text-caramel/70" />
          <span className="truncate text-xs">
            {user.username}
            {syncing ? ' · syncing…' : ' · synced'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={busy !== null}
          className="flex shrink-0 items-center gap-1 text-xs text-mocha/50 transition-colors hover:text-mocha disabled:opacity-50"
        >
          <LogOut size={12} />
          {busy === 'logout' ? 'Signing out…' : 'Sign out'}
        </button>
        {error && <p className="sr-only">{error}</p>}
      </div>
    )
  }

  return (
    <section className="mb-5 rounded-2xl border border-latte/40 bg-white/65 p-4 shadow-[0_2px_10px_rgba(44,24,16,0.06)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-mocha/70">
            Cloud Sync
          </p>
          <p className="text-sm text-espresso">
            Sign in with passkey to sync across devices
          </p>
        </div>
        {syncing && <span className="text-xs text-mocha">Syncing…</span>}
      </div>

      <div className="mt-3 space-y-2">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          className="w-full rounded-xl border border-latte bg-crema/60 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-caramel"
        />
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleRegister}
            disabled={busy !== null}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-caramel px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            <KeyRound size={16} />
            {busy === 'register' ? 'Signing up…' : 'Sign up'}
          </button>
          <button
            type="button"
            onClick={handleLogin}
            disabled={busy !== null}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-espresso px-3 py-2 text-sm font-semibold text-crema disabled:opacity-60"
          >
            <LogIn size={16} />
            {busy === 'login' ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </div>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </section>
  )
}
