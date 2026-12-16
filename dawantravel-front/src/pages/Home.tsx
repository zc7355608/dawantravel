import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Sparkles, Flame, Map as MapIcon, ChevronRight } from 'lucide-react';
import { recommendApi, cityApi, spotApi } from '@/api';
import type { CityVO, SpotVO } from '@/types';
import { SpotCard } from '@/components/SpotCard';
import { Carousel } from '@/components/Carousel';
import { PageSpinner, Skeleton } from '@/components/ui/Spinner';
import { useAuthStore } from '@/stores/auth';

const CATEGORIES = [
  { name: '自然风光', icon: '🌲', cls: '自然风光' },
  { name: '历史文化', icon: '🏯', cls: '历史文化' },
  { name: '主题乐园', icon: '🎢', cls: '主题乐园' },
  { name: '城市地标', icon: '🏙️', cls: '城市地标' },
  { name: '美食探店', icon: '🍜', cls: '美食探店' },
];

export default function HomePage() {
  const { user } = useAuthStore();
  const { data: cities = [] } = useQuery({ queryKey: ['cities'], queryFn: cityApi.list });
  const { data: personal, isLoading: loadingPersonal } = useQuery({
    queryKey: ['recommend-personal'],
    queryFn: recommendApi.personal,
  });
  const { data: hot } = useQuery({
    queryKey: ['recommend-hot'],
    queryFn: recommendApi.hot,
  });

  return (
    <div className="space-y-10">
      {/* 轮播横幅 */}
      <section>
        <Carousel
          images={(hot || []).slice(0, 5).map((s) => s.coverImage).filter(Boolean) as string[]}
          className="aspect-[16/7] w-full overflow-hidden rounded-2xl"
        />
      </section>

      {/* 分类入口 */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <MapIcon size={20} className="text-primary-600" />
          <h2 className="text-lg font-semibold">分类探索</h2>
        </div>
        <div className="grid grid-cols-5 gap-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.cls}
              to="/spots"
              search={{ category: c.cls } as any}
              className="card flex flex-col items-center gap-2 p-4 transition hover:shadow-md"
            >
              <span className="text-3xl">{c.icon}</span>
              <span className="text-sm text-gray-700">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 个性化推荐 */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-primary-600" />
            <h2 className="text-lg font-semibold">
              {user ? `${user.nickname}的专属推荐` : '热门推荐'}
            </h2>
          </div>
          <Link to="/spots" className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600">
            查看更多 <ChevronRight size={14} />
          </Link>
        </div>
        {loadingPersonal ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {(personal || []).slice(0, 10).map((s) => (
              <div key={s.id} className="relative">
                <SpotCard spot={s} showCity />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 热门榜 */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame size={20} className="text-orange-500" />
            <h2 className="text-lg font-semibold">热门榜 Top 20</h2>
          </div>
          <Link to="/spots" search={{ sort: 'favorite' } as any} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600">
            查看完整榜单 <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {(hot || []).slice(0, 20).map((s, i) => (
            <div key={s.id} className="relative">
              <div className="absolute left-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-xs font-bold text-white">
                {i + 1}
              </div>
              <SpotCard spot={s} />
            </div>
          ))}
        </div>
      </section>

      {/* 城市导航卡片 */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="text-lg font-semibold">按城市探索</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <Link
              key={c.id}
              to="/city/$id"
              params={{ id: String(c.id) }}
              className="group card relative overflow-hidden"
            >
              <div className="aspect-[16/9] bg-gray-200">
                {c.coverImage && (
                  <img src={c.coverImage} alt={c.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                )}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                <div className="text-lg font-bold">{c.name}</div>
                <div className="line-clamp-1 text-xs opacity-90">{c.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
