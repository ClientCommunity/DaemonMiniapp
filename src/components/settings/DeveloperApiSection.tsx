import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Key,
  Loader2,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Webhook,
} from 'lucide-react';
import { developerApi } from '../../api/endpoints';
import { useApp } from '../../context/AppContext';
import { DeveloperApiKey } from '../../types';

export const DeveloperApiSection: React.FC = () => {
  const { addToast, theme } = useApp();
  const isLight = theme === 'light';

  const [keys, setKeys] = useState<DeveloperApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const [newName, setNewName] = useState('Production Key');
  const [newIpAllowlist, setNewIpAllowlist] = useState('');
  const [newWebhookUrl, setNewWebhookUrl] = useState('');

  const [revealedSecret, setRevealedSecret] = useState<{
    rawKey: string;
    webhookSecret?: string;
  } | null>(null);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [editingKeyId, setEditingKeyId] = useState<number | null>(null);
  const [editIp, setEditIp] = useState('');
  const [editWebhook, setEditWebhook] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const loadKeys = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await developerApi.listKeys();
      if (res?.success && Array.isArray(res.keys)) {
        setKeys(res.keys);
      }
    } catch {
      // silent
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
        setRevealedSecret({ rawKey: res.raw_key, webhookSecret: res.webhook_secret });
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
    try {
      const res = await developerApi.rotateKey(keyId);
      if (res?.success && res.raw_key) {
        setRevealedSecret({ rawKey: res.raw_key });
        addToast('API key rotated! Copy the new key now.', 'success', 'Key Rotated');
        void loadKeys();
      } else {
        addToast(res?.error || 'Rotate failed.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Rotate failed.', 'error', 'Error');
    }
  };

  const handleRevoke = async (keyId: number) => {
    try {
      const res = await developerApi.revokeKey(keyId);
      if (res?.success) {
        addToast('API key revoked.', 'info', 'Revoked');
        void loadKeys();
      }
    } catch (err: any) {
      addToast(err?.message || 'Revoke failed.', 'error', 'Error');
    }
  };

  const handleSaveEdit = async (keyId: number) => {
    if (isSavingEdit) return;
    setIsSavingEdit(true);
    try {
      const res = await developerApi.updateKey(keyId, {
        ip_allowlist: editIp.trim(),
        webhook_url: editWebhook.trim(),
      });
      if (res?.success) {
        addToast('Key settings updated.', 'success', 'Saved');
        setEditingKeyId(null);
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

  const cardCls = isLight
    ? 'bg-white border border-slate-200 shadow-sm'
    : 'bg-[#14141d] border border-[#262630]';

  const inputCls = isLight
    ? 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400'
    : 'bg-[#181820] border border-[#262630] text-white placeholder-[#71717a]';

  return (
    <div className="space-y-4">
      {/* Header + Browser Docs Link */}
      <div className={`p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 ${cardCls}`}>
        <div>
          <h3 className={`text-sm font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Developer API v1
          </h3>
          <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-[#a1a1aa]'}`}>
            REST endpoints for Servers 1–5 with in-memory rate limits &amp; HMAC webhooks
          </p>
        </div>

        <a
          href="https://daemonx.in/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-25d-primary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0"
        >
          <span>Open API Docs</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* One-time Raw Key Reveal */}
      {revealedSecret && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#22c55e]">
              Save your API Key now (shown once)
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(revealedSecret.rawKey);
                setCopiedRaw(true);
                setTimeout(() => setCopiedRaw(false), 1500);
              }}
              className="btn-25d-emerald inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
            >
              {copiedRaw ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedRaw ? 'Copied' : 'Copy Key'}</span>
            </button>
          </div>
          <code className="block p-2.5 rounded-xl bg-black/40 text-xs font-mono text-white break-all select-all">
            {revealedSecret.rawKey}
          </code>
          {revealedSecret.webhookSecret && (
            <div className="text-[11px] text-[#d4d4d8]">
              Webhook Secret:{' '}
              <code className="font-mono text-amber-300 select-all">{revealedSecret.webhookSecret}</code>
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
        {isLoading ? (
          <div className={`p-5 rounded-2xl flex items-center justify-center gap-2 text-xs text-[#a1a1aa] ${cardCls}`}>
            <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
            <span>Loading API keys...</span>
          </div>
        ) : keys.length === 0 ? (
          <div className={`p-5 rounded-2xl text-center text-xs text-[#71717a] ${cardCls}`}>
            No active API keys yet. Generate one above to get started.
          </div>
        ) : (
          keys.map((k) => {
            const isEditing = editingKeyId === k.id;
            return (
              <div key={k.id} className={`p-3.5 rounded-2xl space-y-2.5 ${cardCls}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <Key className="w-4 h-4 text-[#a78bfa] shrink-0" />
                    <span className={`text-xs font-extrabold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {k.name}
                    </span>
                    <code className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#7c3aed]/15 text-[#c084fc]">
                      {k.key_prefix}...
                    </code>
                    <span className="text-[10px] text-[#71717a] font-mono">{k.rate_limit_rpm}/min</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          setEditingKeyId(null);
                        } else {
                          setEditingKeyId(k.id);
                          setEditIp(k.ip_allowlist || '');
                          setEditWebhook(k.webhook_url || '');
                        }
                      }}
                      className="btn-25d-secondary px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                      {isEditing ? 'Cancel' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRotate(k.id)}
                      title="Rotate key"
                      className="btn-25d-secondary p-1.5 rounded-lg text-[#a78bfa] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRevoke(k.id)}
                      title="Revoke key"
                      className="btn-25d-secondary p-1.5 rounded-lg text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {!isEditing ? (
                  <div className="flex flex-wrap gap-3 text-[11px] text-[#a1a1aa]">
                    <span className="inline-flex items-center gap-1">
                      <Shield className="w-3 h-3 text-[#22c55e]" />
                      IPs: {k.ip_allowlist || 'Any'}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <Webhook className="w-3 h-3 text-amber-400" />
                      Webhook: {k.webhook_url || 'None'}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={editIp}
                      onChange={(e) => setEditIp(e.target.value)}
                      placeholder="IP Allowlist (comma-separated)"
                      className={`w-full rounded-xl px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                    />
                    <input
                      type="url"
                      value={editWebhook}
                      onChange={(e) => setEditWebhook(e.target.value)}
                      placeholder="Webhook URL (https://...)"
                      className={`w-full rounded-xl px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(k.id)}
                      disabled={isSavingEdit}
                      className="btn-25d-primary px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      {isSavingEdit ? 'Saving...' : 'Save Changes'}
                    </button>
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
