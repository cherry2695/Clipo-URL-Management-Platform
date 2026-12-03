import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, ShieldAlert, User as UserIcon } from 'lucide-react';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import authService from '../services/authService';
import { extractErrorMessage } from '../services/api';

export default function SettingsPage() {
  const { user, updateUserState, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'account' ? 'account' : 'profile';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Profile state
  const [name, setName] = useState(user?.name || '');
  const [company, setCompany] = useState(user?.company || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'UTC');
  const [emailNotifications, setEmailNotifications] = useState(Boolean(user?.emailNotifications ?? true));
  const [weeklyDigest, setWeeklyDigest] = useState(Boolean(user?.weeklyDigest ?? true));
  const [profileSaving, setProfileSaving] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Delete account state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'account' || t === 'profile') {
      setActiveTab(t);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setCompany(user.company || '');
      setTimezone(user.timezone || 'UTC');
      setEmailNotifications(Boolean(user.emailNotifications));
      setWeeklyDigest(Boolean(user.weeklyDigest));
    }
  }, [user]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    setProfileSaving(true);
    try {
      const updated = await authService.updateProfile({
        name: name.trim(),
        company: company.trim(),
        timezone,
        emailNotifications,
        weeklyDigest,
      });
      updateUserState(updated);
      toast.success('Profile preferences updated');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setPasswordSaving(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) return;
    setDeleting(true);
    try {
      await authService.deleteAccount(deletePassword);
      await logout();
      toast.info('Your account has been permanently deleted');
      navigate('/');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">Settings</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Manage your profile details, notification preferences, and account security.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => switchTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-[#635BFF] text-[#635BFF]'
              : 'border-transparent text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          Profile Settings
        </button>
        <button
          type="button"
          onClick={() => switchTab('account')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'account'
              ? 'border-[#635BFF] text-[#635BFF]'
              : 'border-transparent text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Account Settings
        </button>
      </div>

      {activeTab === 'profile' ? (
        <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email Address"
              name="email"
              value={user?.email || ''}
              disabled
              className="bg-[#F8FAFC] text-[#64748B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Company / Team (Optional)"
              name="company"
              placeholder="Acme Corp"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <div>
              <label htmlFor="timezone" className="block text-sm font-medium text-[#172033] mb-1.5">
                Preferred Timezone
              </label>
              <select
                id="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (EST/EDT)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E5E7EB] space-y-3">
            <h3 className="text-sm font-semibold text-[#172033]">Preferences</h3>
            <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#172033]">Link Alert Notifications</p>
                <p className="text-xs text-[#64748B]">Receive alerts when links are about to expire.</p>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-4 h-4 rounded text-[#635BFF] focus:ring-[#635BFF]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#172033]">Weekly Analytics Digest</p>
                <p className="text-xs text-[#64748B]">Include weekly performance summaries in preferences.</p>
              </div>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
                className="w-4 h-4 rounded text-[#635BFF] focus:ring-[#635BFF]"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={profileSaving}>
              Save Profile Settings
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleChangePassword} className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#172033]">Change Password</h2>
            <Input
              label="Current Password"
              name="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="New Password"
                name="newPassword"
                type="password"
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <Input
                label="Confirm New Password"
                name="confirmNewPassword"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={passwordSaving}>
                Update Password
              </Button>
            </div>
          </form>

          <div className="card-surface p-6 border-red-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5 text-[#DC2626]" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#172033]">Delete Account</h2>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                    Permanently delete your account, all shortened links, QR codes, campaigns, and click analytics.
                  </p>
                </div>
              </div>
              <Button variant="danger" onClick={() => setDeleteModalOpen(true)} className="shrink-0">
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Account Deletion"
        description="This action permanently deletes all your data and cannot be undone."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <Input
            label="Enter your password to confirm"
            name="deletePassword"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            required
          />
          <div className="flex items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deleting}>
              Permanently Delete
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
