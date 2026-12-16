import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useAuthStore } from '@/stores/auth';
import { authApi, spotApi } from '@/api';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SpotCard } from '@/components/SpotCard';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { User as UserIcon, KeyRound } from 'lucide-react';

export default function ProfilePage() {
  const { user, setUser, logout } = useAuthStore();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'info' | 'favorites' | 'ratings'>('info');
  const [edit, setEdit] = useState({ nickname: user?.nickname || '', avatar: user?.avatar || '' });
  const [pwd, setPwd] = useState({ oldPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: spotApi.favorites,
    enabled: tab === 'favorites',
  });

  // 用户的所有评分 (这里用 favorites 列表的接口, 后端没单独给 my-ratings, 我们从前端 favorites 推断)
  // 简单展示个人中心, 评分 tab 引导到"我的行程"或后续可扩展
  const saveProfile = async () => {
    setSaving(true);
    try {
      const u = await authApi.updateProfile({ nickname: edit.nickname, avatar: edit.avatar });
      setUser(u);
      toast.success('已保存');
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const changePwd = async () => {
    if (!pwd.oldPassword || !pwd.newPassword) { toast.error('请填写完整'); return; }
    try {
      await authApi.updateProfile({ oldPassword: pwd.oldPassword, newPassword: pwd.newPassword });
      toast.success('密码已修改');
      setPwd({ oldPassword: '', newPassword: '' });
    } catch (e: any) { toast.error(e.message); }
  };

  if (!user) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* 左侧用户信息卡 */}
      <Card>
        <div className="p-6 text-center">
          <img src={user.avatar} className="mx-auto h-20 w-20 rounded-full bg-gray-200" alt="" />
          <h2 className="mt-3 text-lg font-semibold">{user.nickname}</h2>
          <div className="text-xs text-gray-500">@{user.username}</div>
          <div className="mt-1 text-xs text-gray-400">{user.email}</div>
          {user.role === 1 && (
            <div className="mt-2 inline-block rounded bg-primary-100 px-2 py-0.5 text-xs text-primary-700">管理员</div>
          )}
          <Button variant="outline" className="mt-4 w-full" onClick={() => { logout(); window.location.href = '/'; }}>退出登录</Button>
        </div>
        <nav className="border-t">
          {[
            { k: 'info',     label: '个人资料', icon: <UserIcon size={16} /> },
            { k: 'favorites', label: '我的收藏', icon: '❤️' },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as any)}
              className={`flex w-full items-center gap-2 px-4 py-3 text-sm ${tab === t.k ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
      </Card>

      {/* 右侧内容 */}
      <div className="space-y-6">
        {tab === 'info' && (
          <>
            <Card>
              <CardBody>
                <h3 className="mb-4 font-semibold">编辑资料</h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-sm">昵称</label>
                    <Input value={edit.nickname} onChange={(e) => setEdit({ ...edit, nickname: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm">头像 URL</label>
                    <Input value={edit.avatar} onChange={(e) => setEdit({ ...edit, avatar: e.target.value })} />
                  </div>
                  <Button onClick={saveProfile} disabled={saving}>{saving ? '保存中…' : '保存'}</Button>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <h3 className="mb-4 flex items-center gap-2 font-semibold"><KeyRound size={16} />修改密码</h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-sm">原密码</label>
                    <Input type="password" value={pwd.oldPassword} onChange={(e) => setPwd({ ...pwd, oldPassword: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm">新密码 (至少 6 位)</label>
                    <Input type="password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
                  </div>
                  <Button onClick={changePwd}>修改密码</Button>
                </div>
              </CardBody>
            </Card>
          </>
        )}

        {tab === 'favorites' && (
          <Card>
            <CardBody>
              <h3 className="mb-4 font-semibold">我的收藏 ({favorites.length})</h3>
              {favorites.length === 0 ? (
                <div className="py-8 text-center text-gray-500">还没有收藏任何景点</div>
              ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                  {favorites.map((s) => <SpotCard key={s.id} spot={s} />)}
                </div>
              )}
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
