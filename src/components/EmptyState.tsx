interface EmptyStateProps {
  title: string
  subtitle: string
  action?: React.ReactNode
}

export function EmptyState({ title, subtitle, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <svg
        viewBox="0 0 80 80"
        className="mb-6 h-20 w-20 text-caramel/60"
        fill="none"
        aria-hidden
      >
        <path
          d="M20 28h40c2 0 4 2 4 4v20c0 8-6 14-14 14H30c-8 0-14-6-14-14V32c0-2 2-4 4-4z"
          stroke="currentColor"
          strokeWidth="2"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M24 28V22c0-4 3-8 8-8h16c5 0 8 4 8 8v6"
          stroke="currentColor"
          strokeWidth="2"
        />
        <ellipse cx="40" cy="18" rx="20" ry="4" fill="currentColor" fillOpacity="0.2" />
        <path
          d="M30 48c4 3 16 3 20 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <h2 className="font-serif text-xl text-espresso">{title}</h2>
      <p className="mt-2 max-w-xs text-sm text-mocha">{subtitle}</p>
      {action}
    </div>
  )
}
