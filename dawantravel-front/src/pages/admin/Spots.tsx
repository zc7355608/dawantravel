import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { cityApi, spotApi, tagApi } from '@/api';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import type { CityVO, SpotVO, TagVO } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminSpots() {
  const qc = useQueryClient();
  const [keyword, setKeyword] = useState('');
  const [editing, setEditing] = useState<SpotVO | null>(null);
  const [creating, setCreating] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-spots', keyword],
    queryFn: () => spotApi.page({ keyword, current: 1, size: 50 }),
  });
  const { data: cities = [] } = useQuery({ queryKey: ['cities'], queryFn: cityApi.list });
  const { data: tags = [] } = useQuery({ queryKey: ['tags'], queryFn: tagApi.list });

  const onDelete = async (id: number) => {
    if (!confirm('确定删除？该操作会同时清除评论与收藏')) return;
    try {
      await spotApi.remove(id);
      qc.invalidateQueries({ queryKey: ['admin-spots'] });
      toast.success('已删除');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索景点" className="pl-9" />
        </div>
        <Button onClick={() => setCreating(true)} className="ml-auto"><Plus size={16} />新增景点</Button>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center"><Spinner /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">名称</th>
                <th className="px-3 py-2">城市</th>
                <th className="px-3 py-2">分类</th>
                <th className="px-3 py-2">评分</th>
                <th className="px-3 py-2">价格</th>
                <th className="px-3 py-2">收藏</th>
                <th className="px-3 py-2">浏览</th>
                <th className="px-3 py-2">更新时间</th>
                <th className="px-3 py-2">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(data?.records || []).map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-gray-500">{s.id}</td>
                  <td className="px-3 py-2 font-medium">{s.name}</td>
                  <td className="px-3 py-2">{s.cityName}</td>
                  <td className="px-3 py-2">{s.category}</td>
                  <td className="px-3 py-2">{Number(s.avgRating ?? 0).toFixed(1)}</td>
                  <td className="px-3 py-2">{formatPrice(s.ticketPrice)}</td>
                  <td className="px-3 py-2">{s.favoriteCount ?? 0}</td>
                  <td className="px-3 py-2">{s.viewCount ?? 0}</td>
                  <td className="px-3 py-2 text-xs text-gray-400">{formatDate(s.createTime)}</td>
                  <td className="px-3 py-2">
                    <button onClick={() => setEditing(s)} className="mr-2 rounded p-1 text-blue-500 hover:bg-blue-50"><Pencil size={14} /></button>
                    <button onClick={() => onDelete(s.id)} className="rounded p-1 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <SpotFormModal
        open={creating || !!editing}
        initial={editing}
        cities={cities}
        tags={tags}
        onClose={() => { setCreating(false); setEditing(null); }}
        onSaved={() => { setCreating(false); setEditing(null); qc.invalidateQueries({ queryKey: ['admin-spots'] }); }}
      />
    </div>
  );
}

function SpotFormModal({
  open, initial, cities, tags, onClose, onSaved,
}: {
  open: boolean;
  initial: SpotVO | null;
  cities: CityVO[];
  tags: TagVO[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<any>(initial || {
    name: '', cityId: cities[0]?.id, address: '', description: '',
    coverImage: '', images: [], category: '自然风光',
    openingHours: '', ticketPrice: 0, suggestedDuration: '',
    transportation: '', tagIds: [], status: 1,
  });
  const [saving, setSaving] = useState(false);
  const [imageInput, setImageInput] = useState('');

  // 当 initial 变化时重置表单
  useEffect(() => {
    if (initial) {
      setForm({
        ...initial,
        tagIds: initial.tags?.map((t) => t.id) || [],
        images: initial.images || [],
      });
    } else {
      setForm({
        name: '', cityId: cities[0]?.id, address: '', description: '',
        coverImage: '', images: [], category: '自然风光',
        openingHours: '', ticketPrice: 0, suggestedDuration: '',
        transportation: '', tagIds: [], status: 1,
      });
    }
  }, [initial, cities]);

  const toggleTag = (id: number) => {
    const has = form.tagIds?.includes(id);
    setForm({
      ...form,
      tagIds: has ? form.tagIds.filter((x: number) => x !== id) : [...(form.tagIds || []), id],
    });
  };

  const addImage = () => {
    if (!imageInput.trim()) return;
    setForm({ ...form, images: [...(form.images || []), imageInput.trim()] });
    setImageInput('');
  };

  const submit = async () => {
    if (!form.name || !form.cityId) { toast.error('名称和城市必填'); return; }
    setSaving(true);
    try {
      if (initial) await spotApi.update(initial.id, form);
      else await spotApi.create(form);
      toast.success('已保存');
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? '编辑景点' : '新增景点'} size="xl">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="text-sm">名称 *</label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">城市 *</label>
          <select className="input" value={form.cityId} onChange={(e) => setForm({ ...form, cityId: Number(e.target.value) })}>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm">分类</label>
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['自然风光','历史文化','主题乐园','城市地标','美食探店'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="text-sm">地址</label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm">介绍</label>
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">开放时间</label>
          <Input value={form.openingHours} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">门票价格 (0=免费)</label>
          <Input type="number" value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })} />
        </div>
        <div>
          <label className="text-sm">建议游玩时长</label>
          <Input value={form.suggestedDuration} onChange={(e) => setForm({ ...form, suggestedDuration: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">交通</label>
          <Input value={form.transportation} onChange={(e) => setForm({ ...form, transportation: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm">封面图 URL</label>
          <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm">轮播图 URL（每行一个 / 点添加）</label>
          <div className="flex gap-2">
            <Input value={imageInput} onChange={(e) => setImageInput(e.target.value)} placeholder="https://..." />
            <Button onClick={addImage} type="button" variant="outline">添加</Button>
          </div>
          <div className="mt-2 space-y-1 text-xs text-gray-500">
            {(form.images || []).map((u: string, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <span className="line-clamp-1 flex-1">{u}</span>
                <button onClick={() => setForm({ ...form, images: form.images.filter((_: string, j: number) => j !== i) })} className="text-red-500">删除</button>
              </div>
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="text-sm">标签</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {tags.map((t) => (
              <button
                key={t.id} type="button"
                onClick={() => toggleTag(t.id)}
                className={`rounded-full px-3 py-1 text-xs ${form.tagIds?.includes(t.id) ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}
              >{t.name}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>取消</Button>
        <Button onClick={submit} disabled={saving}>{saving ? '保存中…' : '保存'}</Button>
      </div>
    </Modal>
  );
}
