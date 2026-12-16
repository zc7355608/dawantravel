import { useParams } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { cityApi } from '@/api';
import { Spinner } from '@/components/ui/Spinner';
import { SpotCard } from '@/components/SpotCard';

export default function CityDetailPage() {
  const { id } = useParams({ from: '/city/$id' });
  const { data: city, isLoading } = useQuery({
    queryKey: ['city', id],
    queryFn: () => cityApi.detail(Number(id)),
  });

  if (isLoading) return <div className="flex h-96 items-center justify-center"><Spinner className="h-8 w-8" /></div>;
  if (!city) return <div className="card p-8 text-center text-gray-500">城市不存在</div>;

  return (
    <div className="space-y-6">
      <div className="card overflow-hidden">
        <div className="relative h-56">
          {city.coverImage && <img src={city.coverImage} className="h-full w-full object-cover" alt={city.name} />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 text-white">
            <h1 className="text-3xl font-bold">{city.name}</h1>
          </div>
        </div>
        {city.description && (
          <div className="p-6 text-gray-700">{city.description}</div>
        )}
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">{city.name}热门景点</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {(city.hotSpots || []).map((s) => (
            <SpotCard key={s.id} spot={s} showCity={false} />
          ))}
        </div>
      </div>
    </div>
  );
}
