import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Shield,
  Key,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  Smartphone,
  Code,
  CheckCircle2,
  RefreshCw,
  Sun,
  Moon,
  ArrowLeft,
  Sliders,
  ArrowLeftRight,
  Globe,
  ExternalLink,
  Zap,
  Mail,
  Send,
  AlertCircle,
  LifeBuoy,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { webAuthApi, WebSettingsResponse } from '../../api/endpoints';
import { isTelegramWebApp } from '../../api/client';
import { SupportTicketsView } from '../support/SupportTicketsView';
import { DeveloperApiSection } from './DeveloperApiSection';
import { ActiveSessionsSection } from './ActiveSessionsSection';

export const SettingsView: React.FC = () => {
  const {
    user,
    addToast,
    formatPrice,
    refreshUser,
    theme,
    setTheme,
    currency,
    toggleCurrency,
    setActiveTab: setGlobalActiveTab,
  } = useApp();

  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [activeSubTab, setActiveSubTab] = useState<'telegram' | 'developer' | 'security' | 'profile' | 'preferences' | 'support'>(() => {
    try {
      if (sessionStorage.getItem('krish_open_telegram_tab') === '1') {
        sessionStorage.removeItem('krish_open_telegram_tab');
        return 'telegram';
      }
      if (sessionStorage.getItem('krish_open_support_tab') === '1') {
        sessionStorage.removeItem('krish_open_support_tab');
        return 'support';
      }
      if (sessionStorage.getItem('krish_open_developer_tab') === '1') {
        sessionStorage.removeItem('krish_open_developer_tab');
        return 'developer';
      }
    } catch {}
    return 'telegram';
  });
  const [supportOrderId, setSupportOrderId] = useState<string | null>(() => {
    try {
      const oid = sessionStorage.getItem('krish_support_order_id');
      if (oid) {
        sessionStorage.removeItem('krish_support_order_id');
        return oid;
      }
    } catch {}
    return null;
  });

  useEffect(() => {
    const onOpenSupport = () => {
      try {
        sessionStorage.removeItem('krish_open_support_tab');
        const oid = sessionStorage.getItem('krish_support_order_id');
        if (oid) {
          sessionStorage.removeItem('krish_support_order_id');
          setSupportOrderId(oid);
        }
      } catch {}
      setActiveSubTab('support');
    };
    const onOpenTelegram = () => {
      try {
        sessionStorage.removeItem('krish_open_telegram_tab');
      } catch {}
      setActiveSubTab('telegram');
    };
    const onOpenDeveloper = () => {
      try {
        sessionStorage.removeItem('krish_open_developer_tab');
      } catch {}
      setActiveSubTab('developer');
    };
    window.addEventListener('krish_open_support', onOpenSupport);
    window.addEventListener('krish_open_telegram', onOpenTelegram);
    window.addEventListener('krish_open_developer', onOpenDeveloper);
    return () => {
      window.removeEventListener('krish_open_support', onOpenSupport);
      window.removeEventListener('krish_open_telegram', onOpenTelegram);
      window.removeEventListener('krish_open_developer', onOpenDeveloper);
    };
  }, []);

  // Profile data from backend
  const [settingsData, setSettingsData] = useState<WebSettingsResponse | null>(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Scroll/highlight ref when routed from Support email gate
  const emailLinkCardRef = useRef<HTMLDivElement | null>(null);
  const [highlightEmailCard, setHighlightEmailCard] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Telegram account connection state (Website view)
  const [telegramIdInput, setTelegramIdInput] = useState('');
  const [telegramOtpInput, setTelegramOtpInput] = useState('');
  const [telegramOtpSent, setTelegramOtpSent] = useState(false);
  const [isSendingTgOtp, setIsSendingTgOtp] = useState(false);
  const [isLinkingTg, setIsLinkingTg] = useState(false);
  const [tgNotice, setTgNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Mini App 3-Option Backup & Merge states
  const [isGeneratingMergeLink, setIsGeneratingMergeLink] = useState(false);
  const [generatedMergeUrl, setGeneratedMergeUrl] = useState<string | null>(null);

  const [pendingBackupEmail, setPendingBackupEmail] = useState<string | null>(null);
  const [backupEmailInput, setBackupEmailInput] = useState('');
  const [backupOtpInput, setBackupOtpInput] = useState('');
  const [backupOtpSent, setBackupOtpSent] = useState(false);
  const [isSendingBackupOtp, setIsSendingBackupOtp] = useState(false);
  const [isVerifyingBackupOtp, setIsVerifyingBackupOtp] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isEditingBackupEmail, setIsEditingBackupEmail] = useState(false);

  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [isEditingWhatsapp, setIsEditingWhatsapp] = useState(false);
  const [whatsappInput, setWhatsappInput] = useState('');
  const [isSavingWhatsapp, setIsSavingWhatsapp] = useState(false);

  const handleSaveWhatsapp = async () => {
    const clean = whatsappInput.trim();
    if (clean.length < 7 || clean.length > 20) {
      addToast('Please enter a valid WhatsApp number (7–20 characters).', 'warning', 'Invalid Number');
      return;
    }
    setIsSavingWhatsapp(true);
    try {
      const res = await webAuthApi.updateWhatsapp(clean);
      if (res?.success) {
        setSettingsData((prev) => (prev ? { ...prev, whatsapp_number: res.whatsapp_number || clean } : prev));
        setIsEditingWhatsapp(false);
        addToast('WhatsApp number updated!', 'success', 'Saved');
      } else {
        addToast(res?.error || 'Could not save WhatsApp number.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not save WhatsApp number.', 'error', 'Error');
    } finally {
      setIsSavingWhatsapp(false);
    }
  };

  const fetchSettings = useCallback(() => {
    setIsLoadingSettings(true);
    setSettingsError(null);
    webAuthApi
      .getSettings()
      .then((res) => {
        if (res.success) {
          setSettingsData(res);
        } else {
          setSettingsError(res.error || 'Could not load account settings.');
        }
      })
      .catch((err: unknown) => {
        const respErr = (err as any)?.response?.data?.error;
        setSettingsError(respErr || (err instanceof Error ? err.message : 'Could not load account settings.'));
      })
      .finally(() => setIsLoadingSettings(false));
  }, []);

  useEffect(() => {
    fetchSettings();

    if (isTelegramWebApp()) {
      webAuthApi
        .getTelegramBackupStatus()
        .then((res) => {
          if (res.success) {
            if (res.pending_backup_email) {
              setPendingBackupEmail(res.pending_backup_email);
            }
            if (res.account_link) {
              setSettingsData((prev) => ({
                ...(prev || ({} as any)),
                account_link: res.account_link,
              }));
            }
          }
        })
        .catch(() => {});
    }
  }, [fetchSettings]);

  const handleConnectEmailFromSupport = useCallback(() => {
    setActiveSubTab('telegram');
    setHighlightEmailCard(true);
    setTimeout(() => {
      emailLinkCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    setTimeout(() => {
      setHighlightEmailCard(false);
    }, 2600);
  }, []);

  const handleCopyLink = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedLink(true);
    addToast('Link copied to clipboard!', 'info', 'Copied');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleGenerate1ClickLink = async () => {
    setIsGeneratingMergeLink(true);
    try {
      const res = await webAuthApi.generateTelegramMergeToken();
      if (res.success && res.merge_url) {
        setGeneratedMergeUrl(res.merge_url);
        addToast('Fast Connect link created! Opening browser...', 'info', 'Fast Connect');
        if (window.Telegram?.WebApp?.openLink) {
          window.Telegram.WebApp.openLink(res.merge_url);
        } else {
          window.open(res.merge_url, '_blank');
        }
      } else {
        addToast(res.error || 'Failed to generate fast connect link.', 'error', 'Error');
      }
    } catch (err: unknown) {
      const errMsg = (err as any)?.response?.data?.error || (err as any)?.message || 'Network error generating merge link.';
      addToast(errMsg, 'error', 'Error');
    } finally {
      setIsGeneratingMergeLink(false);
    }
  };

  const handleRequestBackupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = backupEmailInput.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setBackupNotice({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    setIsSendingBackupOtp(true);
    setBackupNotice(null);
    try {
      const res = await webAuthApi.requestTelegramBackupEmailOtp(clean);
      if (res.success) {
        setBackupOtpSent(true);
        setBackupNotice({
          type: 'success',
          text: `Verification code sent to ${clean}. Please check your inbox.`,
        });
      } else {
        setBackupNotice({ type: 'error', text: res.error || 'Failed to send verification code.' });
      }
    } catch (err: unknown) {
      const errMsg = (err as any)?.response?.data?.error || (err as any)?.message || 'Network error requesting verification code.';
      setBackupNotice({ type: 'error', text: errMsg });
    } finally {
      setIsSendingBackupOtp(false);
    }
  };

  const handleVerifyBackupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = backupEmailInput.trim().toLowerCase();
    const cleanOtp = backupOtpInput.trim();
    if (cleanOtp.length !== 6) {
      setBackupNotice({ type: 'error', text: 'Please enter the 6-digit verification code.' });
      return;
    }
    setIsVerifyingBackupOtp(true);
    setBackupNotice(null);
    try {
      const res = await webAuthApi.verifyTelegramBackupEmailOtp({
        email: cleanEmail,
        otp_code: cleanOtp,
      });
      if (res.success) {
        if (res.merged_now) {
          setBackupNotice({
            type: 'success',
            text: 'Matched with existing website account! Your balances and orders are now combined across both platforms.',
          });
          addToast('Accounts combined successfully!', 'success', 'Merged');
          refreshUser().catch(() => {});
          webAuthApi
            .getSettings()
            .then((sRes) => {
              if (sRes.success) setSettingsData(sRes);
            })
            .catch(() => {});
        } else {
          setPendingBackupEmail(cleanEmail);
          setBackupOtpSent(false);
          setBackupEmailInput('');
          setBackupOtpInput('');
          setIsEditingBackupEmail(false);
          setBackupNotice({
            type: 'success',
            text:
              res.message ||
              'Email verified & backed up! Whenever you create or login to an account on daemonx.in with this email, your account will be automatically linked.',
          });
          addToast('Backup email verified and saved!', 'success', 'Backed Up');
        }
      } else {
        setBackupNotice({ type: 'error', text: res.error || 'Failed to verify backup code.' });
      }
    } catch (err: unknown) {
      const errMsg = (err as any)?.response?.data?.error || (err as any)?.message || 'Network error verifying backup code.';
      setBackupNotice({ type: 'error', text: errMsg });
    } finally {
      setIsVerifyingBackupOtp(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(true);
    addToast('Copied to clipboard!', 'info', 'Copied');
    setTimeout(() => setCopiedId(false), 2000);
  };

  const hasPassword = settingsData?.has_password === true;
  const isPasswordInfoReady = !isLoadingSettings && settingsData !== null;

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
          text: hasPassword
            ? 'Password updated successfully!'
            : 'Password set successfully! You can now also log in using your email and password.',
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        if (settingsData) {
          setSettingsData({ ...settingsData, has_password: true });
        }
      } else {
        setPasswordNotice({ type: 'error', text: res.error || 'Failed to change password.' });
      }
    } catch (err: unknown) {
      const errMsg = (err as any)?.response?.data?.error || (err as any)?.message || 'Network error. Please try again.';
      setPasswordNotice({ type: 'error', text: errMsg });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSendTelegramOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = telegramIdInput.trim();
    if (!cleanId || !/^\d+$/.test(cleanId)) {
      setTgNotice({ type: 'error', text: 'Please enter a valid numeric Telegram User ID.' });
      return;
    }
    if (cleanId === user.telegramId) {
      setTgNotice({ type: 'error', text: 'Cannot link an account to itself.' });
      return;
    }
    if (cleanId.length > 12) {
      setTgNotice({
        type: 'error',
        text: 'That is a 14-digit Website ID. Please enter your 9-10 digit Telegram User ID from @DeamonOTPbot.',
      });
      return;
    }

    setIsSendingTgOtp(true);
    setTgNotice(null);

    try {
      const res = await webAuthApi.requestTelegramLinkOtp(cleanId);
      if (res.success) {
        setTelegramOtpSent(true);
        setTgNotice({
          type: 'success',
          text: res.message || `A 6-digit verification code has been dispatched to Telegram ID ${cleanId} via @DeamonOTPbot. Check your Telegram chat!`,
        });
      } else {
        setTgNotice({
          type: 'error',
          text: res.error || 'Failed to send verification code to Telegram.',
        });
      }
    } catch (err: unknown) {
      const errMsg = (err as any)?.response?.data?.error || (err as any)?.message || 'Network error. Please try again.';
      setTgNotice({ type: 'error', text: errMsg });
    } finally {
      setIsSendingTgOtp(false);
    }
  };

  const handleVerifyTelegramLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = telegramIdInput.trim();
    const cleanOtp = telegramOtpInput.trim();
    if (cleanOtp.length !== 6) {
      setTgNotice({ type: 'error', text: 'Please enter the 6-digit code sent to your Telegram bot.' });
      return;
    }

    setIsLinkingTg(true);
    setTgNotice(null);

    try {
      const res = await webAuthApi.verifyTelegramLink({
        telegram_user_id: cleanId,
        otp_code: cleanOtp,
      });
      if (res.success) {
        setTgNotice({
          type: 'success',
          text: res.message || 'Telegram Account Linked! Balances and order history are now combined across both platforms.',
        });
        addToast('Telegram account linked successfully!', 'success', 'Linked');
        webAuthApi.getSettings().then((sRes) => {
          if (sRes.success) setSettingsData(sRes);
        }).catch(() => {});
        refreshUser().catch(() => {});
      } else {
        setTgNotice({
          type: 'error',
          text: res.error || 'Failed to link account. Please check the code.',
        });
      }
    } catch (err: unknown) {
      const errMsg = (err as any)?.response?.data?.error || (err as any)?.message || 'Network error during linking verification.';
      setTgNotice({ type: 'error', text: errMsg });
    } finally {
      setIsLinkingTg(false);
    }
  };

  const isTg = isTelegramWebApp();
  const isLinked = Boolean(settingsData?.account_link);

  type SubTab = 'telegram' | 'developer' | 'security' | 'profile' | 'preferences' | 'support';

  const navItems: { id: SubTab; label: string; icon: any; desc: string; badge?: string }[] = [
    {
      id: 'telegram',
      label: isTg ? 'Backup & Sync' : 'Telegram Sync',
      icon: isTg ? Globe : Smartphone,
      desc: isTg ? 'Email backup & website merge' : 'Sync bot & website balances',
    },
    {
      id: 'developer',
      label: 'Developer API',
      icon: Code,
      desc: 'REST API keys & webhooks',
    },
    {
      id: 'support',
      label: 'Support Tickets',
      icon: LifeBuoy,
      desc: 'Open tickets & chat with admin',
    },
    {
      id: 'preferences',
      label: 'Theme & Currency',
      icon: Sliders,
      desc: 'Dark/Light mode & INR/USDT',
    },
    {
      id: 'security' as SubTab,
      label: 'Security',
      icon: Key,
      desc: 'Password & active sessions',
    },
    {
      id: 'profile',
      label: 'Account Overview',
      icon: Shield,
      desc: 'ID, email & wallet status',
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto py-2 sm:py-4 px-1 sm:px-3 pb-10">
      {/* Compact Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          onClick={() => setGlobalActiveTab(isTg ? 'profile' : 'store')}
          className={
            isIvory
              ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFFFFF] border border-[#E8E6E0] text-[#111827] hover:bg-[#F7F6F2] shadow-sm transition-colors cursor-pointer'
              : 'btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer'
          }
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isTg ? 'Back to Account' : 'Back to Store'}</span>
        </button>

        {isIvory ? (
          <span className="text-xs font-medium text-[#6B7280] truncate">
            {user.firstName} &middot; <span className="font-mono">ID {user.telegramId}</span>
          </span>
        ) : settingsData?.is_verified && (settingsData?.email || user.email) ? (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
              isLight
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Email Verified</span>
          </span>
        ) : (
          <span className={`text-xs font-medium truncate ${isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
            {user.firstName} &middot; <span className="font-mono">ID {user.telegramId}</span>
          </span>
        )}
      </div>

      {/* Compact Settings Title */}
      <div className="mb-4 px-0.5">
        <h1
          className={`text-lg sm:text-xl font-extrabold tracking-tight ${
            isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'
          }`}
        >
          Account Settings
        </h1>
        <p
          className={`text-xs mt-0.5 ${
            isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-[#a1a1aa]'
          }`}
        >
          Backup &amp; sync, support tickets, theme, and account security
        </p>
      </div>

      {/* Responsive Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
        {/* Navigation */}
        <div className="md:col-span-3 md:sticky md:top-20">
          {isIvory ? (
            <>
              {/* Mobile Collapsible Sub-menu Selector (Ivory) */}
              {(() => {
                const activeItem = navItems.find((i) => i.id === activeSubTab) || navItems[0];
                const ActiveIcon = activeItem.icon;
                return (
                  <div className="md:hidden">
                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                      className="w-full p-3 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] flex items-center justify-center shrink-0">
                          <ActiveIcon className="w-4 h-4" />
                        </div>
                        <div className="text-left min-w-0">
                          <div className="text-xs font-bold text-[#111827] truncate">{activeItem.label}</div>
                          <div className="text-[11px] text-[#6B7280] truncate">{activeItem.desc}</div>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform duration-200 ${
                          isMobileMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isMobileMenuOpen && (
                      <div className="mt-2 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm divide-y divide-[#E8E6E0] overflow-hidden">
                        {navItems.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeSubTab === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setActiveSubTab(item.id);
                                setIsMobileMenuOpen(false);
                              }}
                              className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#ECFDF5] text-[#14532D]'
                                  : 'bg-[#FFFFFF] hover:bg-[#F7F6F2] text-[#374151]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#14532D]' : 'text-[#6B7280]'}`} />
                                <div className="min-w-0">
                                  <div className={`text-xs font-bold truncate ${isActive ? 'text-[#14532D]' : 'text-[#111827]'}`}>
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-[#6B7280] truncate">{item.desc}</div>
                                </div>
                              </div>
                              {isActive && <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Desktop Vertical Settings Sidebar (Ivory) */}
              <div className="hidden md:flex flex-col gap-1 p-2 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSubTab === item.id;
                  const hasBadge = 'badge' in item && Boolean(item.badge);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSubTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer border ${
                        isActive
                          ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                          : 'bg-transparent border-transparent text-[#374151] hover:bg-[#F7F6F2]'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-[#14532D] text-white'
                            : 'bg-[#F7F6F2] text-[#6B7280]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-bold truncate ${isActive ? 'text-[#14532D]' : 'text-[#111827]'}`}>
                            {item.label}
                          </span>
                          {hasBadge && (
                            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] truncate ${isActive ? 'text-[#166534]' : 'text-[#6B7280]'}`}>
                          {item.desc}
                        </span>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#14532D]' : 'text-[#9CA3AF]'}`} />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* Mobile Collapsible Sub-menu Selector (Dark / Light) */}
              {(() => {
                const activeItem = navItems.find((i) => i.id === activeSubTab) || navItems[0];
                const ActiveIcon = activeItem.icon;
                return (
                  <div className="md:hidden">
                    <button
                      type="button"
                      onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                      className={`w-full p-3 rounded-2xl border shadow-sm flex items-center justify-between gap-3 cursor-pointer ${
                        isLight
                          ? 'bg-white border-[#E5DCF4] text-[#211536]'
                          : 'bg-[#14141b] border-[#262630] text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isLight
                              ? 'bg-violet-100 text-[#7C3AED] border border-[#E5DCF4]'
                              : 'bg-[#7c3aed]/20 text-[#a78bfa] border border-[#7c3aed]/30'
                          }`}
                        >
                          <ActiveIcon className="w-4 h-4" />
                        </div>
                        <div className="text-left min-w-0">
                          <div className="text-xs font-bold truncate">{activeItem.label}</div>
                          <div className={`text-[11px] truncate ${isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                            {activeItem.desc}
                          </div>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isLight ? 'text-[#74638B]' : 'text-zinc-400'
                        } ${isMobileMenuOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {isMobileMenuOpen && (
                      <div
                        className={`mt-2 rounded-2xl border shadow-sm overflow-hidden divide-y ${
                          isLight
                            ? 'bg-white border-[#E5DCF4] divide-[#E5DCF4]'
                            : 'bg-[#14141b] border-[#262630] divide-[#262630]'
                        }`}
                      >
                        {navItems.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeSubTab === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setActiveSubTab(item.id);
                                setIsMobileMenuOpen(false);
                              }}
                              className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                                isActive
                                  ? isLight
                                    ? 'bg-[#FAF8FF] text-[#6D28D9]'
                                    : 'bg-[#7c3aed]/15 text-[#c4b5fd]'
                                  : isLight
                                  ? 'bg-white hover:bg-[#FAF8FF] text-[#514364]'
                                  : 'bg-[#14141b] hover:bg-[#1a1a24] text-zinc-300'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Icon className="w-4 h-4 shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold truncate">{item.label}</div>
                                  <div className={`text-[10px] truncate ${isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                                    {item.desc}
                                  </div>
                                </div>
                              </div>
                              {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Desktop Vertical Settings Sidebar (Dark / Light) */}
              <div className="hidden md:flex flex-col gap-1.5 pb-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSubTab === item.id;
                  const hasBadge = 'badge' in item && Boolean(item.badge);
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSubTab(item.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all shrink-0 w-full cursor-pointer ${
                        isActive
                          ? 'btn-25d-primary font-bold'
                          : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold truncate">{item.label}</span>
                          {hasBadge && (
                            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] truncate ${isActive ? 'text-white/80' : 'text-[#71717a]'}`}>
                          {item.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Main Content Area (No outer giant card wrapper — avoids card-in-card-in-card!) */}
        <div className="md:col-span-9 min-w-0">
          <div className="space-y-4">
            {/* TAB 1: PROFILE DETAILS */}
            {activeSubTab === 'support' && (
              <SupportTicketsView
                initialOrderId={supportOrderId}
                onConsumedInitialOrder={() => setSupportOrderId(null)}
                onConnectEmail={handleConnectEmailFromSupport}
              />
            )}

            {activeSubTab === 'profile' && (
              isLoadingSettings ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-3">
                  <RefreshCw className={`w-7 h-7 animate-spin ${isIvory ? 'text-[#14532D]' : 'text-[#7C3AED]'}`} />
                  <span className={`text-xs ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>Loading profile settings...</span>
                </div>
              ) : (
                <div className={isIvory ? 'p-5 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm space-y-5' : 'space-y-6'}>
                  <div>
                    <h3 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                      Profile Overview
                    </h3>
                    <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      Your official account identifier and connected contact channels.
                    </p>
                  </div>

                  {/* Account IDs Banner (Shows both Website & Telegram IDs when merged/connected) */}
                  {settingsData?.account_link ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-2 ${
                          isIvory
                            ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                            : isLight
                            ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                            : 'bg-[#1a1a24] border-[#2a2a38]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className={`text-[11px] uppercase font-mono tracking-wider ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                            Website Account ID
                          </span>
                          <div className={`text-sm sm:text-base font-bold font-mono mt-0.5 truncate ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                            {settingsData.account_link.web_user_id}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(String(settingsData.account_link!.web_user_id))}
                          className={`shrink-0 flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isIvory
                              ? 'bg-[#FFFFFF] hover:bg-[#ECFDF5] text-[#14532D] border border-[#E8E6E0]'
                              : isLight
                              ? 'bg-white hover:bg-violet-50 text-[#7C3AED] border border-[#E5DCF4] shadow-sm'
                              : 'bg-[#242432] hover:bg-[#2c2c3e] text-zinc-300'
                          }`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>

                      <div
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-2 ${
                          isIvory
                            ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                            : isLight
                            ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                            : 'bg-[#1a1a24] border-[#2a2a38]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className={`text-[11px] uppercase font-mono tracking-wider ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                            Mini App / Telegram ID
                          </span>
                          <div className={`text-sm sm:text-base font-bold font-mono mt-0.5 truncate ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                            {settingsData.account_link.telegram_user_id}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(String(settingsData.account_link!.telegram_user_id))}
                          className={`shrink-0 flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isIvory
                              ? 'bg-[#FFFFFF] hover:bg-[#ECFDF5] text-[#14532D] border border-[#E8E6E0]'
                              : isLight
                              ? 'bg-white hover:bg-violet-50 text-[#7C3AED] border border-[#E5DCF4] shadow-sm'
                              : 'bg-[#242432] hover:bg-[#2c2c3e] text-zinc-300'
                          }`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`p-4 rounded-2xl border flex items-center justify-between ${
                        isIvory
                          ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                          : isLight
                          ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                          : 'bg-[#1a1a24] border-[#2a2a38]'
                      }`}
                    >
                      <div>
                        <span className={`text-[11px] uppercase font-mono tracking-wider ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          Platform Account ID
                        </span>
                        <div className={`text-base font-bold font-mono mt-0.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                          {user.telegramId || 'N/A'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(user.telegramId)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isIvory
                            ? 'bg-[#FFFFFF] hover:bg-[#ECFDF5] text-[#14532D] border border-[#E8E6E0]'
                            : isLight
                            ? 'bg-white hover:bg-violet-50 text-[#7C3AED] border border-[#E5DCF4] shadow-sm'
                            : 'bg-[#242432] hover:bg-[#2c2c3e] text-zinc-300'
                        }`}
                      >
                        {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId ? 'Copied' : 'Copy ID'}</span>
                      </button>
                    </div>
                  )}

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className={`p-4 rounded-2xl border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : isLight ? 'bg-[#FAF8FF] border-[#E5DCF4]' : 'bg-[#1a1a24] border-[#2a2a38]'}`}>
                      <span className={`text-[11px] uppercase font-mono ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                        Account Name
                      </span>
                      <div className={`text-sm font-semibold mt-1 truncate ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                        {settingsData?.name || user.firstName || 'Not set'}
                      </div>
                    </div>

                    <div className={`p-4 rounded-2xl border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : isLight ? 'bg-[#FAF8FF] border-[#E5DCF4]' : 'bg-[#1a1a24] border-[#2a2a38]'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] uppercase font-mono ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          Email Address
                        </span>
                        {!(settingsData?.email || user.email) && (
                          <button
                            type="button"
                            onClick={() => setActiveSubTab('telegram')}
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-lg cursor-pointer transition-colors ${
                              isIvory
                                ? 'bg-[#ECFDF5] text-[#14532D] hover:bg-[#D1FAE5]'
                                : isLight
                                ? 'bg-violet-100 text-[#7C3AED] hover:bg-violet-200'
                                : 'bg-[#7c3aed]/20 text-[#a78bfa] hover:bg-[#7c3aed]/30'
                            }`}
                          >
                            Connect
                          </button>
                        )}
                      </div>
                      <div className={`text-sm font-semibold mt-1 flex items-center gap-1.5 truncate ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                        <span className="truncate">{settingsData?.email || user.email || 'None registered'}</span>
                        {(settingsData?.email || user.email) && (
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-emerald-500'}`} />
                        )}
                      </div>
                    </div>

                    <div className={`p-4 rounded-2xl border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : isLight ? 'bg-[#FAF8FF] border-[#E5DCF4]' : 'bg-[#1a1a24] border-[#2a2a38]'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] uppercase font-mono ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          WhatsApp Number
                        </span>
                        {!isEditingWhatsapp && (
                          <button
                            type="button"
                            onClick={() => {
                              setWhatsappInput(settingsData?.whatsapp_number || '');
                              setIsEditingWhatsapp(true);
                            }}
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-lg cursor-pointer transition-colors ${
                              isIvory
                                ? 'bg-[#ECFDF5] text-[#14532D] hover:bg-[#D1FAE5]'
                                : isLight
                                ? 'bg-violet-100 text-[#7C3AED] hover:bg-violet-200'
                                : 'bg-[#7c3aed]/20 text-[#a78bfa] hover:bg-[#7c3aed]/30'
                            }`}
                          >
                            {settingsData?.whatsapp_number ? 'Edit' : 'Add'}
                          </button>
                        )}
                      </div>
                      {isEditingWhatsapp ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void handleSaveWhatsapp();
                          }}
                          className="mt-1.5 flex items-center gap-1.5"
                        >
                          <input
                            type="tel"
                            autoFocus
                            value={whatsappInput}
                            onChange={(e) => setWhatsappInput(e.target.value)}
                            placeholder="+919876543210"
                            className={`min-w-0 flex-1 rounded-lg px-2.5 py-1 text-xs font-semibold border focus:outline-none ${
                              isIvory
                                ? 'bg-white border-[#E8E6E0] text-[#111827]'
                                : isLight
                                ? 'bg-white border-[#E5DCF4] text-[#211536]'
                                : 'bg-[#121217] border-[#262630] text-white'
                            }`}
                          />
                          <button
                            type="submit"
                            disabled={isSavingWhatsapp}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-50 ${
                              isIvory ? 'bg-[#14532D] text-white' : 'bg-[#7c3aed] text-white'
                            }`}
                          >
                            {isSavingWhatsapp ? '...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingWhatsapp(false)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                              isIvory ? 'text-[#6B7280]' : 'text-zinc-400'
                            }`}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <div className={`text-sm font-semibold mt-1 truncate ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                          {settingsData?.whatsapp_number || 'Not provided'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Website: Telegram Connection Prompt if not linked */}
                  {!isTelegramWebApp() && !settingsData?.account_link && (
                    <div
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                        isIvory
                          ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                          : isLight
                          ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                          : 'bg-[#1a1a24] border-[#2a2a38]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className={`text-[11px] uppercase font-mono block ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          Telegram Account
                        </span>
                        <span className={`text-xs font-semibold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                          Not connected — link your Telegram bot wallet &amp; alerts
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSubTab('telegram')}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                          isIvory
                            ? 'bg-[#14532D] hover:bg-[#166534] text-white'
                            : 'bg-[#7c3aed] hover:bg-[#6d28d9] text-white'
                        }`}
                      >
                        Connect Telegram
                      </button>
                    </div>
                  )}

                  {/* Balance Summary Card */}
                  <div
                    className={`p-5 rounded-2xl border flex items-center justify-between ${
                      isIvory
                        ? 'bg-[#ECFDF5] border-[#BBF7D0]'
                        : isLight
                        ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                        : 'bg-[#1a1a24] border-[#2a2a38]'
                    }`}
                  >
                    <div>
                      <span className={`text-[11px] uppercase font-mono ${isIvory ? 'text-[#14532D]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                        Available Wallet Balance
                      </span>
                      <div className={`text-xl font-extrabold mt-0.5 tabular-nums ${isIvory ? 'text-[#14532D]' : 'text-emerald-500'}`}>
                        {formatPrice(user.balance)}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[11px] uppercase font-mono ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                        Promo / Locked
                      </span>
                      <div className="text-base font-bold text-amber-600 mt-0.5 tabular-nums">
                        {formatPrice(user.promoBalance)}
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}

            {/* TAB 2: SECURITY (PASSWORD & ACTIVE LOGIN SESSIONS) */}
            {activeSubTab === 'security' && (
              <div className="space-y-5">
                {isTg && !isLinked ? (
                  <div
                    className={`p-5 rounded-2xl border space-y-2.5 ${
                      isIvory
                        ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                        : isLight
                        ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                        : 'bg-[#14141b] border-[#262630]'
                    }`}
                  >
                    <h3 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                      Password &amp; Authentication
                    </h3>
                    <p className={`text-xs leading-relaxed ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      Your Telegram Mini App account signs in automatically via Telegram — no password is needed here. To enable email &amp; password login on the web, connect your email under <strong>Backup &amp; Sync</strong>.
                    </p>
                    <button
                      type="button"
                      onClick={handleConnectEmailFromSupport}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        isIvory
                          ? 'bg-[#14532D] hover:bg-[#166534] text-white'
                          : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white'
                      }`}
                    >
                      <span>Open Backup &amp; Sync</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : !isPasswordInfoReady ? (
                  <div
                    className={`p-5 rounded-2xl border space-y-3 ${
                      isIvory
                        ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                        : isLight
                        ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                        : 'bg-[#14141b] border-[#262630]'
                    }`}
                  >
                    {settingsError ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <span className={isIvory || isLight ? 'text-rose-700 font-medium' : 'text-rose-300 font-medium'}>
                          {settingsError}
                        </span>
                        <button
                          type="button"
                          onClick={fetchSettings}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                            isIvory
                              ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827]'
                              : isLight
                              ? 'bg-white border border-[#E5DCF4] text-[#6D28D9]'
                              : 'bg-[#1f1f2a] border border-[#2e2e3d] text-white'
                          }`}
                        >
                          Retry
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Loading password settings...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <form
                    onSubmit={handleChangePassword}
                    className={isIvory ? 'p-5 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm space-y-5' : 'space-y-5'}
                  >
                    <div>
                      <h3 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                        Password &amp; Authentication
                      </h3>
                      <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                        {hasPassword
                          ? 'Update your account password (min. 8 characters). Changing your password signs out other web sessions.'
                          : 'Create a password (min. 8 characters) so you can also log in directly using your email and password.'}
                      </p>
                    </div>

                    {passwordNotice && (
                      <div
                        className={`p-3.5 rounded-2xl text-xs font-semibold ${
                          passwordNotice.type === 'success'
                            ? isIvory || isLight
                              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700'
                              : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                            : isIvory || isLight
                            ? 'bg-rose-500/10 border border-rose-500/30 text-rose-700'
                            : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                        }`}
                      >
                        {passwordNotice.text}
                      </div>
                    )}

                    {hasPassword && (
                      <div>
                        <label className={`block text-xs font-semibold mb-1.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                          Current Password
                        </label>
                        <div className="relative">
                          <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-500'}`} />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className={`w-full pl-10 pr-10 py-3 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 ${
                              isIvory
                                ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
                                : isLight
                                ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
                                : 'bg-[#1a1a24] border border-[#2a2a38] text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/30'
                            }`}
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className={`absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer ${isIvory ? 'text-[#6B7280] hover:text-[#111827]' : isLight ? 'text-[#74638B] hover:text-[#211536]' : 'text-zinc-500 hover:text-zinc-300'}`}
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className={`block text-xs font-semibold mb-1.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                        {hasPassword ? 'New Password' : 'Create Password'}
                      </label>
                      <div className="relative">
                        <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-500'}`} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          minLength={8}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 ${
                            isIvory
                              ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
                              : isLight
                              ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
                              : 'bg-[#1a1a24] border border-[#2a2a38] text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/30'
                          }`}
                          placeholder="Min. 8 characters"
                        />
                      </div>
                      {newPassword.length > 0 && newPassword.length < 8 && (
                        <p className={`text-[11px] mt-1 ${isIvory || isLight ? 'text-rose-600' : 'text-rose-300'}`}>
                          {8 - newPassword.length} more character{8 - newPassword.length === 1 ? '' : 's'} required.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={`block text-xs font-semibold mb-1.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                        {hasPassword ? 'Confirm New Password' : 'Confirm Password'}
                      </label>
                      <div className="relative">
                        <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-500'}`} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 ${
                            isIvory
                              ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
                              : isLight
                              ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
                              : 'bg-[#1a1a24] border border-[#2a2a38] text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/30'
                          }`}
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isChangingPassword || !newPassword || !confirmPassword || (hasPassword && !currentPassword)}
                      className={
                        isIvory
                          ? 'w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-[#14532D] hover:bg-[#166534] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm'
                          : 'w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.99] transition-all shadow-md shadow-[#7C3AED]/30 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer'
                      }
                    >
                      {isChangingPassword ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <span>{hasPassword ? 'Update Password' : 'Set Account Password'}</span>
                      )}
                    </button>
                  </form>
                )}

                <ActiveSessionsSection />
              </div>
            )}

            {/* TAB 3: TELEGRAM BOT LINKING OR WEB BACKUP */}
            {activeSubTab === 'telegram' && (
              isTg ? (
                <div className="space-y-6">
                  <div>
                    <h3 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                      Merge &amp; Backup Account to Website
                    </h3>
                    <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      Merge and backup your Telegram account to our website platform to access your balance, active OTPs, and purchase history anywhere.
                    </p>
                  </div>

                  {settingsData?.account_link ? (
                    <div className={`p-6 rounded-3xl flex flex-col items-center text-center space-y-3 ${
                      isIvory
                        ? 'bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm'
                        : isLight
                        ? 'bg-emerald-50/70'
                        : 'bg-emerald-500/[0.06]'
                    }`}>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isIvory ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]' : 'bg-emerald-500/20 text-emerald-500'
                      }`}>
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                          Account Merged with Website
                        </h4>
                        <p className={`text-xs mt-1 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          Connected to Telegram User ID: <span className={`font-mono font-bold ${isIvory ? 'text-[#14532D]' : 'text-emerald-600'}`}>{settingsData.account_link.telegram_user_id}</span>
                        </p>
                      </div>
                      <div className={`p-4 rounded-2xl text-xs text-left w-full space-y-1.5 ${
                        isIvory
                          ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#374151]'
                          : isLight
                          ? 'bg-white text-[#514364] shadow-sm'
                          : 'bg-[#14141b] text-zinc-400'
                      }`}>
                        <p>&bull; Wallet balances are merged across both website and Telegram bot.</p>
                        <p>&bull; Order history and active OTP orders are visible across both platforms in real-time.</p>
                        <p>&bull; Connected since: <span className="font-mono font-semibold">{settingsData.account_link.created_at || 'Active'}</span></p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {backupNotice && (
                        <div
                          className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                            backupNotice.type === 'success'
                              ? isIvory || isLight
                                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700'
                                : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                              : isIvory || isLight
                              ? 'bg-rose-500/10 border border-rose-500/30 text-rose-700'
                              : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                          }`}
                        >
                          {backupNotice.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                          )}
                          <span>{backupNotice.text}</span>
                        </div>
                      )}

                      {/* OPTION 1: 1-CLICK FAST CONNECT (RECOMMENDED) */}
                      <div
                        className={`p-5 rounded-3xl border transition-all space-y-3.5 ${
                          isIvory
                            ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                            : isLight
                            ? 'bg-[#FAF8FF] border-[#E5DCF4] shadow-sm'
                            : 'bg-[#181824] border-[#2e2e40] shadow-md shadow-violet-500/5'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isIvory
                                ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]'
                                : 'bg-[#7C3AED]/15 text-[#7C3AED]'
                            }`}>
                              <Zap className={`w-5 h-5 ${isIvory ? 'fill-[#14532D]' : 'fill-[#7C3AED]'}`} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                                  1-Click Fast Connect
                                </h4>
                                <span className={`text-[9px] uppercase font-mono font-black px-2 py-0.5 rounded-full border ${
                                  isIvory
                                    ? 'bg-[#ECFDF5] text-[#14532D] border-[#BBF7D0]'
                                    : 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                                }`}>
                                  Fastest
                                </span>
                              </div>
                              <p className={`text-[11px] mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                                Recommended for instant zero-typing account merge.
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className={`text-xs leading-relaxed ${isIvory ? 'text-[#374151]' : isLight ? 'text-[#514364]' : 'text-zinc-300'}`}>
                          Instantly launch <span className={`font-bold ${isIvory ? 'text-[#14532D]' : 'text-[#7C3AED]'}`}>daemonx.in</span> in your browser with a secure single-use verification link. When you sign in or create an account, your balance and order history merge automatically.
                        </p>

                        <button
                          onClick={handleGenerate1ClickLink}
                          disabled={isGeneratingMergeLink}
                          className={
                            isIvory
                              ? 'w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-[#14532D] hover:bg-[#166534] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50'
                              : 'w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md shadow-[#7C3AED]/30 cursor-pointer disabled:opacity-50'
                          }
                        >
                          {isGeneratingMergeLink ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Generating Fast Connect Link...</span>
                            </>
                          ) : (
                            <>
                              <Zap className="w-4 h-4 fill-white" />
                              <span>Connect via 1-Click Fast Link</span>
                              <ExternalLink className="w-3.5 h-3.5 ml-1" />
                            </>
                          )}
                        </button>

                        {generatedMergeUrl && (
                          <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                            isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : isLight ? 'bg-white border-[#E5DCF4]' : 'bg-[#121218] border-[#262635]'
                          }`}>
                            <span className={`text-[11px] truncate font-mono ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                              Link active (valid 15m)
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopyLink(generatedMergeUrl)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                                  isIvory
                                    ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#14532D]'
                                    : isLight
                                    ? 'bg-violet-50 text-[#7C3AED]'
                                    : 'bg-[#222230] text-zinc-300'
                                }`}
                              >
                                {copiedLink ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                              </button>
                              <a
                                href={generatedMergeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                  if (window.Telegram?.WebApp?.openLink) {
                                    e.preventDefault();
                                    window.Telegram.WebApp.openLink(generatedMergeUrl);
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white flex items-center gap-1 ${
                                  isIvory ? 'bg-[#14532D]' : 'bg-[#7C3AED]'
                                }`}
                              >
                                <span>Open</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* OPTION 2: BACKUP WITH EMAIL (ASYNC / FUTURE MERGE) */}
                      <div
                        ref={emailLinkCardRef}
                        className={`p-5 rounded-3xl border transition-all space-y-3.5 ${
                          isIvory
                            ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                            : isLight
                            ? 'bg-[#FAF8FF] border-[#E5DCF4] shadow-sm'
                            : 'bg-[#181824] border-[#2e2e40] shadow-md shadow-violet-500/5'
                        } ${
                          highlightEmailCard
                            ? isIvory
                              ? 'ring-2 ring-[#14532D] ring-offset-2 ring-offset-[#F7F6F2]'
                              : 'ring-2 ring-[#7C3AED] ring-offset-2 ring-offset-transparent'
                            : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isIvory
                                ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]'
                                : 'bg-blue-500/15 text-blue-400'
                            }`}>
                              <Mail className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                                  Backup with Email
                                </h4>
                                <span className={`text-[9px] uppercase font-mono font-black px-2 py-0.5 rounded-full border ${
                                  isIvory
                                    ? 'bg-[#ECFDF5] text-[#14532D] border-[#BBF7D0]'
                                    : 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                                }`}>
                                  Safe for Future
                                </span>
                              </div>
                              <p className={`text-[11px] mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                                Save your email now. Merge automatically whenever you create a website account.
                              </p>
                            </div>
                          </div>
                        </div>

                        {pendingBackupEmail && !isEditingBackupEmail ? (
                          <div className={`p-4 rounded-2xl border space-y-2.5 ${
                            isIvory
                              ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                              : isLight
                              ? 'bg-white border-emerald-500/30'
                              : 'bg-[#121218] border-emerald-500/30'
                          }`}>
                            <div className="flex items-center justify-between">
                              <span className={`text-[11px] uppercase font-mono font-semibold ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                                Registered Backup Email
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                                isIvory
                                  ? 'text-[#14532D] bg-[#ECFDF5] border-[#BBF7D0]'
                                  : 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30'
                              }`}>
                                <Check className="w-3 h-3" />
                                Verified &amp; Protected
                              </span>
                            </div>
                            <div className={`text-sm font-bold font-mono ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                              {pendingBackupEmail}
                            </div>
                            <p className={`text-[11px] leading-relaxed ${isIvory ? 'text-[#4B5563]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                              Your account is safe. Whenever you visit <span className="font-bold">daemonx.in</span> and log in or register with this email, your balances and orders will link automatically.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setIsEditingBackupEmail(true);
                                setBackupEmailInput(pendingBackupEmail);
                                setBackupOtpSent(false);
                              }}
                              className={`text-xs font-semibold cursor-pointer ${
                                isIvory
                                  ? 'text-[#14532D] hover:underline'
                                  : isLight
                                  ? 'text-[#7C3AED] hover:underline'
                                  : 'text-violet-400 hover:underline'
                              }`}
                            >
                              Change Backup Email &rarr;
                            </button>
                          </div>
                        ) : !backupOtpSent ? (
                          <form onSubmit={handleRequestBackupOtp} className="space-y-3">
                            <div>
                              <label className={`block text-xs font-semibold mb-1.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                                Enter Your Email Address
                              </label>
                              <div className="relative">
                                <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-500'}`} />
                                <input
                                  type="email"
                                  required
                                  value={backupEmailInput}
                                  onChange={(e) => setBackupEmailInput(e.target.value)}
                                  placeholder="name@gmail.com"
                                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs transition-all focus:outline-none focus:ring-2 ${
                                    isIvory
                                      ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
                                      : isLight
                                      ? 'bg-white border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
                                      : 'bg-[#121218] border border-[#2e2e40] text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/30'
                                  }`}
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={isSendingBackupOtp || !backupEmailInput.trim()}
                                className={
                                  isIvory
                                    ? 'flex-1 py-3 px-4 rounded-xl font-bold text-xs text-white bg-[#14532D] hover:bg-[#166534] transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50'
                                    : 'flex-1 py-3 px-4 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md shadow-blue-600/30 cursor-pointer disabled:opacity-50'
                                }
                              >
                                {isSendingBackupOtp ? (
                                  <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    <span>Sending Code...</span>
                                  </>
                                ) : (
                                  <>
                                    <Send className="w-3.5 h-3.5" />
                                    <span>Send 6-Digit Verification Code</span>
                                  </>
                                )}
                              </button>
                              {pendingBackupEmail && (
                                <button
                                  type="button"
                                  onClick={() => setIsEditingBackupEmail(false)}
                                  className={`py-3 px-3 rounded-xl text-xs font-semibold ${
                                    isLight ? 'text-[#514364] bg-white border border-[#E5DCF4]' : 'text-zinc-400 bg-[#1f1f2b]'
                                  }`}
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </form>
                        ) : (
                          <form onSubmit={handleVerifyBackupOtp} className="space-y-3">
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className={`block text-xs font-semibold ${isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                                  Enter 6-Digit Email Code
                                </label>
                                <span className={`text-[11px] font-mono ${isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                                  Sent to {backupEmailInput}
                                </span>
                              </div>
                              <input
                                type="text"
                                maxLength={6}
                                required
                                value={backupOtpInput}
                                onChange={(e) => setBackupOtpInput(e.target.value.replace(/\D/g, ''))}
                                placeholder="••••••"
                                className={`w-full px-4 py-3 rounded-xl text-center text-lg font-bold font-mono tracking-widest transition-all focus:outline-none focus:ring-2 focus:ring-violet-500/30 ${
                                  isLight
                                    ? 'bg-white border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED]'
                                    : 'bg-[#121218] border border-[#2e2e40] text-white placeholder-zinc-600 focus:border-violet-500'
                                }`}
                              />
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={isVerifyingBackupOtp || backupOtpInput.length !== 6}
                                className="flex-1 py-3 px-4 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/30 cursor-pointer disabled:opacity-50"
                              >
                                {isVerifyingBackupOtp ? (
                                  <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    <span>Verifying...</span>
                                  </>
                                ) : (
                                  <>
                                    <Check className="w-4 h-4" />
                                    <span>Verify &amp; Save Backup Email</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setBackupOtpSent(false);
                                  setBackupOtpInput('');
                                }}
                                className={`py-3 px-3 rounded-xl text-xs font-semibold ${
                                  isLight ? 'text-[#514364] bg-white border border-[#E5DCF4]' : 'text-zinc-400 bg-[#1f1f2b]'
                                }`}
                              >
                                Change
                              </button>
                            </div>
                          </form>
                        )}
                      </div>

                      {/* OPTION 3: MANUAL TELEGRAM ID (ADVANCED FALLBACK) */}
                      <div
                        className={`p-5 rounded-3xl border transition-all space-y-3.5 ${
                          isIvory
                            ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                            : isLight
                            ? 'bg-[#FAF8FF] border-[#E5DCF4] shadow-sm'
                            : 'bg-[#181824] border-[#2e2e40] shadow-md shadow-violet-500/5'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                              <Key className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className={`text-sm font-bold ${isLight ? 'text-[#211536]' : 'text-white'}`}>
                                  Manual Connect
                                </h4>
                                <span className="text-[9px] uppercase font-mono font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                                  Manual ID
                                </span>
                              </div>
                              <p className={`text-[11px] mt-0.5 ${isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                                Copy your numeric ID and enter it manually on the website.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* ID Copy Card */}
                        <div
                          className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                            isIvory
                              ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                              : isLight
                              ? 'bg-white border-[#E5DCF4]'
                              : 'bg-[#121218] border-[#262635]'
                          }`}
                        >
                          <div>
                            <span className={`text-[10px] uppercase font-mono tracking-wider ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-500'}`}>
                              Your Telegram Numeric ID
                            </span>
                            <div className={`text-sm font-bold font-mono mt-0.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                              {user.telegramId || user.id}
                            </div>
                          </div>
                          <button
                            onClick={() => handleCopy(String(user.telegramId || user.id))}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isIvory
                                ? 'bg-[#FFFFFF] hover:bg-[#ECFDF5] text-[#14532D] border border-[#E8E6E0]'
                                : isLight
                                ? 'bg-violet-50 hover:bg-violet-100 text-[#7C3AED] border border-[#E5DCF4]'
                                : 'bg-[#222230] hover:bg-[#2c2c3e] text-zinc-300'
                            }`}
                          >
                            {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedId ? 'Copied' : 'Copy ID'}</span>
                          </button>
                        </div>

                        <div className={`p-3.5 rounded-2xl border text-xs text-left w-full space-y-1.5 ${
                          isIvory
                            ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151]'
                            : isLight
                            ? 'bg-white border-[#E5DCF4] text-[#514364]'
                            : 'bg-[#121218] border-[#262635] text-zinc-400'
                        }`}>
                          <p className={`font-semibold text-[11px] ${isIvory ? 'text-[#14532D]' : 'text-violet-400'}`}>Manual steps:</p>
                          <p>1. Open <span className="font-bold">daemonx.in</span> in any browser.</p>
                          <p>2. Log in or create a website account.</p>
                          <p>3. Go to <span className="font-bold">Settings &rarr; Telegram Sync</span> and paste your ID (<span className={`font-mono font-bold ${isIvory ? 'text-[#14532D]' : 'text-violet-400'}`}>{user.telegramId || user.id}</span>).</p>
                        </div>

                        <a
                          href="https://daemonx.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            if (window.Telegram?.WebApp?.openLink) {
                              e.preventDefault();
                              window.Telegram.WebApp.openLink('https://daemonx.in');
                            }
                          }}
                          className={`w-full py-3 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            isLight
                              ? 'bg-white hover:bg-violet-50 text-[#514364] border border-[#E5DCF4]'
                              : 'bg-[#20202c] hover:bg-[#282838] text-zinc-300 border border-[#2e2e40]'
                          }`}
                        >
                          <Globe className="w-4 h-4" />
                          <span>Open daemonx.in in Browser</span>
                          <ExternalLink className="w-3.5 h-3.5 ml-1" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  ref={emailLinkCardRef}
                  className={`${isIvory ? 'p-5 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm space-y-5' : 'space-y-6'} ${
                    highlightEmailCard
                      ? isIvory
                        ? 'ring-2 ring-[#14532D] ring-offset-2 ring-offset-[#F7F6F2] rounded-2xl'
                        : 'ring-2 ring-[#7C3AED] ring-offset-2 ring-offset-transparent rounded-2xl'
                      : ''
                  }`}
                >
                  <div>
                    <h3 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                      Telegram Bot Integration
                    </h3>
                    <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      Link your Telegram Bot account with this website account to merge your wallet balance and order history.
                    </p>
                  </div>

                  {tgNotice && (
                    <div
                      className={`p-3.5 rounded-2xl text-xs font-semibold ${
                        tgNotice.type === 'success'
                          ? isIvory || isLight
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700'
                            : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                          : isIvory || isLight
                          ? 'bg-rose-500/10 border border-rose-500/30 text-rose-700'
                          : 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                      }`}
                    >
                      {tgNotice.text}
                    </div>
                  )}

                  {settingsData?.account_link ? (
                    <div className={`p-6 rounded-3xl border flex flex-col items-center text-center space-y-3 ${
                      isIvory
                        ? 'bg-[#ECFDF5] border-[#BBF7D0]'
                        : isLight
                        ? 'bg-[#FAF8FF] border-emerald-500/30'
                        : 'bg-[#1a1a24] border-emerald-500/30'
                    }`}>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isIvory ? 'bg-[#FFFFFF] border border-[#BBF7D0] text-[#14532D]' : 'bg-emerald-500/20 text-emerald-500'
                      }`}>
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                          Accounts Linked &amp; Synchronized
                        </h4>
                        <p className={`text-xs mt-1 ${isIvory ? 'text-[#4B5563]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          Connected to Telegram User ID: <span className={`font-mono font-bold ${isIvory ? 'text-[#14532D]' : 'text-emerald-600'}`}>{settingsData.account_link.telegram_user_id}</span>
                        </p>
                      </div>
                      <div className={`p-4 rounded-2xl border text-xs text-left w-full space-y-1.5 ${
                        isIvory
                          ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#374151]'
                          : isLight
                          ? 'bg-white border-[#E5DCF4] text-[#514364]'
                          : 'bg-[#14141b] border-[#2a2a38] text-zinc-400'
                      }`}>
                        <p>&bull; Wallet balances are merged across both website and Telegram bot.</p>
                        <p>&bull; Order history and active OTP orders are visible across both platforms in real-time.</p>
                        <p>&bull; Connected since: <span className="font-mono font-semibold">{settingsData.account_link.created_at || 'Active'}</span></p>
                      </div>
                    </div>
                  ) : !telegramOtpSent ? (
                    <form onSubmit={handleSendTelegramOtp} className="space-y-4">
                      <div>
                        <label className={`block text-xs font-semibold mb-1.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                          Your Telegram Numeric User ID
                        </label>
                        <input
                          type="text"
                          required
                          value={telegramIdInput}
                          onChange={(e) => setTelegramIdInput(e.target.value)}
                          placeholder="e.g. 7507183871"
                          className={`w-full px-4 py-3 rounded-xl text-sm font-mono transition-all focus:outline-none focus:ring-2 ${
                            isIvory
                              ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
                              : isLight
                              ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
                              : 'bg-[#1a1a24] border border-[#2a2a38] text-white placeholder-zinc-500 focus:border-violet-500 focus:ring-violet-500/30'
                          }`}
                        />
                        <p className={`text-[11px] mt-1.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-500'}`}>
                          Our bot will send a private 6-digit confirmation code directly to your Telegram chat to verify account ownership.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={isSendingTgOtp || !telegramIdInput.trim()}
                        className={
                          isIvory
                            ? 'w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-[#14532D] hover:bg-[#166534] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm'
                            : 'w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-[#7C3AED] hover:bg-[#6D28D9] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-md shadow-[#7C3AED]/30'
                        }
                      >
                        {isSendingTgOtp ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Send Telegram Verification Code</span>}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyTelegramLink} className="space-y-4">
                      <div>
                        <label className={`block text-xs font-semibold mb-1.5 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-zinc-300'}`}>
                          Enter 6-Digit Telegram Bot Code
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          value={telegramOtpInput}
                          onChange={(e) => setTelegramOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••••"
                          className={`w-full px-4 py-3 rounded-xl text-center text-xl font-bold font-mono tracking-widest transition-all focus:outline-none focus:ring-2 ${
                            isIvory
                              ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-[#14532D]/15'
                              : isLight
                              ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-violet-500/30'
                              : 'bg-[#1a1a24] border border-[#2a2a38] text-white placeholder-zinc-600 focus:border-violet-500 focus:ring-violet-500/30'
                          }`}
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          disabled={isLinkingTg || telegramOtpInput.length !== 6}
                          className={
                            isIvory
                              ? 'flex-1 py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-[#14532D] hover:bg-[#166534] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm'
                              : 'flex-1 py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-md shadow-emerald-600/30'
                          }
                        >
                          {isLinkingTg ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Verify &amp; Link Accounts</span>}
                        </button>
                        <button
                          type="button"
                          onClick={() => setTelegramOtpSent(false)}
                          className={`py-3.5 px-4 rounded-xl font-semibold text-xs transition-colors cursor-pointer ${
                            isIvory
                              ? 'bg-[#F7F6F2] hover:bg-[#EFECE4] text-[#374151] border border-[#E8E6E0]'
                              : isLight
                              ? 'bg-white hover:bg-violet-50 text-[#514364] border border-[#E5DCF4]'
                              : 'bg-[#1f1f2b] hover:bg-[#262635] text-zinc-300 border border-[#2a2a38]'
                          }`}
                        >
                          Change ID
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )
            )}

            {/* TAB 4: PREFERENCES & APPEARANCE */}
            {activeSubTab === 'preferences' && (
              <div className="space-y-5">
                <div>
                  <h3 className={`text-base font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                    Appearance &amp; Currency Preferences
                  </h3>
                  <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                    Customize your display theme and financial units.
                  </p>
                </div>

                {/* Theme Selector */}
                <div className={`p-4 rounded-2xl border space-y-3 ${
                  isIvory
                    ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                    : isLight
                    ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                    : 'bg-[#1a1a24] border-[#2a2a38]'
                }`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isIvory ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]' : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {isIvory ? (
                          <Sun className="w-5 h-5 text-[#14532D]" />
                        ) : isLight ? (
                          <Sun className="w-5 h-5 text-amber-500" />
                        ) : (
                          <Moon className="w-5 h-5 text-violet-400" />
                        )}
                      </div>
                      <div>
                        <div className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                          Color Theme
                        </div>
                        <div className={`text-xs ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                          Currently in {theme === 'ivory' ? 'Ivory Mode (Crisp Light)' : isLight ? 'Lavender Dream (Light Mode)' : 'Obsidian Zinc (Dark Mode)'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGlobalActiveTab('appearance')}
                      className={
                        isIvory
                          ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F7F6F2] hover:bg-[#ECFDF5] text-[#14532D] border border-[#E8E6E0] transition-colors cursor-pointer'
                          : 'btn-25d-secondary px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer'
                      }
                    >
                      Theme Previews
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { id: 'ivory', label: 'Ivory' },
                      { id: 'dark', label: 'Dark' },
                      { id: 'light', label: 'Light' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTheme(opt.id)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                          isIvory
                            ? theme === opt.id
                              ? 'bg-[#14532D] text-white border-[#14532D]'
                              : 'bg-[#F7F6F2] text-[#374151] border-[#E8E6E0] hover:bg-[#ECFDF5] hover:text-[#14532D]'
                            : theme === opt.id
                            ? 'btn-25d-primary'
                            : 'btn-25d-secondary'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Currency Selector */}
                <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 flex-wrap ${
                  isIvory
                    ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
                    : isLight
                    ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                    : 'bg-[#1a1a24] border-[#2a2a38]'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base ${
                      isIvory
                        ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]'
                        : 'bg-emerald-500/10 text-emerald-500'
                    }`}>
                      {currency === 'INR' ? '₹' : '$'}
                    </div>
                    <div>
                      <div className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                        Base Currency Preference
                      </div>
                      <div className={`text-xs ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                        Currently displaying all prices in {currency === 'INR' ? 'Indian Rupees (₹)' : 'USDT Dollars ($)'}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={toggleCurrency}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                      isIvory
                        ? 'bg-[#14532D] hover:bg-[#166534] text-white'
                        : isLight
                        ? 'bg-white text-[#7C3AED] border border-[#E5DCF4] hover:bg-violet-50'
                        : 'bg-[#242432] text-white border border-[#2a2a38] hover:bg-[#2c2c3e]'
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Switch to {currency === 'INR' ? 'USDT ($)' : 'INR (₹)'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB: DEVELOPER API */}
            {activeSubTab === 'developer' && <DeveloperApiSection />}
          </div>
        </div>
      </div>
    </div>
  );
};
