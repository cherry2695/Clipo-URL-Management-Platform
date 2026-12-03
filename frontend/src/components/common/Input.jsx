export default function Input({
  label,
  error,
  hint,
  id,
  className = '',
  rightElement,
  ...props
}) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[#172033] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          className={`w-full h-10 px-3.5 text-sm bg-white border rounded-lg text-[#172033] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626]'
              : 'border-[#E5E7EB] focus:border-[#635BFF]'
          } ${rightElement ? 'pr-10' : ''} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">{rightElement}</div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-[#DC2626]">{error}</p>}
      {!error && hint && <p className="mt-1.5 text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
}
