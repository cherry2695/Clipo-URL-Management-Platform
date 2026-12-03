import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const CHART_COLORS = ['#635BFF', '#3867E8', '#16A34A', '#F59E0B', '#EC4899', '#64748B'];

export function ClicksAreaChart({ data = [], height = 280, emptyText = 'No click activity in this range yet.' }) {
  const hasClicks = data.some((d) => d.clicks > 0);
  if (!data.length || !hasClicks) {
    return (
      <div className="h-[240px] flex items-center justify-center text-sm text-[#64748B] text-center px-4">
        {emptyText}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="clipoClicksGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#635BFF" stopOpacity={0.22} />
            <stop offset="95%" stopColor="#635BFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E5E7EB',
            borderRadius: '10px',
            fontSize: '12px',
            color: '#172033',
          }}
        />
        <Area
          type="monotone"
          dataKey="clicks"
          name="Clicks"
          stroke="#635BFF"
          strokeWidth={2.2}
          fill="url(#clipoClicksGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrafficBarChart({ data = [], height = 260, emptyText = 'No traffic data recorded yet.' }) {
  const hasClicks = data.some((d) => d.clicks > 0);
  if (!data.length || !hasClicks) {
    return (
      <div className="h-[240px] flex items-center justify-center text-sm text-[#64748B] text-center px-4">
        {emptyText}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E5E7EB',
            borderRadius: '10px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="clicks" name="Clicks" fill="#3867E8" radius={[6, 6, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DistributionChart({ data = [], height = 220, emptyText = 'No breakdown data recorded yet.' }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center text-sm text-[#64748B] text-center px-4">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={76}
              paddingAngle={2}
            >
              {data.map((_, index) => (
                <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E5E7EB',
                borderRadius: '10px',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2.5">
        {data.slice(0, 6).map((item, idx) => (
          <div key={item.name} className="flex items-center justify-between text-xs gap-2">
            <span className="flex items-center gap-2 text-[#172033] font-medium truncate">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
              />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="text-[#64748B] shrink-0">
              {item.count} ({item.percentage}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DistributionList({ data = [], emptyText = 'No data recorded yet.' }) {
  if (!data || data.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-[#64748B]">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.slice(0, 6).map((item) => (
        <div key={item.name} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#172033] truncate">{item.name}</span>
            <span className="text-[#64748B] shrink-0">
              {item.count} ({item.percentage}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#635BFF]"
              style={{ width: `${Math.min(100, Math.max(4, item.percentage))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
