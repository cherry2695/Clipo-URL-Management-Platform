export default function StatisticsCard({ title, value, subtitle, icon: Icon, accent = 'purple' }) {
  const accentStyles = {
    purple: 'bg-indigo-50 text-[#635BFF] border-indigo-100',
    blue: 'bg-blue-50 text-[#3867E8] border-blue-100',
    green: 'bg-emerald-50 text-[#16A34A] border-emerald-100',
    amber: 'bg-amber-50 text-[#F59E0B] border-amber-100',
  };

  return (
    <div className="card-surface p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#64748B]">{title}</p>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
              accentStyles[accent] || accentStyles.purple
            }`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-[#172033] tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-[#64748B] mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
