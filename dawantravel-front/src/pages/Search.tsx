import { useSearch } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { spotApi } from '@/api';
import { SpotCard } from '@/components/SpotCard';
import { Skeleton } from '@/components/ui/Spinner';
import { Search as SearchIcon } from 'lucide-react';

export default function SearchPage() {
  const { q } = useSearch({ from: '/search' });
  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => spotApi.page({ keyword: q, current: 1, size: 30 }),
    enabled: !!q,
  });

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-lg">
        <SearchIcon size={20} className="text-gray-400" />
        <span>搜索 "<span className="font-semibold text-primary-600">{q}</span>"</span>
        <span className="text-sm text-gray-500">共 {data?.total ?? 0} 个结果</span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
        </div>
      ) : (data?.records || []).length === 0 ? (
        <div className="card p-10 text-center text-gray-500">没有找到相关景点</div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {(data?.records || []).map((s) => <SpotCard key={s.id} spot={s} />)}
        </div>
      )}
    </div>
  );
}
