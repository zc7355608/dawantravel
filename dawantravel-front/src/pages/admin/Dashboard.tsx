import { useQuery } from '@tanstack/react-query';
import ReactECharts from 'echarts-for-react';
import { adminApi } from '@/api';
import { Spinner } from '@/components/ui/Spinner';
import { Map as MapIcon, Building2, Users, MessageSquare, Heart, Star, Eye } from 'lucide-react';

const STAT_CARDS = [
  { key: 'spotCount',     label: '景点总数', icon: MapIcon,     color: 'bg-blue-500' },
  { key: 'cityCount',     label: '城市数',   icon: Building2,   color: 'bg-emerald-500' },
  { key: 'userCount',     label: '注册用户', icon: Users,       color: 'bg-purple-500' },
  { key: 'commentCount',  label: '评论数',   icon: MessageSquare, color: 'bg-pink-500' },
  { key: 'favoriteCount', label: '收藏数',   icon: Heart,       color: 'bg-red-500' },
  { key: 'ratingCount',   label: '评分数',   icon: Star,        color: 'bg-yellow-500' },
  { key: 'viewCount',     label: '总浏览量', icon: Eye,         color: 'bg-cyan-500' },
];

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: adminApi.dashboard });

  if (isLoading || !data) return <div className="flex h-96 items-center justify-center"><Spinner className="h-8 w-8" /></div>;

  const trendOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 30, right: 20, top: 20, bottom: 30 },
    xAxis: { type: 'category', data: data.visitTrend7d.map((d) => d.date) },
    yAxis: { type: 'value' },
    series: [{
      data: data.visitTrend7d.map((d) => d.count),
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.3 },
      itemStyle: { color: '#1f5af0' },
    }],
  };

  const topOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 100, right: 30, top: 20, bottom: 30 },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: data.topSpots.slice(0, 10).map((s) => s.name).reverse(),
      axisLabel: { fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: data.topSpots.slice(0, 10).map((s) => s.favoriteCount).reverse(),
      itemStyle: { color: '#f97316' },
    }],
  };

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
        {STAT_CARDS.map((c) => {
          const Icon = c.icon;
          const v = (data as any)[c.key] ?? 0;
          return (
            <div key={c.key} className="card p-4">
              <div className={`mb-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-white ${c.color}`}>
                <Icon size={18} />
              </div>
              <div className="text-2xl font-bold">{v.toLocaleString()}</div>
              <div className="text-xs text-gray-500">{c.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h3 className="mb-3 text-sm font-semibold">近 7 日评论趋势</h3>
          <ReactECharts option={trendOption} style={{ height: 300 }} />
        </div>
        <div className="card p-4">
          <h3 className="mb-3 text-sm font-semibold">热门景点 Top 10（按收藏数）</h3>
          <ReactECharts option={topOption} style={{ height: 300 }} />
        </div>
      </div>
    </div>
  );
}
