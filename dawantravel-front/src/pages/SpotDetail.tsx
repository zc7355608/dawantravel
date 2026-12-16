import { useState } from 'react';
import { useParams, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, MapPin, Clock, Tag, MessageCircle, Send } from 'lucide-react';
import { recommendApi, spotApi } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { Carousel } from '@/components/Carousel';
import { Spinner } from '@/components/ui/Spinner';
import { StarRating, RatingInput } from '@/components/ui/Rating';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { SpotCard } from '@/components/SpotCard';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function SpotDetailPage() {
  const { id } = useParams({ from: '/spot/$id' });
  const spotId = Number(id);
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [review, setReview] = useState('');
  const [myRating, setMyRating] = useState(5);

  const { data: spot, isLoading } = useQuery({
    queryKey: ['spot', spotId],
    queryFn: () => spotApi.detail(spotId),
  });
  const { data: ratings = [] } = useQuery({
    queryKey: ['spot-ratings', spotId],
    queryFn: () => spotApi.ratings(spotId),
  });
  const { data: similar = [] } = useQuery({
    queryKey: ['similar', spotId],
    queryFn: () => recommendApi.similar(spotId),
  });
  const { data: guess = [] } = useQuery({
    queryKey: ['guess', spotId],
    queryFn: () => recommendApi.guess(spotId),
    enabled: !!user,
  });

  if (isLoading) return <div className="flex h-96 items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (!spot) return <div className="card p-8 text-center text-gray-500">景点不存在</div>;

  const onFav = async () => {
    if (!user) { toast.error('请先登录'); return; }
    try {
      const r = await spotApi.toggleFavorite(spotId);
      toast.success(r.favorited ? '已收藏' : '已取消');
      queryClient.invalidateQueries({ queryKey: ['spot', spotId] });
    } catch (e: any) { toast.error(e.message); }
  };

  const onRate = async () => {
    if (!user) { toast.error('请先登录'); return; }
    if (!review.trim() && myRating === 0) { toast.error('请填写评分或评论'); return; }
    try {
      await spotApi.rate(spotId, { rating: myRating, review: review.trim() || undefined });
      toast.success('评论成功');
      setReview('');
      queryClient.invalidateQueries({ queryKey: ['spot', spotId] });
      queryClient.invalidateQueries({ queryKey: ['spot-ratings', spotId] });
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* 图片轮播 */}
        <Carousel images={spot.images || (spot.coverImage ? [spot.coverImage] : [])} />

        {/* 标题区 */}
        <div className="card p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">{spot.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                {spot.cityName && (
                  <Link to="/city/$id" params={{ id: String(spot.cityId) }} className="flex items-center gap-1 hover:text-primary-600">
                    <MapPin size={14} />{spot.cityName}
                  </Link>
                )}
                {spot.openingHours && <span className="flex items-center gap-1"><Clock size={14} />{spot.openingHours}</span>}
                <span className="font-medium text-primary-600">{formatPrice(spot.ticketPrice)}</span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <StarRating value={spot.avgRating ?? 0} size={20} />
                <span className="text-sm text-gray-500">{Number(spot.avgRating ?? 0).toFixed(1)} 分 · {spot.ratingCount ?? 0} 人评价</span>
              </div>
              {spot.tags && spot.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {spot.tags.map((t) => <span key={t.id} className="badge"><Tag size={10} className="mr-1" />{t.name}</span>)}
                </div>
              )}
            </div>
            <button
              onClick={onFav}
              className={cn('flex items-center gap-1 rounded-full px-4 py-2 text-sm transition', spot.favorited ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200')}
            >
              <Heart size={16} className={spot.favorited ? 'fill-red-500' : ''} />
              {spot.favorited ? '已收藏' : '收藏'}
            </button>
          </div>
        </div>

        {/* 介绍 */}
        <div className="card p-6">
          <h2 className="mb-3 text-lg font-semibold">景点介绍</h2>
          <p className="whitespace-pre-line text-gray-700">{spot.description}</p>
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            {spot.address && <div><span className="text-gray-500">地址：</span>{spot.address}</div>}
            {spot.suggestedDuration && <div><span className="text-gray-500">建议游玩：</span>{spot.suggestedDuration}</div>}
            {spot.transportation && <div className="md:col-span-2"><span className="text-gray-500">交通：</span>{spot.transportation}</div>}
          </div>
        </div>

        {/* 评论 */}
        <div className="card p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><MessageCircle size={18} />用户评价 ({ratings.length})</h2>

          {user && (
            <div className="mb-6 rounded-lg bg-gray-50 p-4">
              <div className="mb-2 text-sm text-gray-600">我的评分</div>
              <RatingInput value={myRating} onChange={setMyRating} />
              <Textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="说点什么吧…（可选）"
                className="mt-3"
              />
              <div className="mt-3 flex justify-end">
                <Button onClick={onRate}><Send size={14} />提交</Button>
              </div>
            </div>
          )}

          {ratings.length === 0 ? (
            <div className="py-6 text-center text-gray-400">暂无评论，来抢沙发</div>
          ) : (
            <ul className="divide-y">
              {ratings.map((r) => (
                <li key={r.id} className="py-4">
                  <div className="flex items-center gap-3">
                    <img src={r.avatar || '/default-avatar.png'} className="h-9 w-9 rounded-full bg-gray-200" alt="" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{r.nickname || r.username}</div>
                      <div className="text-xs text-gray-400">{formatDate(r.createTime)}</div>
                    </div>
                    <StarRating value={r.rating} size={14} />
                  </div>
                  {r.review && <p className="mt-2 text-sm text-gray-700">{r.review}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 右侧栏：猜你喜欢 + 相似推荐 */}
      <aside className="space-y-4">
        {user && guess.length > 0 && (
          <div className="card p-4">
            <h3 className="mb-3 text-sm font-semibold text-primary-700">✨ 猜你喜欢</h3>
            <div className="space-y-3">
              {guess.map((s) => (
                <Link key={s.id} to="/spot/$id" params={{ id: String(s.id) }} className="flex gap-3">
                  <img src={s.coverImage} className="h-16 w-16 rounded object-cover" alt="" />
                  <div className="min-w-0">
                    <div className="line-clamp-1 text-sm font-medium">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.cityName}</div>
                    <div className="text-xs text-yellow-500">★ {Number(s.avgRating ?? 0).toFixed(1)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {similar.length > 0 && (
          <div className="card p-4">
            <h3 className="mb-3 text-sm font-semibold">相似景点</h3>
            <div className="space-y-3">
              {similar.map((s) => (
                <Link key={s.id} to="/spot/$id" params={{ id: String(s.id) }} className="flex gap-3">
                  <img src={s.coverImage} className="h-16 w-16 rounded object-cover" alt="" />
                  <div className="min-w-0">
                    <div className="line-clamp-1 text-sm font-medium">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.cityName}</div>
                    <div className="text-xs text-yellow-500">★ {Number(s.avgRating ?? 0).toFixed(1)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
