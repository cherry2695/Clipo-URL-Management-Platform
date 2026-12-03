import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  FolderKanban,
  LayoutDashboard,
  Link2,
  QrCode,
  Settings,
  Tags,
  X,
} from 'lucide-react';
import Logo from '../../assets/Logo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/links', label: 'Links', icon: Link2 },
  { to: '/qr-codes', label: 'QR Codes', icon: QrCode },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/campaigns', label: 'Campaigns', icon: FolderKanban },
  { to: '/tags', label: 'Tags', icon: Tags },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#172033]/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E5E7EB] flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5E7EB]">
          <NavLink to="/dashboard" onClick={onClose} className="focus:outline-none">
            <Logo />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-[#635BFF]'
                    : 'text-[#64748B] hover:text-[#172033] hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-[#635BFF]' : 'text-[#64748B]'}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#E5E7EB]">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-3.5">
            <p className="text-xs font-semibold text-[#172033]">Clipo Workspace</p>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Manage short links, QR assets, and live click telemetry in one place.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
