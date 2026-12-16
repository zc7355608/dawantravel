import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { adminApi } from '@/api';
import { Spinner } from '@/components/ui/Spinner';
import { StarRating } from '@/components/ui/Rating';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminComments() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ['admin-comments'], queryFn: adminApi.comments });

  const onDelete = async (id: number) => {
    if (!confirm('确定删除该评论？')) return;
    try {
      await adminApi.deleteComment(id);
      qc.invalidateQueries({ queryKey: ['admin-comments'] });
      toast.success('已删除');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">所有评论 ({data.length})</h2>
      {isLoading ? (
        <div className="flex h-48 items-center justify-center"><Spinner /></div>
      ) : data.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">暂无评论</div>
      ) : (
        <div className="card divide-y">
          {data.map((c) => (
            <div key={c.id} className="flex gap-3 p-4">
              <img src={c.avatar || '/default-avatar.png'} className="h-9 w-9 rounded-full bg-gray-200" alt="" />
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{c.nickname || c.username}</span>
                  <span className="text-gray-400">评论了</span>
                  <span className="font-medium text-primary-600">{c.spotName}</span>
                  <StarRating value={c.rating} size={12} />
                  <span className="ml-auto text-xs text-gray-400">{formatDate(c.createTime)}</span>
                </div>
                <p className="mt-1 text-sm text-gray-700">{c.review}</p>
              </div>
              <button onClick={() => onDelete(c.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
