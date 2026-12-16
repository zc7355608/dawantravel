import { Link } from '@tanstack/react-router';
import { Heart, MapPin } from 'lucide-react';
import type { SpotVO } from '@/types';
import { StarRating } from './ui/Rating';
import { formatPrice } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface Props {
  spot: SpotVO;
  onToggleFavorite?: (id: number) => void;
  showCity?: boolean;
}

export function SpotCard({ spot, onToggleFavorite, showCity = true }: Props) {
  return (
    <div className="card group overflow-hidden">
      <Link
        to="/spot/$id"
        params={{ id: String(spot.id) }}
        className="block"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          {spot.coverImage ? (
            <img
              src={spot.coverImage}
              alt={spot.name}
              className="h-full w-full object-cover transition group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">暂无图片</div>
          )}
          {spot.ticketPrice === 0 && (
            <span className="absolute left-2 top-2 rounded bg-emerald-500 px-2 py-0.5 text-xs text-white">
              免费
            </span>
          )}
          {spot.category && (
            <span className="absolute right-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
              {spot.category}
            </span>
          )}
        </div>
      </Link>

      {onToggleFavorite && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite(spot.id);
          }}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 shadow hover:bg-white"
        >
          <Heart
            size={16}
            className={cn(spot.favorited ? 'fill-red-500 text-red-500' : 'text-gray-500')}
          />
        </button>
      )}

      <div className="p-3">
        <Link to="/spot/$id" params={{ id: String(spot.id) }} className="line-clamp-1 text-base font-medium hover:text-primary-600">
          {spot.name}
        </Link>
        {showCity && (
          <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={12} />
            {spot.cityName || '未知城市'}
          </div>
        )}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <StarRating value={spot.avgRating ?? 0} />
            <span className="text-xs text-gray-500">{Number(spot.avgRating ?? 0).toFixed(1)}</span>
          </div>
          <span className="text-sm font-medium text-primary-600">
            {formatPrice(spot.ticketPrice)}
          </span>
        </div>
        {spot.tags && spot.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {spot.tags.slice(0, 3).map((t) => (
              <span key={t.id} className="badge">{t.name}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
