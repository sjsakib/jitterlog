import type { Tab } from './BottomNav'
import { BottomNav } from './BottomNav'

interface LayoutProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  children: React.ReactNode
}

export function Layout({ activeTab, onTabChange, children }: LayoutProps) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[480px] px-6 pb-28 pt-8">
      <div
        key={activeTab}
        className="animate-[fadeIn_0.2s_ease-out]"
      >
        {children}
      </div>
      <BottomNav active={activeTab} onChange={onTabChange} />
    </div>
  )
}
