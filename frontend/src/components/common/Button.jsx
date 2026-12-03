import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-[#635BFF] text-white hover:bg-[#5249F5] border-transparent shadow-sm',
  secondary: 'bg-white text-[#172033] border-[#E5E7EB] hover:bg-[#F8FAFC] shadow-sm',
  outline: 'bg-transparent text-[#635BFF] border-[#635BFF]/40 hover:bg-[#635BFF]/5',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] border-transparent shadow-sm',
  ghost: 'bg-transparent text-[#64748B] hover:text-[#172033] hover:bg-slate-100 border-transparent',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-lg',
  lg: 'h-11 px-5 text-sm rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
