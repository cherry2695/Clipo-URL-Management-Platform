import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const CONFIG = {
  success: {
    icon: CheckCircle2,
    classes: 'bg-white border-emerald-200 text-[#172033]',
    iconColor: 'text-[#16A34A]',
  },
  error: {
    icon: AlertCircle,
    classes: 'bg-white border-red-200 text-[#172033]',
    iconColor: 'text-[#DC2626]',
  },
  warning: {
    icon: AlertCircle,
    classes: 'bg-white border-amber-200 text-[#172033]',
    iconColor: 'text-[#F59E0B]',
  },
  info: {
    icon: Info,
    classes: 'bg-white border-indigo-200 text-[#172033]',
    iconColor: 'text-[#635BFF]',
  },
};

export default function ToastNotification({ toast, onClose }) {
  const cfg = CONFIG[toast.type] || CONFIG.info;
  const Icon = cfg.icon;

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-elevated transition-all ${cfg.classes}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-[#64748B] hover:text-[#172033] p-0.5 rounded"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
