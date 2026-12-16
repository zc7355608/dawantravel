import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StarRating({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="inline-flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={cn(
            i < Math.round(value) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300',
          )}
        />
      ))}
    </div>
  );
}

export function RatingInput({
  value, onChange,
}: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n} type="button"
          onClick={() => onChange(n)}
          onMouseEnter={(e) => (e.currentTarget as HTMLButtonElement).querySelector('svg')?.classList.add('text-yellow-400')}
        >
          <Star
            size={28}
            className={cn(
              'transition',
              n <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-300',
            )}
          />
        </button>
      ))}
    </div>
  );
}
