import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Filter, RotateCcw } from 'lucide-react';
import { cityApi, spotApi, tagApi } from '@/api';
import { SpotCard } from '@/components/SpotCard';
import { Skeleton } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import type { CityVO, SpotVO, TagVO, PageResult } from '@/types';
import { useAuthStore } from '@/stores/auth';
import { useFilterStore } from '@/stores/filter';
import { toast } from 'sonner';

const CATEGORIES = ['自然风光', '历史文化', '主题乐园', '城市地标', '美食探店'];
const SORTS = [
  { value: 'rating',    label: '综合评分' },
  { value: 'favorite',  label: '收藏最多' },
  { value: 'view',      label: '人气最高' },
  { value: 'priceAsc',  label: '价格 低→高' },
  { value: 'priceDesc', label: '价格 高→低' },
  { value: 'newest',    label: '最新' },
];
const RATINGS = [
  { v: 4.5, label: '4.5+' },
  { v: 4.0, label: '4.0+' },
  { v: 3.5, label: '3.5+' },
];

export default function SpotListPage() {
  const search = useSearch({ from: '/spots' }) as { cityId?: number; category?: string; keyword?: string; minRating?: number; sort?: string };
  const navigate = useNavigate();
  const { keyword, setKeyword } = useFilterStore();
  const { user } = useAuthStore();
  const [draft, setDraft] = useState({
    cityId: search.cityId ?? null as number | null,
    category: search.category ?? null as string | null,
    minRating: search.minRating ?? null as number | null,
    sort: search.sort ?? 'rating',
    keyword: search.keyword ?? keyword ?? '',
    current: 1,
    size: 12,
  });

  const { data: cities = [] } = useQuery({ queryKey: ['cities'], queryFn: cityApi.list });
  const { data: tags = [] } = useQuery({ queryKey: ['tags'], queryFn: tagApi.list });
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['spots', draft],
    queryFn: () => spotApi.page({
      cityId: draft.cityId || undefined,
      category: draft.category || undefined,
      minRating: draft.minRating || undefined,
      sort: draft.sort,
      keyword: draft.keyword || undefined,
      current: draft.current,
      size: draft.size,
    }),
  });

  const setQuery = (next: Partial<typeof draft>) => {
    const merged = { ...draft, ...next, current: 1 };
    setDraft(merged);
    navigate({ to: '/spots', search: { ...merged, keyword: undefined } as any, replace: true });
  };

  const toggleFav = async (id: number) => {
    if (!user) { toast.error('请先登录'); return; }
    try {
      const r = await spotApi.toggleFavorite(id);
      toast.success(r.favorited ? '已收藏' : '已取消');
      refetch();
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* 筛选侧栏 */}
      <aside className="space-y-4">
        <div className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1 text-sm font-semibold"><Filter size={16} />筛选</h3>
            <button onClick={() => { setDraft({ ...draft, cityId: null, category: null, minRating: null, sort: 'rating', keyword: '' }); setKeyword(''); }} className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600">
              <RotateCcw size={12} />重置
            </button>
          </div>

          <div className="mb-4">
            <div className="mb-2 text-xs text-gray-500">城市</div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setQuery({ cityId: null })}
                className={`rounded-full px-3 py-1 text-xs ${draft.cityId === null ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
              >全部</button>
              {cities.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setQuery({ cityId: c.id })}
                  className={`rounded-full px-3 py-1 text-xs ${draft.cityId === c.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >{c.name}</button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <div className="mb-2 text-xs text-gray-500">分类</div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setQuery({ category: null })} className={`rounded-full px-3 py-1 text-xs ${draft.category === null ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>全部</button>
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setQuery({ category: c })} className={`rounded-full px-3 py-1 text-xs ${draft.category === c ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>{c}</button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <div className="mb-2 text-xs text-gray-500">评分</div>
            <div className="flex gap-2">
              <button onClick={() => setQuery({ minRating: null })} className={`rounded-full px-3 py-1 text-xs ${draft.minRating === null ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>不限</button>
              {RATINGS.map((r) => (
                <button key={r.v} onClick={() => setQuery({ minRating: r.v })} className={`rounded-full px-3 py-1 text-xs ${draft.minRating === r.v ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>{r.label}</button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs text-gray-500">排序</div>
            <select value={draft.sort} onChange={(e) => setQuery({ sort: e.target.value })} className="input">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="card p-4">
            <h3 className="mb-2 text-sm font-semibold">热门标签</h3>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <Link key={t.id} to="/spots" search={{ keyword: t.name } as any} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-primary-100 hover:text-primary-700">{t.name}</Link>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* 列表 */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="text-sm text-gray-500">共 {data?.total ?? 0} 个景点</div>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
          </div>
        ) : (data?.records || []).length === 0 ? (
          <div className="card p-10 text-center text-gray-500">没有符合条件的景点</div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {(data?.records || []).map((s) => (
                <div key={s.id} className="relative">
                  <SpotCard spot={s} onToggleFavorite={user ? toggleFav : undefined} />
                </div>
              ))}
            </div>
            {/* 分页 */}
            {data && data.total > data.size && (
              <div className="mt-6 flex items-center justify-center gap-2">
                {Array.from({ length: Math.ceil(data.total / data.size) }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setDraft({ ...draft, current: i + 1 })}
                    className={`h-8 w-8 rounded ${draft.current === i + 1 ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  >{i + 1}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
