import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import authService from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setInfoMessage(res.message);
      setStep('reset');
      toast.info('Reset instructions issued');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReset = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({ token: token.trim(), newPassword });
      setStep('done');
      toast.success('Password reset successfully');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <PublicNavbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-surface p-6 sm:p-8">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033] mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>

          {step === 'done' ? (
            <div className="text-center py-4 space-y-4">
              <CheckCircle2 className="w-11 h-11 text-[#16A34A] mx-auto" />
              <h1 className="text-xl font-bold text-[#172033]">Password updated</h1>
              <p className="text-sm text-[#64748B]">
                Your password has been reset. You can now sign in with your new credentials.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium"
              >
                Sign In Now
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-[#172033]">Reset your password</h1>
                <p className="text-sm text-[#64748B] mt-1">
                  {step === 'request'
                    ? 'Enter your account email to receive a password reset token.'
                    : 'Enter the reset token issued to your account and choose a new password.'}
                </p>
              </div>

              {infoMessage && (
                <div className="mb-4 p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-[#172033]">
                  {infoMessage}
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626]">
                  {error}
                </div>
              )}

              {step === 'request' ? (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <Input
                    label="Account Email"
                    name="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Button type="submit" className="w-full" size="lg" loading={loading}>
                    Request Reset Token
                  </Button>
                  <button
                    type="button"
                    onClick={() => setStep('reset')}
                    className="w-full text-xs text-[#635BFF] hover:underline pt-1"
                  >
                    Already have a reset token? Enter it here
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCompleteReset} className="space-y-4">
                  <Input
                    label="Reset Token"
                    name="token"
                    placeholder="Paste your reset token"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    required
                  />
                  <Input
                    label="New Password"
                    name="newPassword"
                    type="password"
                    placeholder="Minimum 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <Button type="submit" className="w-full" size="lg" loading={loading}>
                    Reset Password
                  </Button>
                  <button
                    type="button"
                    onClick={() => setStep('request')}
                    className="w-full text-xs text-[#64748B] hover:text-[#172033] pt-1"
                  >
                    Request a new token
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
