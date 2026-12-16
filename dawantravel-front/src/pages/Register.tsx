import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { toast } from 'sonner';

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ username: '', email: '', password: '', nickname: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('密码至少 6 位'); return; }
    setLoading(true);
    try {
      await authApi.register(form);
      // 自动登录
      const r = await authApi.login(form.username, form.password);
      setAuth(r.token, r.user);
      toast.success('注册成功');
      navigate({ to: '/' });
    } catch (e: any) {
      toast.error(e.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="card p-8">
        <h1 className="mb-1 text-2xl font-bold">创建账号</h1>
        <p className="mb-6 text-sm text-gray-500">注册即可享受个性化推荐</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm">用户名 (3-50)</label>
            <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required minLength={3} maxLength={50} />
          </div>
          <div>
            <label className="mb-1 block text-sm">昵称</label>
            <Input value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-sm">邮箱</label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-sm">密码 (至少 6 位)</label>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? '注册中…' : '注册'}
          </Button>
        </form>
        <div className="mt-4 text-center text-sm text-gray-500">
          已有账号？
          <Link to="/login" className="text-primary-600 hover:underline">立即登录</Link>
        </div>
      </div>
    </div>
  );
}
