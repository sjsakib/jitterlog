interface CoffeeBeanIconProps {
  size?: number
  className?: string
  strokeWidth?: number
}

export function CoffeeBeanIcon({
  size = 18,
  className,
  strokeWidth = 2,
}: CoffeeBeanIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M12 21.5c-5.2 0-9.5-4.1-9.5-9.2C2.5 8.8 6.8 3.5 12 3.5s9.5 5.3 9.5 8.8c0 5.1-4.3 9.2-9.5 9.2Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M12 6.2c-1.8 2.8-2.8 5.6-2.8 8.3 0 2.2.9 4.2 2.8 5.5 1.9-1.3 2.8-3.3 2.8-5.5 0-2.7-1-5.5-2.8-8.3Z"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
