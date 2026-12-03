import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import analyticsService from '../../services/analyticsService';
import { formatDate } from '../../utils/formatters';

export default function Navbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifLoading, setNotifLoading] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleToggleNotifications = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      setNotifLoading(true);
      try {
        const items = await analyticsService.getNotifications();
        setNotifications(items || []);
      } catch {
        setNotifications([]);
      } finally {
        setNotifLoading(false);
      }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/links?search=${encodeURIComponent(trimmed)}` : '/links');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="p-2 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative flex-1 hidden sm:block">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search links by title, alias, or URL..."
            aria-label="Search links"
            className="w-full h-10 pl-9 pr-3 text-sm bg-[#F8FAFC] border border-[#E5E7EB] rounded-lg text-[#172033] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BFF]/20 focus:border-[#635BFF]"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          to="/links/new"
          className="inline-flex items-center gap-1.5 h-10 px-3.5 sm:px-4 rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Create New Link</span>
          <span className="sm:hidden">New Link</span>
        </Link>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={handleToggleNotifications}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#64748B] hover:text-[#172033] transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E7EB] rounded-xl shadow-elevated overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#172033]">Notifications</span>
                <span className="text-xs text-[#64748B]">Account Alerts</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
                {notifLoading ? (
                  <div className="p-4 text-xs text-[#64748B]">Loading notifications...</div>
                ) : notifications.length === 0 ? (
                  <div className="p-5 text-center text-xs text-[#64748B]">
                    You&apos;re all caught up. Alerts for expiring links and click milestones appear here.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        if (n.linkId) navigate(`/links/${n.linkId}`);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <p className="text-xs font-semibold text-[#172033]">{n.title}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
                      <p className="text-[11px] text-[#94A3B8] mt-1">{formatDate(n.timestamp)}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] transition-colors"
            aria-expanded={profileOpen}
          >
            <span className="w-7 h-7 rounded-md bg-indigo-50 text-[#635BFF] text-xs font-semibold flex items-center justify-center">
              {initials}
            </span>
            <span className="hidden md:block text-sm font-medium text-[#172033] max-w-[120px] truncate">
              {user?.name || 'Account'}
            </span>
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E7EB] rounded-xl shadow-elevated overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#E5E7EB]">
                <p className="text-sm font-semibold text-[#172033] truncate">{user?.name}</p>
                <p className="text-xs text-[#64748B] truncate">{user?.email}</p>
              </div>
              <div className="p-1.5">
                <Link
                  to="/settings?tab=profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#172033] hover:bg-[#F8FAFC]"
                >
                  <UserIcon className="w-4 h-4 text-[#64748B]" />
                  Profile Settings
                </Link>
                <Link
                  to="/settings?tab=account"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#172033] hover:bg-[#F8FAFC]"
                >
                  <Settings className="w-4 h-4 text-[#64748B]" />
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#DC2626] hover:bg-red-50 mt-0.5"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
