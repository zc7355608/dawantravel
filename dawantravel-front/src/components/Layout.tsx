import { Link, Outlet, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Search, LogOut, User as UserIcon, Menu, X } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { useFilterStore } from '@/stores/filter';
import { cityApi } from '@/api';
import type { CityVO } from '@/types';
import { authApi } from '@/api';
import { toast } from 'sonner';

export function Layout() {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuthStore();
  const { keyword, setKeyword } = useFilterStore();
  const [cities, setCities] = useState<CityVO[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    cityApi.list().then(setCities).catch(() => {});
  }, []);

  useEffect(() => {
    if (user && !user.email) {
      authApi.me().then((u) => setUser(u)).catch(() => {});
    }
  }, [user, setUser]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate({ to: '/search', search: { q: keyword.trim() } });
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-primary-700">
            <span className="text-2xl">🌏</span>
            <span className="hidden sm:inline">大湾区旅游</span>
          </Link>

          <form onSubmit={onSearch} className="hidden flex-1 max-w-xl md:flex">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索景点、美食、目的地…"
                className="input pl-9"
              />
            </div>
          </form>

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            <Link to="/spots" className="btn-ghost">景点</Link>
            <Link to="/plan" className="btn-ghost">行程规划</Link>
            {user?.role === 1 && (
              <Link to="/admin/dashboard" className="btn-ghost text-primary-600">后台</Link>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-gray-100">
                  <img src={user.avatar} alt={user.nickname} className="h-8 w-8 rounded-full bg-gray-200" />
                  <span className="hidden text-sm sm:inline">{user.nickname}</span>
                </Link>
                <button onClick={() => { logout(); toast.success('已退出登录'); navigate({ to: '/' }); }} className="btn-ghost p-2" title="退出">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">登录</Link>
                <Link to="/register" className="btn-primary text-sm">注册</Link>
              </>
            )}
            <button className="md:hidden btn-ghost p-2" onClick={() => setDrawerOpen(true)}>
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* 城市快捷条 */}
        <div className="border-t border-gray-100 bg-gray-50/70">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 text-sm">
            <Link to="/spots" className="shrink-0 rounded-full px-3 py-1 hover:bg-white hover:text-primary-600">全部</Link>
            {cities.map((c) => (
              <Link
                key={c.id}
                to="/city/$id"
                params={{ id: String(c.id) }}
                className="shrink-0 rounded-full px-3 py-1 hover:bg-white hover:text-primary-600"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* 移动端抽屉 */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setDrawerOpen(false)}>
          <div className="absolute right-0 top-0 h-full w-64 bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-semibold">菜单</span>
              <button onClick={() => setDrawerOpen(false)} className="p-1"><X size={18} /></button>
            </div>
            <form onSubmit={onSearch} className="mb-4 md:hidden">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索..." className="input pl-9" />
              </div>
            </form>
            <nav className="flex flex-col gap-1">
              <Link to="/spots" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-gray-100">景点</Link>
              <Link to="/plan" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-gray-100">行程规划</Link>
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-gray-100 flex items-center gap-2"><UserIcon size={16} />个人中心</Link>
                  {user.role === 1 && <Link to="/admin/dashboard" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-gray-100 text-primary-600">后台</Link>}
                </>
              ) : null}
            </nav>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-gray-100 bg-white py-6 text-center text-sm text-gray-500">
        <div>大湾区旅游推荐系统 · 协同过滤 · Redis 缓存</div>
        <div className="mt-1">© 2026 Dawan Travel. Powered by Spring Boot + React 19.</div>
      </footer>
    </div>
  );
}
