import React, { useCallback, useEffect, useState } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  CheckCircle2,
  Bell,
  LogOut,
  Trash2,
  AlertTriangle,
  ChevronRight,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { webAuthApi, WebSettingsResponse } from '../../api/endpoints';
import { isTelegramWebApp, setWebUserToken } from '../../api/client';
import { ActiveSessionsSection } from '../settings/ActiveSessionsSection';

export const SecurityView: React.FC = () => {
  const { user, theme, addToast, setActiveTab } = useApp();
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
  const isTg = isTelegramWebApp();

  const [settingsData, setSettingsData] = useState<WebSettingsResponse | null>(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Login Alerts state
  const [loginAlertsEnabled, setLoginAlertsEnabled] = useState<boolean>(true);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);
  const [isSavingAlerts, setIsSavingAlerts] = useState(false);

  // Logout All modal
  const [showLogoutAllModal, setShowLogoutAllModal] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);

  // Account Deletion modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);
  const [deleteResult, setDeleteResult] = useState<{
    warning?: string | null;
    message?: string;
    has_balance?: boolean;
    has_active_orders?: boolean;
  } | null>(null);

  const fetchSettings = useCallback(() => {
    setIsLoadingSettings(true);
    setSettingsError(null);
    webAuthApi
      .getSettings()
      .then((res) => {
        if (res.success) {
          setSettingsData(res);
        } else {
          setSettingsError(res.error || 'Could not load security settings.');
        }
      })
      .catch((err: unknown) => {
        const respErr = (err as any)?.response?.data?.error;
        setSettingsError(respErr || (err instanceof Error ? err.message : 'Could not load security settings.'));
      })
      .finally(() => setIsLoadingSettings(false));
  }, []);

  const fetchLoginAlerts = useCallback(() => {
    setIsLoadingAlerts(true);
    webAuthApi
      .getLoginAlerts()
      .then((res) => {
        if (res?.success) {
          setLoginAlertsEnabled(
            typeof res.enabled === 'boolean'
              ? res.enabled
              : res.login_alerts_enabled !== false
          );
        }
      })
      .catch(() => {
        // default to true
      })
      .finally(() => setIsLoadingAlerts(false));
  }, []);

  useEffect(() => {
    fetchSettings();
    fetchLoginAlerts();
  }, [fetchSettings, fetchLoginAlerts]);

  const isLinked = Boolean(settingsData?.account_link);
  const hasPassword = settingsData?.has_password === true;
  const isPasswordInfoReady = !isLoadingSettings && settingsData !== null;
  const connectedEmail = settingsData?.email || user?.email || '';
  const isEmailVerified = Boolean(settingsData?.is_verified && connectedEmail);
  const hasTelegram = isTg || isLinked || Boolean(settingsData?.telegram_user_id);

  const handleToggleLoginAlerts = async () => {
    const next = !loginAlertsEnabled;
    setIsSavingAlerts(true);
    setLoginAlertsEnabled(next);
    try {
      const res = await webAuthApi.setLoginAlerts(next);
      if (res?.success) {
        addToast(
          next ? 'Login alerts enabled.' : 'Login alerts paused.',
          'success',
          'Updated'
        );
      } else {
        setLoginAlertsEnabled(!next);
        addToast(res?.error || 'Could not update login alerts.', 'error', 'Error');
      }
    } catch (err: any) {
      setLoginAlertsEnabled(!next);
      addToast(err?.message || 'Could not update login alerts.', 'error', 'Error');
    } finally {
      setIsSavingAlerts(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasPassword && !currentPassword) {
      setPasswordNotice({ type: 'error', text: 'Current password is required.' });
      return;
    }
    if (!newPassword) {
      setPasswordNotice({ type: 'error', text: 'New password is required.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordNotice({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setIsChangingPassword(true);
    setPasswordNotice(null);

    try {
      const res = await webAuthApi.changePassword({
        current_password: hasPassword ? currentPassword : '',
        new_password: newPassword,
      });
      if (res.success) {
        setPasswordNotice({
          type: 'success',
          text:
            res.message ||
            (hasPassword
              ? 'Password updated! Other web sessions have been signed out.'
              : 'Password set! You can now also log in with email and password.'),
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setSettingsData((prev) => (prev ? { ...prev, has_password: true } : prev));
      } else {
        setPasswordNotice({ type: 'error', text: res.error || 'Failed to update password.' });
      }
    } catch (err: unknown) {
      const errMsg =
        (err as any)?.response?.data?.error ||
        (err as any)?.message ||
        'Network error. Please try again.';
      setPasswordNotice({ type: 'error', text: errMsg });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    setIsLoggingOutAll(true);
    try {
      const res = await webAuthApi.logoutAll();
      if (res?.success) {
        addToast(
          res.message || 'Signed out of all web devices.',
          'success',
          'Signed Out'
        );
        setShowLogoutAllModal(false);
        if (!isTg) {
          setWebUserToken(null);
          try {
            localStorage.removeItem('krish_web_user_token');
            sessionStorage.removeItem('krish_merge_token');
            localStorage.removeItem('krish_merge_token');
          } catch {}
          window.location.reload();
        }
      } else {
        addToast(res?.error || 'Could not log out all devices.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not log out all devices.', 'error', 'Error');
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  const handleSubmitDeleteRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingDelete(true);
    try {
      const res = await webAuthApi.requestAccountDeletion(deleteReason.trim());
      if (res?.success) {
        setDeleteResult({
          warning: res.warning,
          message: res.message || 'Account deletion request submitted for review.',
          has_balance: res.has_balance,
          has_active_orders: res.has_active_orders,
        });
        addToast('Account deletion request recorded.', 'info', 'Submitted');
      } else {
        addToast(res?.error || 'Could not submit deletion request.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not submit deletion request.', 'error', 'Error');
    } finally {
      setIsSubmittingDelete(false);
    }
  };

  const cardCls = isIvory
    ? 'bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm'
    : isLight
    ? 'bg-white border border-[#E5DCF4] shadow-sm'
    : 'bg-[#14141d] border border-[#262630]';
  const subCls = isIvory
    ? 'bg-[#F7F6F2] border border-[#E8E6E0]'
    : isLight
    ? 'bg-[#FAF8FF] border border-[#E5DCF4]'
    : 'bg-[#181822] border border-[#262630]';
  const titleCls = isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white';
  const mutedCls = isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-[#a1a1aa]';
  const inputCls = isIvory
    ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
    : isLight
    ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
    : 'bg-[#1a1a24] border border-[#2a2a38] text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/30';

  const openBackupSettings = () => {
    try {
      sessionStorage.setItem('krish_open_telegram_tab', '1');
      window.dispatchEvent(new Event('krish_open_telegram'));
    } catch {}
    setActiveTab('settings');
  };

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto py-2 sm:py-4 pb-10 space-y-5">
      {/* Header */}
      <div className={`rounded-2xl p-4 sm:p-5 md:p-6 flex items-center gap-3 ${cardCls}`}>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isIvory
              ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]'
              : isLight
              ? 'bg-violet-100 text-[#7c3aed]'
              : 'bg-[#7c3aed]/15 text-[#a78bfa]'
          }`}
        >
          <img src={`${import.meta.env.BASE_URL}icons/security-shield.svg`} alt="Security" className="w-6 h-6 object-contain" />
        </div>
        <div>
          <h1 className={`text-base sm:text-lg font-extrabold tracking-tight ${titleCls}`}>
            Security
          </h1>
          <p className={`text-xs ${mutedCls}`}>
            Password, connected accounts, login alerts, active sessions, and account safety
          </p>
        </div>
      </div>

      {/* Connected Accounts Summary */}
      <div className={`rounded-2xl p-4 sm:p-5 md:p-6 space-y-3 ${cardCls}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className={`text-sm font-bold ${titleCls}`}>Connected Accounts</h2>
            <p className={`text-xs ${mutedCls}`}>Sign-in methods linked to this account</p>
          </div>
          <button
            type="button"
            onClick={openBackupSettings}
            className={`text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
              isIvory ? 'text-[#14532D]' : 'text-[#7c3aed]'
            }`}
          >
            <span>Manage</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Email */}
          <div className={`p-3 rounded-xl flex items-center gap-2.5 ${subCls}`}>
            <img
              src={`${import.meta.env.BASE_URL}icons/gmail.svg`}
              alt="Email"
              className={`w-5 h-5 shrink-0 object-contain ${!isEmailVerified ? 'grayscale opacity-50' : ''}`}
            />
            <div className="min-w-0">
              <div className={`text-xs font-bold ${titleCls}`}>Email</div>
              <div className={`text-[11px] truncate ${mutedCls}`}>
                {isEmailVerified ? connectedEmail : connectedEmail ? 'Pending verification' : 'Not linked'}
              </div>
            </div>
          </div>

          {/* Google */}
          <div className={`p-3 rounded-xl flex items-center gap-2.5 ${subCls}`}>
            <img
              src={`${import.meta.env.BASE_URL}icons/google.svg`}
              alt="Google Sign-In"
              className={`w-5 h-5 shrink-0 object-contain ${!connectedEmail ? 'grayscale opacity-50' : ''}`}
            />
            <div className="min-w-0">
              <div className={`text-xs font-bold ${titleCls}`}>Google Sign-In</div>
              <div className={`text-[11px] truncate ${mutedCls}`}>
                {connectedEmail ? 'Available via email' : 'Link email first'}
              </div>
            </div>
          </div>

          {/* Telegram */}
          <div className={`p-3 rounded-xl flex items-center gap-2.5 ${subCls}`}>
            <img
              src={`${import.meta.env.BASE_URL}icons/telegram.svg`}
              alt="Telegram"
              className={`w-5 h-5 shrink-0 object-contain ${!hasTelegram ? 'grayscale opacity-50' : ''}`}
            />
            <div className="min-w-0">
              <div className={`text-xs font-bold ${titleCls}`}>Telegram</div>
              <div className={`text-[11px] truncate ${mutedCls}`}>
                {hasTelegram ? (isLinked ? 'Synced & Linked' : 'Connected') : 'Not linked'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password & Authentication */}
      {isTg && !isLinked ? (
        <div className={`rounded-2xl p-4 sm:p-5 space-y-2.5 ${cardCls}`}>
          <h2 className={`text-sm font-bold ${titleCls}`}>Password &amp; Authentication</h2>
          <p className={`text-xs leading-relaxed ${mutedCls}`}>
            Your Telegram Mini App account signs in automatically via Telegram — no password is needed here. To enable email &amp; password login on the web, connect your email under <strong>Backup &amp; Sync</strong>.
          </p>
          <button
            type="button"
            onClick={openBackupSettings}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              isIvory ? 'bg-[#14532D] hover:bg-[#166534] text-white' : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white'
            }`}
          >
            <span>Open Backup &amp; Sync</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : !isPasswordInfoReady ? (
        <div className={`rounded-2xl p-5 ${cardCls}`}>
          {settingsError ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className={isIvory || isLight ? 'text-rose-700 font-medium' : 'text-rose-300 font-medium'}>
                {settingsError}
              </span>
              <button
                type="button"
                onClick={fetchSettings}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${subCls} ${titleCls}`}
              >
                Retry
              </button>
            </div>
          ) : (
            <div className={`flex items-center gap-2 text-xs ${mutedCls}`}>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Loading password settings...</span>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleChangePassword} className={`rounded-2xl p-4 sm:p-5 space-y-4 ${cardCls}`}>
          <div>
            <h2 className={`text-sm font-bold ${titleCls}`}>Password &amp; Authentication</h2>
            <p className={`text-xs mt-0.5 ${mutedCls}`}>
              {hasPassword
                ? 'Update your password (min. 8 characters). Changing your password signs out other web sessions.'
                : 'Create a password (min. 8 characters) so you can also log in directly using your email and password.'}
            </p>
          </div>

          {passwordNotice && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                passwordNotice.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600'
                  : 'bg-rose-500/10 border border-rose-500/30 text-rose-500'
              }`}
            >
              {passwordNotice.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{passwordNotice.text}</span>
            </div>
          )}

          {hasPassword && (
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${titleCls}`}>Current Password</label>
              <div className="relative">
                <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${mutedCls}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 ${inputCls}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className={`absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer ${mutedCls}`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${titleCls}`}>
                {hasPassword ? 'New Password' : 'Create Password'}
              </label>
              <div className="relative">
                <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${mutedCls}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 ${inputCls}`}
                  placeholder="Min. 8 characters"
                />
              </div>
              {newPassword.length > 0 && newPassword.length < 8 && (
                <p className="text-[11px] mt-1 text-rose-500">
                  {8 - newPassword.length} more character{8 - newPassword.length === 1 ? '' : 's'} required.
                </p>
              )}
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${titleCls}`}>
                {hasPassword ? 'Confirm New Password' : 'Confirm Password'}
              </label>
              <div className="relative">
                <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${mutedCls}`} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 ${inputCls}`}
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isChangingPassword || !newPassword || !confirmPassword || (hasPassword && !currentPassword)}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer ${
              isIvory ? 'bg-[#14532D] hover:bg-[#166534]' : 'bg-[#7C3AED] hover:bg-[#6D28D9]'
            }`}
          >
            {isChangingPassword && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{hasPassword ? 'Update Password' : 'Set Account Password'}</span>
          </button>
        </form>
      )}

      {/* Login Alerts Toggle */}
      <div className={`rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 ${cardCls}`}>
        <div className="flex items-start gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${subCls}`}>
            <Bell className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
          </div>
          <div>
            <h2 className={`text-sm font-bold ${titleCls}`}>Login Alerts</h2>
            <p className={`text-xs mt-0.5 ${mutedCls}`}>
              Get notified whenever a new web browser or device signs in to your account
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={loginAlertsEnabled}
          disabled={isLoadingAlerts || isSavingAlerts}
          onClick={() => void handleToggleLoginAlerts()}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-60 ${
            loginAlertsEnabled
              ? isIvory
                ? 'bg-[#14532D]'
                : 'bg-[#7c3aed]'
              : isIvory || isLight
              ? 'bg-zinc-300'
              : 'bg-zinc-700'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              loginAlertsEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Active Login Sessions */}
      <ActiveSessionsSection />

      {/* Danger Zone: Logout All Devices & Delete Account Request */}
      <div className={`rounded-2xl p-4 sm:p-5 space-y-3 border border-rose-500/25 ${cardCls}`}>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <h2 className={`text-sm font-bold ${titleCls}`}>Account Safety</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
          <div>
            <div className={`text-xs font-bold ${titleCls}`}>Log Out All Devices</div>
            <p className={`text-[11px] ${mutedCls}`}>
              Revoke every active web session including this browser. You will need to sign in again.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutAllModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out All</span>
          </button>
        </div>

        <div className={`border-t ${isIvory ? 'border-[#E8E6E0]' : isLight ? 'border-[#E5DCF4]' : 'border-[#262630]'}`} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
          <div>
            <div className={`text-xs font-bold ${titleCls}`}>Request Account Deletion</div>
            <p className={`text-[11px] ${mutedCls}`}>
              Submit a deletion request for manual review. Accounts are never erased silently.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeleteResult(null);
              setShowDeleteModal(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-red-700 hover:bg-red-800 text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Request Deletion</span>
          </button>
        </div>
      </div>

      {/* Confirm Logout All Modal */}
      {showLogoutAllModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => !isLoggingOutAll && setShowLogoutAllModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl ${cardCls}`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className={`text-sm font-extrabold ${titleCls}`}>Log out of all devices?</h3>
              <button
                type="button"
                onClick={() => setShowLogoutAllModal(false)}
                className={`p-1 rounded-lg cursor-pointer ${mutedCls}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs leading-relaxed ${mutedCls}`}>
              This immediately signs out all web browsers and sessions linked to your account{!isTg ? ', including this current session' : ''}.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isLoggingOutAll}
                onClick={() => setShowLogoutAllModal(false)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${subCls} ${titleCls}`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoggingOutAll}
                onClick={() => void handleLogoutAllDevices()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {isLoggingOutAll && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Log Out All</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Deletion Request Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => !isSubmittingDelete && setShowDeleteModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl p-5 space-y-4 shadow-2xl ${cardCls}`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className={`text-sm font-extrabold ${titleCls}`}>Request Account Deletion</h3>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className={`p-1 rounded-lg cursor-pointer ${mutedCls}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {deleteResult ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 font-semibold">
                  {deleteResult.message}
                </div>
                {deleteResult.warning && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{deleteResult.warning}</span>
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      isIvory ? 'bg-[#14532D] text-white' : 'bg-[#7c3aed] text-white'
                    }`}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitDeleteRequest} className="space-y-3">
                {user.balance > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Your wallet still has a remaining balance. Please withdraw or use it before your account is closed.
                    </span>
                  </div>
                )}
                <p className={`text-xs leading-relaxed ${mutedCls}`}>
                  Submitting this request notifies our team to review and verify your account before deletion. Active orders and wallet balances are checked first.
                </p>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Optional: let us know why you are leaving..."
                  className={`w-full rounded-xl p-3 text-xs focus:outline-none focus:ring-2 resize-none ${inputCls}`}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isSubmittingDelete}
                    onClick={() => setShowDeleteModal(false)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${subCls} ${titleCls}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingDelete}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmittingDelete && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit Request</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
