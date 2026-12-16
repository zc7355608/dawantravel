import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/api';
import { useAuthStore } from '@/stores/auth';
import { toast } from 'sonner';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ account: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await authApi.login(form.account, form.password);
      setAuth(r.token, r.user);
      toast.success('登录成功');
      navigate({ to: '/' });
    } catch (e: any) {
      toast.error(e.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="card p-8">
        <h1 className="mb-1 text-2xl font-bold">欢迎回来</h1>
        <p className="mb-6 text-sm text-gray-500">登录后体验个性化推荐</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm">用户名 / 邮箱</label>
            <Input value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1 block text-sm">密码</label>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? '登录中…' : '登录'}
          </Button>
        </form>
        <div className="mt-4 text-center text-sm text-gray-500">
          还没有账号？
          <Link to="/register" className="text-primary-600 hover:underline">立即注册</Link>
        </div>
        <div className="mt-3 text-center text-xs text-gray-400">
          测试账号：admin / 123456 · alice / 123456
        </div>
      </div>
    </div>
  );
}
