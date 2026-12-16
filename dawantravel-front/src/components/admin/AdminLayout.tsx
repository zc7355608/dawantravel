import { Link, Outlet, useLocation } from '@tanstack/react-router';
import { BarChart3, Map as MapIcon, Building2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { to: '/admin/dashboard', label: '仪表盘',   icon: BarChart3 },
  { to: '/admin/spots',     label: '景点管理', icon: MapIcon },
  { to: '/admin/cities',    label: '城市管理', icon: Building2 },
  { to: '/admin/comments',  label: '评论管理', icon: MessageSquare },
];

export function AdminLayout() {
  const loc = useLocation();
  return (
    <div>
      <div className="mb-4 border-b">
        <nav className="-mb-px flex gap-4">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = loc.pathname.startsWith(t.to);
            return (
              <Link
                key={t.to}
                to={t.to}
                className={cn(
                  'flex items-center gap-2 border-b-2 px-3 py-2 text-sm transition',
                  active ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-primary-600',
                )}
              >
                <Icon size={16} />
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
