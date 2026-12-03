const STYLES = {
  success: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  warning: 'bg-amber-50 text-[#B45309] border-amber-200',
  danger: 'bg-red-50 text-[#DC2626] border-red-200',
  neutral: 'bg-slate-100 text-[#64748B] border-[#E5E7EB]',
  purple: 'bg-indigo-50 text-[#635BFF] border-indigo-200',
};

export default function Badge({ children, variant = 'neutral', className = '', style }) {
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        STYLES[variant] || STYLES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
