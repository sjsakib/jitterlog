import { useEffect } from 'react'
import { Coffee } from 'lucide-react'

interface ToastProps {
  message: string | null
  onDismiss: () => void
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDismiss, 2500)
    return () => clearTimeout(timer)
  }, [message, onDismiss])

  if (!message) return null

  return (
    <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 animate-[slideUp_0.25s_ease-out]">
      <div className="flex items-center gap-2 rounded-full bg-espresso px-5 py-3 text-sm font-medium text-crema shadow-xl">
        <Coffee size={16} className="text-caramel" />
        {message}
      </div>
    </div>
  )
}
