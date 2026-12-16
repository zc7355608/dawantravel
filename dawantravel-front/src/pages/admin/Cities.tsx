import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { cityApi } from '@/api';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import type { CityVO } from '@/types';
import { toast } from 'sonner';

export default function AdminCities() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<CityVO | null>(null);
  const [creating, setCreating] = useState(false);

  const { data: cities = [], isLoading } = useQuery({ queryKey: ['cities'], queryFn: cityApi.list });

  const onDelete = async (id: number) => {
    if (!confirm('确定删除？该城市下还有景点时无法删除')) return;
    try {
      await cityApi.remove(id);
      qc.invalidateQueries({ queryKey: ['cities'] });
      toast.success('已删除');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setCreating(true)}><Plus size={16} />新增城市</Button>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center"><Spinner /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cities.map((c) => (
            <div key={c.id} className="card overflow-hidden">
              <div className="relative h-32 bg-gray-200">
                {c.coverImage && <img src={c.coverImage} className="h-full w-full object-cover" alt={c.name} />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-2 left-3 text-lg font-bold text-white">{c.name}</div>
              </div>
              <div className="p-3">
                <div className="line-clamp-2 text-xs text-gray-500">{c.description}</div>
                <div className="mt-3 flex justify-end gap-1">
                  <button onClick={() => setEditing(c)} className="rounded p-1.5 text-blue-500 hover:bg-blue-50"><Pencil size={14} /></button>
                  <button onClick={() => onDelete(c.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CityFormModal
        open={creating || !!editing}
        initial={editing}
        onClose={() => { setCreating(false); setEditing(null); }}
        onSaved={() => { setCreating(false); setEditing(null); qc.invalidateQueries({ queryKey: ['cities'] }); }}
      />
    </div>
  );
}

function CityFormModal({
  open, initial, onClose, onSaved,
}: {
  open: boolean;
  initial: CityVO | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: '', description: '', coverImage: '', sortOrder: 0,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) setForm({
      name: initial.name || '',
      description: initial.description || '',
      coverImage: initial.coverImage || '',
      sortOrder: initial.sortOrder ?? 0,
    });
    else setForm({ name: '', description: '', coverImage: '', sortOrder: 0 });
  }, [initial, open]);

  const submit = async () => {
    if (!form.name.trim()) { toast.error('名称必填'); return; }
    setSaving(true);
    try {
      if (initial) await cityApi.update(initial.id, form);
      else await cityApi.create(form);
      toast.success('已保存');
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? '编辑城市' : '新增城市'}>
      <div className="space-y-3">
        <div>
          <label className="text-sm">城市名 *</label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">介绍</label>
          <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">封面图 URL</label>
          <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
        </div>
        <div>
          <label className="text-sm">排序权重</label>
          <Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>取消</Button>
        <Button onClick={submit} disabled={saving}>{saving ? '保存中…' : '保存'}</Button>
      </div>
    </Modal>
  );
}
