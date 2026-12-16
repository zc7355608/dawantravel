import { useQuery, useQueryClient } from '@tanstack/react-query';
import { spotApi } from '@/api';
import { SpotCard } from '@/components/SpotCard';
import { Skeleton } from '@/components/ui/Spinner';
import { toast } from 'sonner';

export default function FavoritesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['favorites'], queryFn: spotApi.favorites });

  const onToggleFav = async (id: number) => {
    try {
      const r = await spotApi.toggleFavorite(id);
      toast.success(r.favorited ? '已收藏' : '已取消');
      qc.invalidateQueries({ queryKey: ['favorites'] });
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">我的收藏</h1>
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
        </div>
      ) : !data || data.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">还没有收藏任何景点</div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {data.map((s) => (
            <div key={s.id} className="relative">
              <SpotCard spot={s} onToggleFavorite={onToggleFav} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
