import { useCallback, useEffect, useState } from 'react'
import { GearTab } from './components/GearTab'
import type { Tab } from './components/BottomNav'
import { HistoryTab } from './components/HistoryTab'
import { Layout } from './components/Layout'
import { LogShotForm } from './components/LogShotForm'
import { Toast } from './components/Toast'
import { AuthPanel } from './components/auth/AuthPanel'
import { clearLocalData, setCloudSyncEnabled, syncFromCloud } from './db'
import { getSessionUser, logoutCloud, type AuthUser } from './lib/cloudApi'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('log')
  const [toast, setToast] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [syncing, setSyncing] = useState(false)

  const handleSaved = useCallback(() => {
    setToast('Shot logged')
  }, [])

  useEffect(() => {
    void (async () => {
      try {
        const sessionUser = await getSessionUser()
        setUser(sessionUser)
        setCloudSyncEnabled(Boolean(sessionUser))

        if (sessionUser) {
          setSyncing(true)
          await syncFromCloud()
        }
      } catch {
        setCloudSyncEnabled(false)
      } finally {
        setSyncing(false)
      }
    })()
  }, [])

  async function handleAuthenticated(nextUser: AuthUser) {
    setUser(nextUser)
    setCloudSyncEnabled(true)
    setSyncing(true)
    try {
      await syncFromCloud()
      setToast('Cloud sync enabled')
    } finally {
      setSyncing(false)
    }
  }

  async function handleLogout() {
    await logoutCloud()
    setUser(null)
    setCloudSyncEnabled(false)
    await clearLocalData()
    setToast('Signed out')
  }

  return (
    <>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        <AuthPanel
          user={user}
          syncing={syncing}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
        />
        {activeTab === 'log' && <LogShotForm onSaved={handleSaved} />}
        {activeTab === 'gear' && <GearTab />}
        {activeTab === 'history' && (
          <HistoryTab
            onEdited={() => setToast('Shot updated')}
            onCopied={() => setToast('Copied to clipboard')}
          />
        )}
      </Layout>
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  )
}

export default App
