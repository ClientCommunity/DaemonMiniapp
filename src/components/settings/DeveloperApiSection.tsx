import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Key,
  Loader2,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Webhook,
  X,
} from 'lucide-react';
import { isTelegramWebApp } from '../../api/client';
import { developerApi } from '../../api/endpoints';
import { useApp } from '../../context/AppContext';
import { DeveloperApiKey } from '../../types';

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback (e.g. restricted WebView)
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function formatKeyTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Never';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DeveloperApiSection: React.FC = () => {
  const { addToast, theme, setActiveTab } = useApp();
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';

  const [keys, setKeys] = useState<DeveloperApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [newName, setNewName] = useState('Production Key');
  const [newIpAllowlist, setNewIpAllowlist] = useState('');
  const [newWebhookUrl, setNewWebhookUrl] = useState('');

  const [revealedSecret, setRevealedSecret] = useState<{
    keyId: number;
    rawKey?: string;
    webhookSecret?: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<'key' | 'webhook' | 'base_url' | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [expandedKeyId, setExpandedKeyId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editIp, setEditIp] = useState('');
  const [editWebhook, setEditWebhook] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [confirmAction, setConfirmAction] = useState<{
    keyId: number;
    type: 'rotate' | 'rotate_webhook' | 'revoke';
  } | null>(null);
  const [busyKeyId, setBusyKeyId] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopySecret = async (value: string, field: 'key' | 'webhook' | 'base_url') => {
    const ok = await copyToClipboard(value);
    if (!ok) {
      addToast('Copy failed. Please select and copy manually.', 'error', 'Copy Failed');
      return;
    }
    setCopiedField(field);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null);
      copyTimerRef.current = null;
    }, 1500);
  };

  const loadKeys = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await developerApi.listKeys();
      if (res?.success && Array.isArray(res.keys)) {
        setKeys(res.keys);
      } else {
        setLoadError(res?.error || 'Could not load API keys.');
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Could not load API keys.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadKeys();
  }, [loadKeys]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreating) return;
    setIsCreating(true);
    try {
      const res = await developerApi.createKey({
        name: newName.trim() || 'Default Key',
        ip_allowlist: newIpAllowlist.trim(),
        webhook_url: newWebhookUrl.trim(),
      });
      if (res?.success && res.raw_key) {
        setCopiedField(null);
        setRevealedSecret({
          keyId: res.key?.id ?? -1,
          rawKey: res.raw_key,
          webhookSecret: res.webhook_secret,
        });
        setNewIpAllowlist('');
        setNewWebhookUrl('');
        addToast('API key generated! Copy it now — it will only be shown once.', 'success', 'Key Created');
        void loadKeys();
      } else {
        addToast(res?.error || 'Could not create API key.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not create API key.', 'error', 'Error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleRotate = async (keyId: number) => {
    if (busyKeyId === keyId) return;
    setBusyKeyId(keyId);
    try {
      const res = await developerApi.rotateKey(keyId);
      if (res?.success && res.raw_key) {
        setCopiedField(null);
        setConfirmAction(null);
        setRevealedSecret({ keyId, rawKey: res.raw_key });
        addToast('API key rotated! Copy the new key now.', 'success', 'Key Rotated');
        void loadKeys();
      } else {
        addToast(res?.error || 'Rotate failed.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Rotate failed.', 'error', 'Error');
    } finally {
      setBusyKeyId(null);
    }
  };

  const handleRotateWebhookSecret = async (keyId: number) => {
    if (busyKeyId === keyId) return;
    setBusyKeyId(keyId);
    try {
      const res = await developerApi.rotateWebhookSecret(keyId);
      if (res?.success && res.webhook_secret) {
        setCopiedField(null);
        setConfirmAction(null);
        setRevealedSecret({ keyId, webhookSecret: res.webhook_secret });
        addToast('Webhook secret rotated! Copy the new secret now.', 'success', 'Secret Rotated');
        void loadKeys();
      } else {
        addToast(res?.error || 'Webhook secret rotate failed.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Webhook secret rotate failed.', 'error', 'Error');
    } finally {
      setBusyKeyId(null);
    }
  };

  const handleRevoke = async (keyId: number) => {
    if (busyKeyId === keyId) return;
    setBusyKeyId(keyId);
    try {
      const res = await developerApi.revokeKey(keyId);
      if (res?.success) {
        setConfirmAction(null);
        setRevealedSecret((prev) => (prev && prev.keyId === keyId ? null : prev));
        if (expandedKeyId === keyId) setExpandedKeyId(null);
        addToast('API key revoked.', 'info', 'Revoked');
        void loadKeys();
      } else {
        addToast(res?.error || 'Revoke failed.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Revoke failed.', 'error', 'Error');
    } finally {
      setBusyKeyId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent, keyId: number) => {
    e.preventDefault();
    if (isSavingEdit) return;
    setIsSavingEdit(true);
    try {
      const cleanName = editName.trim();
      const res = await developerApi.updateKey(keyId, {
        ...(cleanName ? { name: cleanName } : {}),
        ip_allowlist: editIp.trim(),
        webhook_url: editWebhook.trim(),
      });
      if (res?.success) {
        if (res.webhook_secret) {
          setCopiedField(null);
          setRevealedSecret({ keyId, webhookSecret: res.webhook_secret });
          addToast('Settings saved and webhook secret generated! Copy it now.', 'success', 'Saved');
        } else {
          addToast('Key settings updated.', 'success', 'Saved');
        }
        void loadKeys();
      } else {
        addToast(res?.error || 'Update failed.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Update failed.', 'error', 'Error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const docsUrl = (() => {
    if (typeof window === 'undefined') return 'https://daemonx.in/docs';
    const base = ((import.meta as unknown as { env?: Record<string, string | undefined> })?.env?.BASE_URL || '/').replace(/\/+$/, '');
    return `${window.location.origin}${base}/docs`;
  })();

  const handleOpenDocs = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isTelegramWebApp() && window.Telegram?.WebApp?.openLink) {
      e.preventDefault();
      window.Telegram.WebApp.openLink(docsUrl);
    }
  };

  const cardCls = isLight
    ? 'bg-white border border-slate-200 shadow-sm'
    : 'bg-[#14141d] border border-[#262630]';

  const inputCls = isLight
    ? 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400'
    : 'bg-[#181820] border border-[#262630] text-white placeholder-[#71717a]';

  return (
    <div className="space-y-4">
      {/* Header + Base URL + Browser Docs Link */}
      <div className={`p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 ${cardCls}`}>
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Developer API
            </h3>
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                isLight ? 'bg-violet-100 text-violet-700' : 'bg-[#7c3aed]/20 text-[#c4b5fd]'
              }`}
            >
              v1 · 60 req/min
            </span>
          </div>
          <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-[#a1a1aa]'}`}>
            REST endpoints for Servers 1–5 with per-key &amp; per-IP rate limits and HMAC webhooks
          </p>
          <div className="flex items-center gap-2 flex-wrap pt-0.5">
            <code
              className={`text-[11px] font-mono px-2.5 py-1 rounded-lg select-all font-semibold ${
                isIvory
                  ? 'bg-[#F7F6F2] text-[#14532D] border border-[#E8E6E0]'
                  : isLight
                  ? 'bg-slate-100 text-slate-800 border border-slate-200'
                  : 'bg-black/40 text-zinc-200 border border-white/10'
              }`}
            >
              https://api.daemonx.in/api/v1
            </code>
            <button
              type="button"
              onClick={() => void handleCopySecret('https://api.daemonx.in/api/v1', 'base_url')}
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer transition-all active:scale-95 ${
                isIvory
                  ? 'bg-[#FFFFFF] hover:bg-[#F7F6F2] text-[#14532D] border-[#E8E6E0] shadow-sm'
                  : isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200 shadow-sm'
                  : 'bg-[#1f1f2a] hover:bg-[#262630] text-zinc-200 border-[#262630]'
              }`}
            >
              {copiedField === 'base_url' ? (
                <Check className="w-3 h-3 text-[#16A34A]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedField === 'base_url' ? 'Copied Base URL' : 'Copy Base URL'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.setItem('krish_open_api_history', '1');
                window.dispatchEvent(new Event('krish_open_api_history'));
              } catch {}
              setActiveTab('history');
            }}
            className="btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0"
          >
            <Clock className="w-3.5 h-3.5 text-[#a78bfa]" />
            <span>API History</span>
          </button>

          <a
            href={docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenDocs}
            className="btn-25d-primary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0"
          >
            <span>Open API Docs</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* One-time Raw Key Reveal */}
      {revealedSecret && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-extrabold text-[#22c55e]">
              {revealedSecret.rawKey
                ? `Save your API Key${revealedSecret.keyId > 0 ? ` (#${revealedSecret.keyId})` : ''} now (shown once)`
                : `Save your Webhook Secret${revealedSecret.keyId > 0 ? ` (Key #${revealedSecret.keyId})` : ''} now (shown once)`}
            </span>
            <div className="flex items-center gap-1.5">
              {revealedSecret.rawKey && (
                <button
                  type="button"
                  onClick={() => void handleCopySecret(revealedSecret.rawKey!, 'key')}
                  className="btn-25d-emerald inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  {copiedField === 'key' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedField === 'key' ? 'Copied' : 'Copy Key'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setRevealedSecret(null)}
                aria-label="Dismiss secret"
                title="Dismiss"
                className={`btn-25d-secondary p-1 rounded-lg cursor-pointer ${
                  isLight ? 'text-slate-500 hover:text-slate-900' : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {revealedSecret.rawKey && (
            <code
              className={`block p-2.5 rounded-xl text-xs font-mono break-all select-all ${
                isIvory
                  ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827]'
                  : isLight
                  ? 'bg-slate-900/5 border border-slate-200 text-slate-900'
                  : 'bg-black/40 text-white'
              }`}
            >
              {revealedSecret.rawKey}
            </code>
          )}
          {revealedSecret.webhookSecret && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-semibold ${isIvory ? 'text-[#374151]' : isLight ? 'text-slate-700' : 'text-[#d4d4d8]'}`}>
                  Webhook Secret:
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopySecret(revealedSecret.webhookSecret!, 'webhook')}
                  className="btn-25d-secondary inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  {copiedField === 'webhook' ? <Check className="w-3 h-3 text-[#22c55e]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedField === 'webhook' ? 'Copied' : 'Copy Secret'}</span>
                </button>
              </div>
              <code
                className={`block p-2 rounded-xl text-[11px] font-mono break-all select-all ${
                  isIvory
                    ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#B45309]'
                    : isLight
                    ? 'bg-slate-900/5 border border-slate-200 text-amber-700'
                    : 'bg-black/40 text-amber-300'
                }`}
              >
                {revealedSecret.webhookSecret}
              </code>
            </div>
          )}
        </div>
      )}

      {/* Create Key Form */}
      <form onSubmit={handleCreate} className={`p-4 rounded-2xl space-y-3 ${cardCls}`}>
        <div className="text-xs font-extrabold flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5 text-[#a78bfa]" />
          <span className={isLight ? 'text-slate-900' : 'text-white'}>Generate New API Key</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            maxLength={60}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Key label (e.g. Production)"
            className={`rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40 ${inputCls}`}
          />
          <input
            type="text"
            value={newIpAllowlist}
            onChange={(e) => setNewIpAllowlist(e.target.value)}
            placeholder="IP Allowlist (optional, comma-separated)"
            className={`rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40 ${inputCls}`}
          />
        </div>

        <input
          type="url"
          value={newWebhookUrl}
          onChange={(e) => setNewWebhookUrl(e.target.value)}
          placeholder="Webhook URL (optional, e.g. https://yoursite.com/webhook)"
          className={`w-full rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40 ${inputCls}`}
        />

        <button
          type="submit"
          disabled={isCreating}
          className="btn-25d-primary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Key className="w-3.5 h-3.5" />}
          <span>{isCreating ? 'Generating...' : 'Generate API Key'}</span>
        </button>
      </form>

      {/* Active Keys List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className={`text-xs font-extrabold ${isIvory ? 'text-[#111827]' : isLight ? 'text-slate-800' : 'text-zinc-200'}`}>
            Active API Keys ({keys.length}/5)
          </span>
        </div>
        {isLoading ? (
          <div
            className={`p-5 rounded-2xl flex items-center justify-center gap-2 text-xs ${
              isLight ? 'text-slate-500' : 'text-[#a1a1aa]'
            } ${cardCls}`}
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
            <span>Loading API keys...</span>
          </div>
        ) : loadError ? (
          <div className={`p-4 rounded-2xl border border-red-500/30 bg-red-500/10 flex flex-wrap items-center justify-between gap-3 text-xs`}>
            <div className="flex items-center gap-2 text-red-400 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="break-words">{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadKeys()}
              className="btn-25d-secondary px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        ) : keys.length === 0 ? (
          <div className={`p-5 rounded-2xl text-center text-xs text-[#71717a] ${cardCls}`}>
            No active API keys yet. Generate one above to get started.
          </div>
        ) : (
          keys.map((k) => {
            const isExpanded = expandedKeyId === k.id;
            const isBusy = busyKeyId === k.id;
            const pendingConfirm = confirmAction?.keyId === k.id ? confirmAction.type : null;

            const toggleExpand = () => {
              if (isExpanded) {
                setExpandedKeyId(null);
                setConfirmAction(null);
              } else {
                setConfirmAction(null);
                setExpandedKeyId(k.id);
                setEditName(k.name || '');
                setEditIp(k.ip_allowlist || '');
                setEditWebhook(k.webhook_url || '');
              }
            };

            return (
              <div key={k.id} className={`rounded-2xl overflow-hidden transition-all ${cardCls}`}>
                {/* Key Summary Card */}
                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      <Key className="w-4 h-4 text-[#a78bfa] shrink-0" />
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isLight ? 'bg-slate-100 text-slate-700' : 'bg-white/10 text-zinc-300'
                        }`}
                      >
                        ID #{k.id}
                      </span>
                      <span className={`text-xs font-extrabold truncate max-w-[160px] sm:max-w-xs ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {k.name}
                      </span>
                      <code
                        className={`text-[11px] font-mono px-2 py-0.5 rounded shrink-0 ${
                          isLight ? 'bg-violet-100 text-violet-700' : 'bg-[#7c3aed]/15 text-[#c084fc]'
                        }`}
                      >
                        {k.key_prefix}...
                      </code>
                      <span className="text-[10px] text-[#71717a] font-mono shrink-0">{k.rate_limit_rpm}/min</span>
                    </div>

                    <button
                      type="button"
                      onClick={toggleExpand}
                      aria-expanded={isExpanded}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer transition-colors ${
                        isExpanded
                          ? 'btn-25d-primary'
                          : 'btn-25d-secondary text-[#a78bfa]'
                      }`}
                    >
                      {isExpanded ? <X className="w-3 h-3" /> : <Settings className="w-3 h-3" />}
                      <span>{isExpanded ? 'Close' : 'Manage'}</span>
                    </button>
                  </div>

                  <div
                    className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] ${
                      isLight ? 'text-slate-600' : 'text-[#a1a1aa]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Shield className="w-3 h-3 text-[#22c55e] shrink-0" />
                      <span>IPs: {k.ip_allowlist || 'Any'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
                      <Webhook className="w-3 h-3 text-amber-400 shrink-0" />
                      <span className="truncate">
                        Webhook: {k.webhook_url ? k.webhook_url : 'Not configured'}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#a78bfa] shrink-0" />
                      <span>Created: {formatKeyTimestamp(k.created_at)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span>Last used: {formatKeyTimestamp(k.last_used_at)}</span>
                    </span>
                  </div>
                </div>

                {/* Expanded Management Panel */}
                {isExpanded && (
                  <div
                    className={`px-3.5 pb-3.5 pt-3 border-t space-y-3 ${
                      isIvory
                        ? 'border-[#E8E6E0] bg-[#F7F6F2]'
                        : isLight
                        ? 'border-slate-200 bg-slate-50/60'
                        : 'border-white/10 bg-black/20'
                    }`}
                  >
                    <form onSubmit={(e) => void handleSaveEdit(e, k.id)} className="space-y-2">
                      <div className={`text-[11px] font-bold ${isLight ? 'text-slate-700' : 'text-zinc-300'}`}>
                        Key #{k.id} Settings
                      </div>
                      <input
                        type="text"
                        maxLength={60}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Key name"
                        className={`w-full rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40 ${inputCls}`}
                      />
                      <input
                        type="text"
                        value={editIp}
                        onChange={(e) => setEditIp(e.target.value)}
                        placeholder="IP Allowlist (comma-separated, leave blank for any IP)"
                        className={`w-full rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40 ${inputCls}`}
                      />
                      <input
                        type="url"
                        value={editWebhook}
                        onChange={(e) => setEditWebhook(e.target.value)}
                        placeholder="Webhook URL (https://..., leave blank to disable)"
                        className={`w-full rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/40 ${inputCls}`}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={isSavingEdit}
                          className="btn-25d-primary px-3.5 py-1.5 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                        >
                          {isSavingEdit ? 'Saving...' : 'Save Changes'}
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setConfirmAction((prev) =>
                                prev?.keyId === k.id && prev.type === 'rotate'
                                  ? null
                                  : { keyId: k.id, type: 'rotate' }
                              )
                            }
                            className="btn-25d-secondary inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[#a78bfa] disabled:opacity-50 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Rotate Key</span>
                          </button>

                          {k.webhook_url && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setConfirmAction((prev) =>
                                  prev?.keyId === k.id && prev.type === 'rotate_webhook'
                                    ? null
                                    : { keyId: k.id, type: 'rotate_webhook' }
                                )
                              }
                              className="btn-25d-secondary inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-amber-400 disabled:opacity-50 cursor-pointer"
                            >
                              <Webhook className="w-3 h-3" />
                              <span>Rotate Webhook Secret</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setConfirmAction((prev) =>
                                prev?.keyId === k.id && prev.type === 'revoke'
                                  ? null
                                  : { keyId: k.id, type: 'revoke' }
                              )
                            }
                            className="btn-25d-secondary inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-red-400 disabled:opacity-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Revoke</span>
                          </button>
                        </div>
                      </div>
                    </form>

                    {pendingConfirm && (
                      <div
                        className={`p-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-[11px] ${
                          pendingConfirm === 'revoke'
                            ? isLight
                              ? 'bg-red-50 border-red-200 text-red-700'
                              : 'bg-red-500/10 border-red-500/30 text-red-300'
                            : isLight
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        }`}
                      >
                        <span>
                          {pendingConfirm === 'rotate'
                            ? 'Rotating immediately invalidates the current API key. Continue?'
                            : pendingConfirm === 'rotate_webhook'
                              ? 'Rotating immediately replaces the current Webhook Secret (your API key stays active). Continue?'
                              : 'Revoking permanently disables this API key. Continue?'}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              pendingConfirm === 'rotate'
                                ? void handleRotate(k.id)
                                : pendingConfirm === 'rotate_webhook'
                                  ? void handleRotateWebhookSecret(k.id)
                                  : void handleRevoke(k.id)
                            }
                            className={`px-2.5 py-1 rounded-lg font-bold text-white disabled:opacity-50 cursor-pointer ${
                              pendingConfirm === 'revoke'
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-amber-600 hover:bg-amber-700'
                            }`}
                          >
                            {isBusy
                              ? pendingConfirm === 'revoke'
                                ? 'Revoking...'
                                : 'Rotating...'
                              : pendingConfirm === 'rotate'
                                ? 'Confirm Rotate Key'
                                : pendingConfirm === 'rotate_webhook'
                                  ? 'Confirm Rotate Secret'
                                  : 'Confirm Revoke'}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmAction(null)}
                            className="btn-25d-secondary px-2 py-1 rounded-lg font-bold disabled:opacity-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
