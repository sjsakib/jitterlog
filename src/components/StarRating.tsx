import { Star } from 'lucide-react'

interface StarRatingProps {
  value: number
  onChange: (rating: number) => void
  size?: number
}

export function StarRating({ value, onChange, size = 32 }: StarRatingProps) {
  return (
    <div className="flex gap-1" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="flex min-h-11 min-w-11 items-center justify-center transition-transform active:scale-90"
            aria-label={`Rate ${star} stars`}
          >
            <Star
              size={size}
              className={`transition-all duration-150 ${
                filled
                  ? 'fill-caramel text-caramel'
                  : 'fill-transparent text-latte stroke-mocha'
              }`}
              strokeWidth={filled ? 0 : 1.5}
            />
          </button>
        )
      })}
    </div>
  )
}

export function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= rating ? 'fill-caramel text-caramel' : 'text-latte'}
          strokeWidth={star <= rating ? 0 : 1.5}
        />
      ))}
    </div>
  )
}
