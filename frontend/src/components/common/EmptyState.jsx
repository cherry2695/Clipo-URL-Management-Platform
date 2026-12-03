export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}>
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-[#635BFF]" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#172033]">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-[#64748B] max-w-md leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
