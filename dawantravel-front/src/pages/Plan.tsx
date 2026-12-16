import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth';
import { cityApi, planApi } from '@/api';
import { Button } from '@/components/ui/Button';
import { Spinner, Skeleton } from '@/components/ui/Spinner';
import { SpotCard } from '@/components/SpotCard';
import { Modal } from '@/components/ui/Modal';
import type { CityVO, PlanVO, DayPlan as DayPlanType } from '@/types';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { Calendar, Map as MapIcon, Trash2, Eye } from 'lucide-react';
import { Link } from '@tanstack/react-router';

const PREFERENCES = [
  { value: '综合', icon: '🌟' },
  { value: '自然', icon: '🌲' },
  { value: '人文', icon: '🏯' },
  { value: '美食', icon: '🍜' },
  { value: '亲子', icon: '🎢' },
];

export default function PlanPage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [cityId, setCityId] = useState<number | null>(null);
  const [days, setDays] = useState(2);
  const [pref, setPref] = useState('综合');
  const [generating, setGenerating] = useState(false);
  const [preview, setPreview] = useState<PlanVO | null>(null);

  const { data: cities = [] } = useQuery({ queryKey: ['cities'], queryFn: cityApi.list });
  const { data: myPlans, isLoading } = useQuery({
    queryKey: ['my-plans'],
    queryFn: planApi.list,
    enabled: !!user,
  });

  const generate = async () => {
    if (!cityId) { toast.error('请选择城市'); return; }
    setGenerating(true);
    try {
      const plan = await planApi.generate({ cityId, days, preference: pref });
      setPreview(plan);
      qc.invalidateQueries({ queryKey: ['my-plans'] });
      toast.success('行程已生成');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setGenerating(false);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('确定删除该行程？')) return;
    try {
      await planApi.remove(id);
      qc.invalidateQueries({ queryKey: ['my-plans'] });
      toast.success('已删除');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h1 className="mb-1 text-2xl font-bold">智能行程规划</h1>
        <p className="mb-4 text-sm text-gray-500">选择城市、天数与偏好，自动生成每日景点推荐</p>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm">城市</label>
            <select className="input" value={cityId ?? ''} onChange={(e) => setCityId(Number(e.target.value) || null)}>
              <option value="">请选择</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm">天数 ({days}天)</label>
            <input type="range" min={1} max={5} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full" />
            <div className="mt-1 text-xs text-gray-500">每天 3 个景点</div>
          </div>
          <div>
            <label className="mb-1 block text-sm">偏好</label>
            <div className="flex flex-wrap gap-2">
              {PREFERENCES.map((p) => (
                <button key={p.value} onClick={() => setPref(p.value)}
                  className={`rounded-full px-3 py-1 text-sm ${pref === p.value ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>
                  {p.icon} {p.value}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button onClick={generate} disabled={generating || !cityId}>
            {generating ? <Spinner className="h-4 w-4" /> : <Calendar size={16} />} 生成行程
          </Button>
        </div>
      </div>

      {/* 我的行程 */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">我的行程</h2>
        {!user ? (
          <div className="card p-8 text-center text-gray-500">请先登录后查看</div>
        ) : isLoading ? (
          <Skeleton className="h-24" />
        ) : !myPlans || myPlans.length === 0 ? (
          <div className="card p-8 text-center text-gray-500">还没有行程，试试上面生成一个</div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {myPlans.map((p) => (
              <div key={p.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{p.title}</h3>
                    <div className="mt-1 text-xs text-gray-500 flex items-center gap-3">
                      <span className="flex items-center gap-1"><MapIcon size={12} />{p.cityName}</span>
                      <span>{p.days} 天</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setPreview(p)} className="rounded p-1.5 hover:bg-gray-100" title="查看"><Eye size={16} /></button>
                    <button onClick={() => remove(p.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50" title="删除"><Trash2 size={16} /></button>
                  </div>
                </div>
                <div className="mt-3 text-xs text-gray-400">创建于 {formatDate(p.dayPlans?.[0]?.spots?.[0]?.id ? '' : '')}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 行程预览 */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.title} size="xl">
        {preview && (
          <div className="space-y-4">
            {preview.dayPlans?.map((d: DayPlanType) => (
              <div key={d.day}>
                <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold">
                  <span className="rounded-full bg-primary-600 px-2 py-0.5 text-sm text-white">Day {d.day}</span>
                  {d.theme}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {d.spots?.map((s) => (
                    <Link key={s.id} to="/spot/$id" params={{ id: String(s.id) }} onClick={() => setPreview(null)} className="block">
                      <SpotCard spot={s} showCity={false} />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
