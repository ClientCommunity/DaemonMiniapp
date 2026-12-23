import React, { useEffect, useState, useCallback } from 'react';
import {
  adminApi,
  PendingDeposit,
  FampayGateway,
  CustomPayment,
} from '../../../api/adminApi';
import { useApp } from '../../../context/AppContext';
import { useAdmin } from '../../../context/AdminContext';
import { useAdminConfirmDialog } from '../AdminConfirmModal';
import { useAdminBackButton, useAdminOverlayBehavior, triggerAdminHaptic } from '../useAdminBackButton';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Copy,
  Clock,
  Trash2,
  RefreshCw,
  QrCode,
  Sliders,
  Zap,
  Image as ImageIcon,
  ZoomIn,
  X,
  Loader2,
  Wallet,
  Send,
  ExternalLink,
} from 'lucide-react';

interface DepositProofThumbnailProps {
  depositId: number;
  onOpenFull: () => void;
}

const DepositProofThumbnail: React.FC<DepositProofThumbnailProps> = ({ depositId, onOpenFull }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setLoading(true);
    setError(false);

    adminApi
      .fetchDepositProofBlobUrl(depositId)
      .then((url) => {
        if (!active) {
          window.URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setBlobUrl(url);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        window.URL.revokeObjectURL(createdUrl);
      }
    };
  }, [depositId]);

  return (
    <div className="bg-[#121217] border border-[#7c3aed]/35 rounded-xl p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#a78bfa] flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Payment Screenshot Proof</span>
        </span>
        {blobUrl && (
          <button
            type="button"
            onClick={onOpenFull}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-[#c4b5fd] hover:text-white bg-[#7c3aed]/20 hover:bg-[#7c3aed]/35 px-2 py-1 rounded-lg transition-colors cursor-pointer"
          >
            <ZoomIn className="w-3 h-3" />
            <span>View Full</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-28 rounded-lg bg-[#0b0b0e] border border-[#262630] flex items-center justify-center gap-2 text-[11px] text-[#71717a]">
          <Loader2 className="w-4 h-4 animate-spin text-[#8b5cf6]" />
          <span>Loading screenshot...</span>
        </div>
      ) : error || !blobUrl ? (
        <div className="h-20 rounded-lg bg-[#0b0b0e] border border-[#262630] flex items-center justify-center text-[11px] text-[#71717a]">
          Screenshot preview unavailable (check Telegram Bot)
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenFull}
          className="w-full rounded-lg overflow-hidden bg-black/50 border border-[#262630] hover:border-[#7c3aed]/60 transition-all max-h-48 flex items-center justify-center cursor-pointer group relative"
        >
          <img
            src={blobUrl}
            alt={`Deposit #${depositId} proof`}
            className="max-h-48 w-auto object-contain"
          />
          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/75 text-[10px] font-bold text-white opacity-90 group-hover:opacity-100 flex items-center gap-1">
            <ZoomIn className="w-3 h-3" /> Tap to zoom
          </span>
        </button>
      )}
    </div>
  );
};

interface ProofLightboxModalProps {
  depositId: number;
  amount: number;
  userId: number;
  onClose: () => void;
}

const ProofLightboxModal: React.FC<ProofLightboxModalProps> = ({
  depositId,
  amount,
  userId,
  onClose,
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useAdminBackButton(true, onClose);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setLoading(true);
    setError(false);

    adminApi
      .fetchDepositProofBlobUrl(depositId)
      .then((url) => {
        if (!active) {
          window.URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setBlobUrl(url);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        window.URL.revokeObjectURL(createdUrl);
      }
    };
  }, [depositId]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#14141c] border border-[#2d2d40] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#262635] flex items-center justify-between gap-2 bg-[#12121a]">
          <div>
            <h4 className="text-sm font-bold text-white">
              Deposit #{depositId} — ₹{amount}
            </h4>
            <span className="text-[11px] font-mono text-[#a1a1aa]">
              User #{userId} • Payment Screenshot Proof
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#1f1f2b] hover:bg-[#2a2a3a] text-[#a1a1aa] hover:text-white cursor-pointer min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
            aria-label="Close screenshot viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 overflow-auto flex items-center justify-center bg-black/60 flex-1 min-h-[240px]">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
              <Loader2 className="w-5 h-5 animate-spin text-[#8b5cf6]" />
              <span>Loading full screenshot...</span>
            </div>
          ) : error || !blobUrl ? (
            <div className="text-xs text-rose-300">
              Screenshot could not be loaded or has expired.
            </div>
          ) : (
            <img
              src={blobUrl}
              alt={`Deposit #${depositId} full screenshot`}
              className="max-w-full max-h-[75vh] object-contain rounded-lg"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const PaymentsHubTab: React.FC = () => {
  const { addToast } = useApp();
  const { openUserInAdmin, refreshUrgentBadges } = useAdmin();
  const { confirm, dialog: confirmDialog } = useAdminConfirmDialog();
  const [activeSection, setActiveSection] = useState<'pending' | 'fampay' | 'bsc' | 'custom' | 'limits'>('pending');

  // ============================================================================
  // 1. PENDING DEPOSIT REVIEW QUEUE STATE
  // ============================================================================
  const [pendingDeposits, setPendingDeposits] = useState<PendingDeposit[]>([]);
  const [pendingLoading, setPendingLoading] = useState<boolean>(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState<boolean>(false);
  const [rejectingDeposit, setRejectingDeposit] = useState<PendingDeposit | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('UTR verification failed / not credited');
  const [proofLightbox, setProofLightbox] = useState<{
    depositId: number;
    amount: number;
    userId: number;
  } | null>(null);

  // Per-action in-flight guards to prevent duplicate mutations on slow mobile networks
  const [creatingFampay, setCreatingFampay] = useState(false);
  const [busyFampayId, setBusyFampayId] = useState<number | null>(null);
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [busyCustomId, setBusyCustomId] = useState<number | null>(null);
  const [savingBscSettings, setSavingBscSettings] = useState(false);
  const [savingMinDeposits, setSavingMinDeposits] = useState(false);

  useAdminOverlayBehavior(
    Boolean(rejectModalOpen && rejectingDeposit),
    () => setRejectModalOpen(false),
    processingId !== null
  );

  useEffect(() => {
    if (!proofLightbox) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setProofLightbox(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [proofLightbox]);

  const loadPendingDeposits = useCallback(async () => {
    setPendingLoading(true);
    try {
      const res = await adminApi.getPendingDeposits();
      if (res?.success && res.deposits) {
        setPendingDeposits(res.deposits);
      }
    } catch {
      addToast('Failed to load pending deposit review queue', 'error');
    } finally {
      setPendingLoading(false);
    }
  }, [addToast]);

  const handleApproveDeposit = async (dep: PendingDeposit) => {
    const depId = dep.deposit_id ?? (dep as any).id;
    if (!depId) {
      addToast('Invalid deposit ID', 'error');
      return;
    }
    const ok = await confirm({
      title: 'Approve Deposit?',
      message: `Approve deposit of ₹${dep.amount} for User #${dep.user_id}? This will atomically credit their wallet.`,
      confirmLabel: 'Approve & Credit',
      variant: 'primary',
    });
    if (!ok) return;
    setProcessingId(depId);
    try {
      const res = await adminApi.approveDeposit(depId, dep.amount);
      if (res?.success) {
        triggerAdminHaptic('success');
        addToast(`Deposit #${depId} approved and credited ₹${dep.amount}!`, 'success');
        setPendingDeposits((prev) => prev.filter((d) => (d.deposit_id ?? (d as any).id) !== depId));
        setProofLightbox((curr) => (curr?.depositId === depId ? null : curr));
        void refreshUrgentBadges();
      } else {
        addToast(res?.message || (res as any)?.error || 'Failed to approve deposit', 'error');
      }
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Error executing deposit approval';
      addToast(msg, 'error');
      if (/already|not found/i.test(msg)) {
        setPendingDeposits((prev) => prev.filter((d) => (d.deposit_id ?? (d as any).id) !== depId));
        setProofLightbox((curr) => (curr?.depositId === depId ? null : curr));
        void refreshUrgentBadges();
      }
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenRejectModal = (dep: PendingDeposit) => {
    setRejectingDeposit(dep);
    setRejectReason('UTR verification failed / amount mismatch');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!rejectingDeposit) return;
    const depId = rejectingDeposit.deposit_id ?? (rejectingDeposit as any).id;
    if (!depId) {
      addToast('Invalid deposit ID', 'error');
      return;
    }
    setProcessingId(depId);
    try {
      const res = await adminApi.rejectDeposit(depId, rejectReason.trim());
      if (res?.success) {
        triggerAdminHaptic('warning');
        addToast(`Deposit #${depId} rejected.`, 'info');
        setPendingDeposits((prev) => prev.filter((d) => (d.deposit_id ?? (d as any).id) !== depId));
        setProofLightbox((curr) => (curr?.depositId === depId ? null : curr));
        void refreshUrgentBadges();
        setRejectModalOpen(false);
        setRejectingDeposit(null);
      } else {
        addToast(res?.message || (res as any)?.error || 'Failed to reject deposit', 'error');
      }
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Error rejecting deposit';
      addToast(msg, 'error');
      if (/already|not found/i.test(msg)) {
        setPendingDeposits((prev) => prev.filter((d) => (d.deposit_id ?? (d as any).id) !== depId));
        setProofLightbox((curr) => (curr?.depositId === depId ? null : curr));
        void refreshUrgentBadges();
        setRejectModalOpen(false);
        setRejectingDeposit(null);
      }
    } finally {
      setProcessingId(null);
    }
  };

  // ============================================================================
  // 2. FAMPAY GATEWAYS STATE
  // ============================================================================
  const [fampayGateways, setFampayGateways] = useState<FampayGateway[]>([]);
  const [fampayMasterStatus, setFampayMasterStatus] = useState<string>('on');
  const [upiStatus, setUpiStatus] = useState<string>('on');
  const [cwalletStatus, setCwalletStatus] = useState<string>('on');
  const [isTogglingMaster, setIsTogglingMaster] = useState<boolean>(false);
  const [newFpName, setNewFpName] = useState('');
  const [newFpUpi, setNewFpUpi] = useState('');
  const [newFpPayName, setNewFpPayName] = useState('');
  const [newFpMin, setNewFpMin] = useState('10');
  const [newFpMax, setNewFpMax] = useState('10000');
  const [newFpGmail, setNewFpGmail] = useState('');
  const [newFpAppPass, setNewFpAppPass] = useState('');

  const loadFampayGateways = useCallback(async () => {
    try {
      const [res, settingsRes] = await Promise.all([
        adminApi.getFampayGateways(),
        adminApi.getSettings(),
      ]);
      if (res?.success && res.gateways) {
        setFampayGateways(res.gateways);
      }
      if (settingsRes?.success && settingsRes.settings) {
        setFampayMasterStatus(settingsRes.settings.fampay_status || 'on');
        setUpiStatus(settingsRes.settings.upi_status || 'on');
        setCwalletStatus(settingsRes.settings.cwallet_status || 'on');
      }
    } catch {
      addToast('Failed to load FamPay gateways', 'error');
    }
  }, [addToast]);

  const handleToggleUpiStatus = async () => {
    const nextStatus = upiStatus === 'on' ? 'off' : 'on';
    try {
      const res = await adminApi.updateSetting('upi_status', nextStatus);
      if (res?.success) {
        setUpiStatus(nextStatus);
        addToast(`UPI Direct switched ${nextStatus.toUpperCase()}!`, 'success');
      }
    } catch {
      addToast('Error updating UPI status', 'error');
    }
  };

  const handleToggleCwalletStatus = async () => {
    const nextStatus = cwalletStatus === 'on' ? 'off' : 'on';
    try {
      const res = await adminApi.updateSetting('cwallet_status', nextStatus);
      if (res?.success) {
        setCwalletStatus(nextStatus);
        addToast(`Cwallet switched ${nextStatus.toUpperCase()}!`, 'success');
      }
    } catch {
      addToast('Error updating Cwallet status', 'error');
    }
  };

  const handleToggleMasterFampay = async () => {
    const nextStatus = fampayMasterStatus === 'on' ? 'off' : 'on';
    setIsTogglingMaster(true);
    try {
      const res = await adminApi.updateSetting('fampay_status', nextStatus);
      if (res?.success) {
        setFampayMasterStatus(nextStatus);
        addToast(`FamPay Automatic Deposits switched ${nextStatus.toUpperCase()}!`, 'success');
      } else {
        addToast('Failed to update FamPay master switch', 'error');
      }
    } catch {
      addToast('Error updating FamPay master switch', 'error');
    } finally {
      setIsTogglingMaster(false);
    }
  };

  const handleToggleFampay = async (id: number) => {
    if (busyFampayId === id) return;
    setBusyFampayId(id);
    try {
      const res = await adminApi.toggleFampayGateway(id);
      if (res?.success) {
        setFampayGateways((prev) =>
          prev.map((g) => (g.id === id ? { ...g, enabled: res.enabled ? 1 : 0 } : g))
        );
        addToast(`Gateway ${res.enabled ? 'Enabled' : 'Disabled'}`, 'success');
      }
    } catch {
      addToast('Failed to toggle FamPay gateway', 'error');
    } finally {
      setBusyFampayId((curr) => (curr === id ? null : curr));
    }
  };

  const handleDeleteFampay = async (id: number) => {
    if (busyFampayId === id) return;
    const ok = await confirm({
      title: 'Delete FamPay Gateway',
      message: 'Are you sure you want to delete this FamPay gateway?',
      confirmLabel: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    setBusyFampayId(id);
    try {
      const res = await adminApi.deleteFampayGateway(id);
      if (res?.success) {
        setFampayGateways((prev) => prev.filter((g) => g.id !== id));
        addToast('FamPay gateway deleted', 'success');
      }
    } catch {
      addToast('Failed to delete FamPay gateway', 'error');
    } finally {
      setBusyFampayId((curr) => (curr === id ? null : curr));
    }
  };

  const handleCreateFampay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingFampay) return;
    if (!newFpName || !newFpUpi) {
      addToast('Gateway Name and UPI ID are required', 'error');
      return;
    }
    setCreatingFampay(true);
    try {
      const res = await adminApi.createFampayGateway({
        name: newFpName.trim(),
        upi_id: newFpUpi.trim(),
        payment_name: newFpPayName.trim() || newFpName.trim(),
        min_deposit: parseFloat(newFpMin) || 10,
        max_deposit: parseFloat(newFpMax) || 10000,
        gmail: newFpGmail.trim() || undefined,
        app_password: newFpAppPass.trim() || undefined,
      });
      if (res?.success) {
        addToast(`FamPay Gateway "${newFpName}" created`, 'success');
        setNewFpName('');
        setNewFpUpi('');
        setNewFpPayName('');
        setNewFpGmail('');
        setNewFpAppPass('');
        loadFampayGateways();
      }
    } catch {
      addToast('Failed to create FamPay gateway', 'error');
    } finally {
      setCreatingFampay(false);
    }
  };

  // ============================================================================
  // 3. CUSTOM PAYMENTS STATE
  // ============================================================================
  const [customPayments, setCustomPayments] = useState<CustomPayment[]>([]);
  const [newCpName, setNewCpName] = useState('');
  const [newCpCaption, setNewCpCaption] = useState('');
  const [newCpQr, setNewCpQr] = useState('');

  const loadCustomPayments = useCallback(async () => {
    try {
      const res = await adminApi.getCustomPayments();
      if (res?.success && res.payments) {
        setCustomPayments(res.payments);
      }
    } catch {
      addToast('Failed to load custom payment gateways', 'error');
    }
  }, [addToast]);

  const handleToggleCustomPayment = async (id: number) => {
    if (busyCustomId === id) return;
    setBusyCustomId(id);
    try {
      const res = await adminApi.toggleCustomPayment(id);
      if (res?.success) {
        setCustomPayments((prev) =>
          prev.map((p) => (p.id === id ? { ...p, enabled: p.enabled ? 0 : 1 } : p))
        );
        addToast('Custom payment status updated', 'success');
      }
    } catch {
      addToast('Failed to toggle custom payment', 'error');
    } finally {
      setBusyCustomId((curr) => (curr === id ? null : curr));
    }
  };

  const handleDeleteCustomPayment = async (id: number) => {
    if (busyCustomId === id) return;
    const ok = await confirm({
      title: 'Delete Custom Payment',
      message: 'Are you sure you want to delete this custom payment method?',
      confirmLabel: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    setBusyCustomId(id);
    try {
      const res = await adminApi.deleteCustomPayment(id);
      if (res?.success) {
        setCustomPayments((prev) => prev.filter((p) => p.id !== id));
        addToast('Custom payment removed', 'success');
      }
    } catch {
      addToast('Failed to delete custom payment', 'error');
    } finally {
      setBusyCustomId((curr) => (curr === id ? null : curr));
    }
  };

  const handleCreateCustomPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingCustom) return;
    if (!newCpName.trim()) {
      addToast('Payment name is required', 'error');
      return;
    }
    setCreatingCustom(true);
    try {
      const res = await adminApi.createCustomPayment({
        name: newCpName.trim(),
        caption: newCpCaption.trim(),
        qr_file_id: newCpQr.trim() || undefined,
      });
      if (res?.success) {
        addToast(`Custom payment "${newCpName}" created`, 'success');
        setNewCpName('');
        setNewCpCaption('');
        setNewCpQr('');
        loadCustomPayments();
      }
    } catch {
      addToast('Failed to create custom payment', 'error');
    } finally {
      setCreatingCustom(false);
    }
  };

  // ============================================================================
  // 4. MINIMUM DEPOSIT THRESHOLDS STATE
  // ============================================================================
  const [minDeposit, setMinDeposit] = useState('50');
  const [minUpiDep, setMinUpiDep] = useState('50');
  const [minCwDep, setMinCwDep] = useState('50');
  const [fampayMinDep, setFampayMinDep] = useState('10');

  // ============================================================================
  // 5. BSC USDT (BEP-20) GATEWAY, WALLET BALANCE & WITHDRAWAL STATE
  // ============================================================================
  const [bscUsdtStatus, setBscUsdtStatus] = useState<string>('on');
  const [bscBonusStatus, setBscBonusStatus] = useState<string>('on');
  const [bscBonusPercent, setBscBonusPercent] = useState<string>('1');
  const [usdtInrRate, setUsdtInrRate] = useState<string>('95');
  const [bscWalletLoading, setBscWalletLoading] = useState<boolean>(false);
  const [bscWalletAddress, setBscWalletAddress] = useState<string>('0xcCcF24453F22f624Bda9A88E3fe5bB9877132caE');
  const [bscBnbBalance, setBscBnbBalance] = useState<string>('0');
  const [bscUsdtBalance, setBscUsdtBalance] = useState<string>('0');
  const [bscUsdcBalance, setBscUsdcBalance] = useState<string>('0');
  const [withdrawAddress, setWithdrawAddress] = useState<string>('');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawingBsc, setWithdrawingBsc] = useState<boolean>(false);
  const [lastWithdrawTx, setLastWithdrawTx] = useState<string>('');

  const loadMinDepositSettings = useCallback(async () => {
    try {
      const res = await adminApi.getMinDepositSettings();
      if (res?.success) {
        if (res.min_deposit !== undefined) setMinDeposit(String(res.min_deposit));
        if (res.min_upi_dep !== undefined) setMinUpiDep(String(res.min_upi_dep));
        if (res.min_cw_dep !== undefined) setMinCwDep(String(res.min_cw_dep));
        if (res.fampay_min_dep !== undefined) setFampayMinDep(String(res.fampay_min_dep));
        if (res.usdt_inr_rate !== undefined) setUsdtInrRate(String(res.usdt_inr_rate));
        if (res.bsc_usdt_status !== undefined) setBscUsdtStatus(String(res.bsc_usdt_status));
        if (res.bsc_usdt_bonus_status !== undefined) setBscBonusStatus(String(res.bsc_usdt_bonus_status));
        if (res.bsc_usdt_bonus_percent !== undefined) setBscBonusPercent(String(res.bsc_usdt_bonus_percent));
      }
    } catch {
      addToast('Failed to load minimum deposit settings', 'error');
    }
  }, [addToast]);

  const loadBscWalletBalance = useCallback(async () => {
    setBscWalletLoading(true);
    try {
      const res = await adminApi.getBscWallet();
      if (res?.success) {
        if (res.address) setBscWalletAddress(res.address);
        const bal = res.balances || {};
        setBscBnbBalance(String(bal.bnb?.bnb ?? '0'));
        setBscUsdtBalance(String(bal.usdt?.amount ?? '0'));
        setBscUsdcBalance(String(bal.usdc?.amount ?? '0'));
      } else {
        addToast(res?.error || 'Failed to fetch BSC wallet balance', 'error');
      }
    } catch {
      addToast('Failed to reach BSC wallet balance API', 'error');
    } finally {
      setBscWalletLoading(false);
    }
  }, [addToast]);

  const handleToggleBscStatus = async () => {
    const nextStatus = bscUsdtStatus === 'on' ? 'off' : 'on';
    try {
      const res = await adminApi.updateSetting('bsc_usdt_status', nextStatus);
      if (res?.success) {
        setBscUsdtStatus(nextStatus);
        addToast(`USDT (BEP-20) Auto-Deposit switched ${nextStatus.toUpperCase()}!`, 'success');
      }
    } catch {
      addToast('Failed to update USDT (BEP-20) status', 'error');
    }
  };

  const handleToggleBscBonusStatus = async () => {
    const nextStatus = bscBonusStatus === 'on' ? 'off' : 'on';
    try {
      const res = await adminApi.updateSetting('bsc_usdt_bonus_status', nextStatus);
      if (res?.success) {
        setBscBonusStatus(nextStatus);
        addToast(`USDT Auto-Deposit Offer switched ${nextStatus.toUpperCase()}!`, 'success');
      }
    } catch {
      addToast('Failed to update USDT Auto-Deposit Offer status', 'error');
    }
  };

  const handleSaveBscSettings = async () => {
    if (savingBscSettings) return;
    const rate = parseFloat(usdtInrRate);
    const minCw = parseInt(minCwDep, 10);
    const bonusPct = parseFloat(bscBonusPercent);
    if (!Number.isFinite(rate) || rate <= 0) {
      addToast('Please enter a valid positive USDT/INR exchange rate.', 'error');
      return;
    }
    if (!Number.isFinite(bonusPct) || bonusPct < 0 || bonusPct > 100) {
      addToast('Bonus offer percentage must be between 0% and 100%.', 'error');
      return;
    }
    setSavingBscSettings(true);
    try {
      const res = await adminApi.updateMinDepositSettings({
        usdt_inr_rate: rate,
        min_cw_dep: Number.isFinite(minCw) && minCw > 0 ? minCw : 50,
        bsc_usdt_bonus_percent: Number(bonusPct.toFixed(2)),
      });
      if (res?.success) {
        addToast('USDT (BEP-20) rate, min deposit & bonus offer saved!', 'success');
      }
    } catch {
      addToast('Failed to save USDT (BEP-20) settings', 'error');
    } finally {
      setSavingBscSettings(false);
    }
  };

  const handleWithdrawBscUsdt = async () => {
    const addr = withdrawAddress.trim();
    const amt = parseFloat(withdrawAmount);
    if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) {
      addToast('Enter a valid BEP-20 address starting with 0x (42 characters).', 'error');
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      addToast('Enter a valid USDT amount greater than 0.', 'error');
      return;
    }
    const maxBal = parseFloat(bscUsdtBalance);
    if (Number.isFinite(maxBal) && amt > maxBal) {
      addToast(`Insufficient USDT balance. Maximum available: ${bscUsdtBalance} USDT.`, 'error');
      return;
    }
    const ok = await confirm({
      title: 'Confirm USDT Withdrawal',
      message: `Withdraw ${amt} USDT (BEP-20) to ${addr}?`,
      confirmLabel: 'Withdraw USDT',
      variant: 'warning',
    });
    if (!ok) {
      return;
    }
    setWithdrawingBsc(true);
    setLastWithdrawTx('');
    try {
      const res = await adminApi.withdrawBscUsdt(addr, amt);
      if (res?.success) {
        setLastWithdrawTx(res.tx_hash || '');
        setWithdrawAmount('');
        addToast(`Withdrew ${amt} USDT successfully!`, 'success');
        loadBscWalletBalance();
      } else {
        addToast(res?.error || 'Withdrawal failed', 'error');
      }
    } catch {
      addToast('Network error during USDT withdrawal', 'error');
    } finally {
      setWithdrawingBsc(false);
    }
  };

  const handleSaveMinDepositSettings = async () => {
    if (savingMinDeposits) return;
    setSavingMinDeposits(true);
    try {
      const res = await adminApi.updateMinDepositSettings({
        min_deposit: parseFloat(minDeposit) || 50,
        min_upi_dep: parseFloat(minUpiDep) || 50,
        min_cw_dep: parseFloat(minCwDep) || 50,
        fampay_min_dep: parseFloat(fampayMinDep) || 10,
      });
      if (res?.success) {
        addToast('Deposit thresholds saved successfully', 'success');
      }
    } catch {
      addToast('Failed to update minimum deposit settings', 'error');
    } finally {
      setSavingMinDeposits(false);
    }
  };

  // Load section data
  useEffect(() => {
    if (activeSection === 'pending') loadPendingDeposits();
    if (activeSection === 'fampay') loadFampayGateways();
    if (activeSection === 'bsc') {
      loadMinDepositSettings();
      loadBscWalletBalance();
    }
    if (activeSection === 'custom') loadCustomPayments();
    if (activeSection === 'limits') loadMinDepositSettings();
  }, [activeSection, loadPendingDeposits, loadFampayGateways, loadCustomPayments, loadMinDepositSettings, loadBscWalletBalance]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    addToast(`${label} copied to clipboard!`, 'info', 'Copied');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Sub-navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar p-1.5 bg-[#181820] border border-[#262630] rounded-2xl">
        <button
          onClick={() => setActiveSection('pending')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSection === 'pending'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Manual UTR Review</span>
          {pendingDeposits.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#f59e0b] text-black font-bold">
              {pendingDeposits.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSection('fampay')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSection === 'fampay'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>FamPay Gateways</span>
        </button>

        <button
          onClick={() => setActiveSection('bsc')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSection === 'bsc'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>USDT (BEP-20)</span>
        </button>

        <button
          onClick={() => setActiveSection('custom')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSection === 'custom'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Custom Payments (Cwallet)</span>
        </button>

        <button
          onClick={() => setActiveSection('limits')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeSection === 'limits'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Deposit Limits</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 1: MANUAL DEPOSIT REVIEW QUEUE */}
      {/* ===================================================================== */}
      {activeSection === 'pending' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between bg-[#181820] border border-[#262630] rounded-2xl p-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Pending Manual Deposits Review Queue
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#f59e0b]/20 text-[#f59e0b] font-bold">
                  {pendingDeposits.length} Pending
                </span>
              </div>
              <p className="text-xs text-[#a1a1aa]">
                Review FamPay/UPI Transaction IDs, 12-digit UTRs &amp; payment screenshots. 1-click approval atomically credits user wallet balance.
              </p>
            </div>

            <button
              onClick={loadPendingDeposits}
              className="p-2 rounded-xl bg-[#121217] border border-[#262630] text-[#a1a1aa] hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${pendingLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Pending Queue List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingDeposits.map((dep) => {
              const depId = dep.deposit_id ?? (dep as any).id;
              return (
              <div
                key={depId}
                className="bg-[#181820] border border-[#262630] rounded-2xl p-4 shadow-sm space-y-3 hover:border-[#3b3b4a] transition-all"
              >
                {/* Header: User & Amount */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono text-[#8b5cf6]">
                        Order #{depId} • User #{dep.user_id}
                      </span>
                      <button
                        type="button"
                        onClick={() => openUserInAdmin(String(dep.user_id))}
                        className="text-[10px] font-bold text-[#a78bfa] hover:text-white bg-[#7c3aed]/15 hover:bg-[#7c3aed]/30 border border-[#7c3aed]/30 px-2 py-0.5 rounded-lg transition-colors cursor-pointer"
                      >
                        View User
                      </button>
                    </div>
                    <h4 className="text-sm font-bold text-white truncate">
                      {dep.user_name
                        ? dep.user_name
                        : dep.username
                        ? `@${dep.username}`
                        : dep.user_id >= 90000000000000
                        ? 'Website User'
                        : 'Telegram User'}
                    </h4>
                    {dep.user_email && (
                      <span className="text-[10px] text-cyan-300 font-mono block truncate">
                        {dep.user_email}
                      </span>
                    )}
                    <span className="text-[10px] text-[#71717a] block">
                      {dep.method_name || dep.method || 'Manual UPI'} • {dep.created_at || dep.date || 'Just now'}
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xl font-bold text-[#22c55e] block">
                      ₹{dep.amount}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${
                        dep.proof_type === 'screenshot' || dep.has_proof_image
                          ? 'bg-[#7c3aed]/15 text-[#c4b5fd] border-[#7c3aed]/35'
                          : dep.proof_type === 'custom_ref'
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                          : 'bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30'
                      }`}
                    >
                      {dep.proof_type === 'screenshot' || dep.has_proof_image
                        ? 'Screenshot Proof'
                        : dep.proof_type === 'custom_ref'
                        ? 'Custom Txn ID'
                        : 'Pending Proof'}
                    </span>
                  </div>
                </div>

                {/* Screenshot Preview (Website or Mini App -> Bot uploads) */}
                {dep.has_proof_image && (
                  <DepositProofThumbnail
                    depositId={depId}
                    onOpenFull={() =>
                      setProofLightbox({
                        depositId: depId,
                        amount: dep.amount,
                        userId: dep.user_id,
                      })
                    }
                  />
                )}

                {/* UTR / Custom Transaction ID Box with 1-Click Copy */}
                {(dep.utr || !dep.has_proof_image) && (
                  <div className="bg-[#121217] border border-[#262630] rounded-xl p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#71717a] block font-semibold uppercase">
                        {dep.proof_type === 'custom_ref'
                          ? 'Submitted Transaction ID'
                          : 'FamPay Txn ID / UTR'}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#f59e0b] tracking-wider break-all">
                        {dep.utr || 'N/A'}
                      </span>
                    </div>

                    {dep.utr && (
                      <button
                        onClick={() => handleCopy(dep.utr, 'Transaction ID')}
                        className="p-1.5 rounded-lg bg-[#181820] hover:bg-[#22222d] text-[#a1a1aa] hover:text-white transition-colors cursor-pointer shrink-0 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                        title="Copy Transaction ID"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {/* Notes if available */}
                {dep.notes && (
                  <p className="text-[11px] text-[#a1a1aa] bg-[#121217] px-3 py-1.5 rounded-lg">
                    {dep.notes}
                  </p>
                )}

                {/* Action Buttons: 1-Click Approve vs Reject */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleApproveDeposit(dep)}
                    disabled={processingId === depId}
                    className="flex items-center justify-center gap-1.5 bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold py-2 rounded-xl text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve (Credit ₹{dep.amount})</span>
                  </button>

                  <button
                    onClick={() => handleOpenRejectModal(dep)}
                    disabled={processingId === depId}
                    className="flex items-center justify-center gap-1.5 bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#ef4444] font-semibold py-2 rounded-xl text-xs transition-all border border-[#ef4444]/30 active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            );
            })}

            {pendingDeposits.length === 0 && (
              <div className="col-span-full bg-[#181820] border border-[#262630] rounded-2xl p-10 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#22c55e] mx-auto opacity-75" />
                <h4 className="text-sm font-bold text-white">Review Queue is Clear!</h4>
                <p className="text-xs text-[#71717a]">
                  There are no pending manual deposit requests awaiting administrator review.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 2: FAMPAY GATEWAYS */}
      {/* ===================================================================== */}
      {activeSection === 'fampay' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Master Global FamPay Switch */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                fampayMasterStatus === 'on' ? 'bg-[#22c55e]/20 text-[#22c55e]' : 'bg-[#ef4444]/20 text-[#ef4444]'
              }`}>
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    FamPay Master Switch (Global)
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    fampayMasterStatus === 'on'
                      ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                      : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                  }`}>
                    {fampayMasterStatus === 'on' ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  {fampayMasterStatus === 'on'
                    ? 'FamPay automatic QR deposits are enabled. Users can create instant QR codes.'
                    : 'FamPay automatic QR deposits are shut down globally. Mini app routes users to UPI Direct.'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleMasterFampay}
              disabled={isTogglingMaster}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                fampayMasterStatus === 'on'
                  ? 'bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#ef4444] border-[#ef4444]/30'
                  : 'bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#22c55e] border-[#22c55e]/30'
              }`}
            >
              {fampayMasterStatus === 'on' ? 'Turn OFF FamPay' : 'Turn ON FamPay'}
            </button>
          </div>

          {/* Create FamPay Gateway */}
          <form
            onSubmit={handleCreateFampay}
            className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-3"
          >
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Add FamPay Instant QR Gateway
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Gateway Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. FamPay Primary"
                  value={newFpName}
                  onChange={(e) => setNewFpName(e.target.value)}
                  required
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  UPI ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. user@fam"
                  value={newFpUpi}
                  onChange={(e) => setNewFpUpi(e.target.value)}
                  required
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Deamon Store"
                  value={newFpPayName}
                  onChange={(e) => setNewFpPayName(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Min Deposit (₹)
                </label>
                <input
                  type="number"
                  placeholder="Min amount"
                  value={newFpMin}
                  onChange={(e) => setNewFpMin(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Max Deposit (₹)
                </label>
                <input
                  type="number"
                  placeholder="Max amount"
                  value={newFpMax}
                  onChange={(e) => setNewFpMax(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  IMAP Gmail (Optional)
                </label>
                <input
                  type="email"
                  placeholder="For auto-verify"
                  value={newFpGmail}
                  onChange={(e) => setNewFpGmail(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Gmail App Password (Optional)
                </label>
                <input
                  type="password"
                  placeholder="16-char app password"
                  value={newFpAppPass}
                  onChange={(e) => setNewFpAppPass(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creatingFampay}
              className="bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creatingFampay ? 'Saving...' : 'Save Gateway'}
            </button>
          </form>

          {/* Gateways List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fampayGateways.map((g) => (
              <div
                key={g.id}
                className="bg-[#181820] border border-[#262630] rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">{g.name}</h4>
                    <span className="font-mono text-xs text-[#8b5cf6]">{g.upi_id}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleFampay(g.id)}
                      disabled={busyFampayId === g.id}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border disabled:opacity-50 ${
                        g.enabled
                          ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                          : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                      }`}
                    >
                      {g.enabled ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      onClick={() => handleDeleteFampay(g.id)}
                      disabled={busyFampayId === g.id}
                      aria-label={`Delete ${g.name}`}
                      className="text-[#ef4444] p-1 hover:bg-[#ef4444]/10 rounded-lg min-h-[40px] min-w-[40px] inline-flex items-center justify-center disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#121217] p-2.5 rounded-xl border border-[#262630]">
                  <div>
                    <span className="text-[#71717a] block">Min Deposit</span>
                    <span className="font-bold text-white">₹{g.min_deposit}</span>
                  </div>
                  <div>
                    <span className="text-[#71717a] block">Max Deposit</span>
                    <span className="font-bold text-white">₹{g.max_deposit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 2B: USDT (BEP-20) AUTO-DEPOSIT GATEWAY & WALLET WITHDRAWAL     */}
      {/* ===================================================================== */}
      {activeSection === 'bsc' && (
        <div className="space-y-4">
          {/* Gateway Master Switch + Rate & Min Deposit */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  bscUsdtStatus === 'on' ? 'bg-[#22c55e]/20 text-[#22c55e]' : 'bg-[#ef4444]/20 text-[#ef4444]'
                }`}>
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">USDT (BEP-20) Auto-Deposit</h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      bscUsdtStatus === 'on'
                        ? 'bg-[#22c55e]/15 text-[#22c55e]'
                        : 'bg-[#ef4444]/15 text-[#ef4444]'
                    }`}>
                      {bscUsdtStatus === 'on' ? 'ACTIVE' : 'DISABLED'}
                    </span>
                  </div>
                  <p className="text-xs text-[#a1a1aa] mt-0.5">
                    BSC Index 0 receiving wallet auto-credit via bscusdtapi
                  </p>
                </div>
              </div>
              <button
                onClick={handleToggleBscStatus}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  bscUsdtStatus === 'on'
                    ? 'bg-[#ef4444]/15 text-[#ef4444] hover:bg-[#ef4444]/25 border border-[#ef4444]/30'
                    : 'bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 border border-[#22c55e]/30'
                }`}
              >
                {bscUsdtStatus === 'on' ? 'Turn OFF Auto-Deposit' : 'Turn ON Auto-Deposit'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#262630]">
              <div className="bg-[#121217] border border-[#262630] rounded-xl p-3.5">
                <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                  Exclusive USDT → INR Rate (₹ per 1 USDT)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-amber-400">₹</span>
                  <input
                    type="number"
                    step="0.5"
                    value={usdtInrRate}
                    onChange={(e) => setUsdtInrRate(e.target.value)}
                    className="flex-1 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#121217] border border-[#262630] rounded-xl p-3.5">
                <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                  Crypto Min Deposit (min_cw_dep, INR)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#22c55e]">₹</span>
                  <input
                    type="number"
                    value={minCwDep}
                    onChange={(e) => setMinCwDep(e.target.value)}
                    className="flex-1 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                  />
                </div>
              </div>

              <div className="bg-[#121217] border border-[#262630] rounded-xl p-3.5 md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <label className="text-xs font-semibold text-[#a1a1aa]">
                      USDT Auto-Deposit Extra Bonus Offer (%)
                    </label>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      bscBonusStatus === 'on' ? 'bg-amber-500/15 text-amber-400' : 'bg-zinc-500/20 text-[#a1a1aa]'
                    }`}>
                      {bscBonusStatus === 'on' ? 'OFFER ON' : 'OFFER OFF'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="100"
                      value={bscBonusPercent}
                      onChange={(e) => setBscBonusPercent(e.target.value)}
                      className="w-32 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                    />
                    <span className="text-xs font-bold text-amber-400">% extra credit on verified USDT Auto deposits</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleBscBonusStatus}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    bscBonusStatus === 'on'
                      ? 'bg-[#ef4444]/15 text-[#ef4444] hover:bg-[#ef4444]/25 border border-[#ef4444]/30'
                      : 'bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 border border-[#22c55e]/30'
                  }`}
                >
                  {bscBonusStatus === 'on' ? 'Disable Offer' : 'Enable Offer'}
                </button>
              </div>
            </div>

            <button
              onClick={handleSaveBscSettings}
              disabled={savingBscSettings}
              className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold px-5 py-2 rounded-xl text-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save USDT Rate & Min Deposit
            </button>
          </div>

          {/* BSC Index 0 Wallet Balance Card */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-amber-400" />
                  <span>BSC Index 0 Receiving Wallet</span>
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <code className="text-[11px] font-mono text-[#a1a1aa] break-all">
                    {bscWalletAddress}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(bscWalletAddress, 'BSC Wallet Address')}
                    className="text-[#a78bfa] hover:text-white cursor-pointer"
                    title="Copy Address"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={loadBscWalletBalance}
                disabled={bscWalletLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#20202a] hover:bg-[#2a2a38] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${bscWalletLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#121217] border border-emerald-500/20 rounded-xl p-3.5">
                <span className="text-[11px] text-[#a1a1aa] block">USDT (BEP-20)</span>
                <span className="text-lg font-extrabold font-mono text-[#22c55e]">
                  {bscWalletLoading ? '...' : `${bscUsdtBalance} USDT`}
                </span>
              </div>
              <div className="bg-[#121217] border border-blue-500/20 rounded-xl p-3.5">
                <span className="text-[11px] text-[#a1a1aa] block">USDC (BEP-20)</span>
                <span className="text-lg font-extrabold font-mono text-blue-400">
                  {bscWalletLoading ? '...' : `${bscUsdcBalance} USDC`}
                </span>
              </div>
              <div className="bg-[#121217] border border-amber-500/20 rounded-xl p-3.5">
                <span className="text-[11px] text-[#a1a1aa] block">BNB (Gas Fee)</span>
                <span className="text-lg font-extrabold font-mono text-amber-400">
                  {bscWalletLoading ? '...' : `${bscBnbBalance} BNB`}
                </span>
              </div>
            </div>
          </div>

          {/* Withdraw USDT Form */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-[#a78bfa]" />
                <span>Withdraw USDT (BEP-20)</span>
              </h3>
              <p className="text-xs text-[#a1a1aa] mt-0.5">
                Transfer USDT directly from your Index 0 wallet to any BEP-20 address.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                  Destination USDT (BEP-20) Address
                </label>
                <input
                  type="text"
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3.5 py-2.5 text-base sm:text-xs font-mono text-white outline-none focus:border-[#7c3aed]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#a1a1aa]">
                    Amount (USDT)
                  </label>
                  <button
                    type="button"
                    onClick={() => setWithdrawAmount(bscUsdtBalance)}
                    className="text-[10px] font-bold text-[#a78bfa] hover:underline cursor-pointer"
                  >
                    Max ({bscUsdtBalance})
                  </button>
                </div>
                <input
                  type="number"
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-bold font-mono text-white outline-none focus:border-[#7c3aed]"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={withdrawingBsc}
              onClick={handleWithdrawBscUsdt}
              className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {withdrawingBsc ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Transaction...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Withdraw USDT Balance</span>
                </>
              )}
            </button>

            {lastWithdrawTx && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between gap-2 text-xs text-emerald-300">
                <span className="font-mono truncate">Tx Hash: {lastWithdrawTx}</span>
                <a
                  href={`https://bscscan.com/tx/${lastWithdrawTx}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#22c55e] hover:underline shrink-0"
                >
                  <span>BscScan</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 3: CUSTOM PAYMENTS (CWALLET / DIRECT QR) */}
      {/* ===================================================================== */}
      {activeSection === 'custom' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Cwallet Master Switch */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                cwalletStatus === 'on' ? 'bg-[#22c55e]/20 text-[#22c55e]' : 'bg-[#ef4444]/20 text-[#ef4444]'
              }`}>
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Cwallet Master Switch
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    cwalletStatus === 'on'
                      ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                      : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                  }`}>
                    {cwalletStatus === 'on' ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  {cwalletStatus === 'on'
                    ? 'Cwallet deposits are enabled in the bot and Mini App.'
                    : 'Cwallet deposits are disabled across all platforms.'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleCwalletStatus}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                cwalletStatus === 'on'
                  ? 'bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#ef4444] border-[#ef4444]/30'
                  : 'bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#22c55e] border-[#22c55e]/30'
              }`}
            >
              {cwalletStatus === 'on' ? 'Turn OFF Cwallet' : 'Turn ON Cwallet'}
            </button>
          </div>

          <form
            onSubmit={handleCreateCustomPayment}
            className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-3"
          >
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Add Custom Payment Method
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Payment Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cwallet ID / Binance Pay"
                  value={newCpName}
                  onChange={(e) => setNewCpName(e.target.value)}
                  required
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  Instructions / Caption
                </label>
                <input
                  type="text"
                  placeholder="Payment instructions for users"
                  value={newCpCaption}
                  onChange={(e) => setNewCpCaption(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#a1a1aa] block mb-1">
                  QR Image File ID / URL
                </label>
                <input
                  type="text"
                  placeholder="Telegram file_id or HTTPS URL"
                  value={newCpQr}
                  onChange={(e) => setNewCpQr(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creatingCustom}
              className="bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creatingCustom ? 'Creating...' : 'Create Payment Gateway'}
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customPayments.map((p) => (
              <div
                key={p.id}
                className="bg-[#181820] border border-[#262630] rounded-2xl p-4 flex items-center justify-between"
              >
                <div>
                  <h4 className="text-sm font-bold text-white">{p.name}</h4>
                  <p className="text-xs text-[#a1a1aa] mt-0.5">{p.caption || 'No caption set'}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleCustomPayment(p.id)}
                    disabled={busyCustomId === p.id}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border disabled:opacity-50 ${
                      p.enabled
                        ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                        : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                    }`}
                  >
                    {p.enabled ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    onClick={() => handleDeleteCustomPayment(p.id)}
                    disabled={busyCustomId === p.id}
                    aria-label={`Delete ${p.name}`}
                    className="text-[#ef4444] p-1 hover:bg-[#ef4444]/10 rounded-lg min-h-[40px] min-w-[40px] inline-flex items-center justify-center disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 4: DEPOSIT LIMITS & THRESHOLDS */}
      {/* ===================================================================== */}
      {activeSection === 'limits' && (
        <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-5 animate-in fade-in duration-150">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              Minimum Deposit Threshold Settings & UPI Direct Toggle
            </h3>
            <p className="text-xs text-[#a1a1aa]">
              Configure minimum invoice requirements enforced during checkout across all deposit methods.
            </p>
          </div>

          {/* UPI Direct Master Switch */}
          <div className="bg-[#121217] border border-[#262630] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                upiStatus === 'on' ? 'bg-[#22c55e]/20 text-[#22c55e]' : 'bg-[#ef4444]/20 text-[#ef4444]'
              }`}>
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    UPI Direct Master Switch
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    upiStatus === 'on'
                      ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                      : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                  }`}>
                    {upiStatus === 'on' ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  {upiStatus === 'on'
                    ? 'UPI Direct manual deposits are enabled across bot and Mini App.'
                    : 'UPI Direct is disabled across bot and Mini App.'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleUpiStatus}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                upiStatus === 'on'
                  ? 'bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#ef4444] border-[#ef4444]/30'
                  : 'bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#22c55e] border-[#22c55e]/30'
              }`}
            >
              {upiStatus === 'on' ? 'Turn OFF UPI Direct' : 'Turn ON UPI Direct'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#121217] border border-[#262630] rounded-xl p-4">
              <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                Global Minimum Deposit (min_deposit)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#22c55e]">₹</span>
                <input
                  type="number"
                  value={minDeposit}
                  onChange={(e) => setMinDeposit(e.target.value)}
                  className="flex-1 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                />
              </div>
            </div>

            <div className="bg-[#121217] border border-[#262630] rounded-xl p-4">
              <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                UPI Direct Minimum (min_upi_dep)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#22c55e]">₹</span>
                <input
                  type="number"
                  value={minUpiDep}
                  onChange={(e) => setMinUpiDep(e.target.value)}
                  className="flex-1 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                />
              </div>
            </div>

            <div className="bg-[#121217] border border-[#262630] rounded-xl p-4">
              <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                Cwallet Minimum (min_cw_dep)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#22c55e]">₹</span>
                <input
                  type="number"
                  value={minCwDep}
                  onChange={(e) => setMinCwDep(e.target.value)}
                  className="flex-1 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                />
              </div>
            </div>

            <div className="bg-[#121217] border border-[#262630] rounded-xl p-4">
              <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                FamPay Minimum (fampay_min_dep)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#22c55e]">₹</span>
                <input
                  type="number"
                  value={fampayMinDep}
                  onChange={(e) => setFampayMinDep(e.target.value)}
                  className="flex-1 bg-[#181820] border border-[#262630] rounded-lg px-3 py-1.5 text-base sm:text-sm font-bold text-white outline-none"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveMinDepositSettings}
            disabled={savingMinDeposits}
            className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {savingMinDeposits ? 'Saving...' : 'Save Minimum Deposit Limits'}
          </button>
        </div>
      )}

      {/* Full-Resolution Screenshot Lightbox Modal */}
      {proofLightbox && (
        <ProofLightboxModal
          depositId={proofLightbox.depositId}
          amount={proofLightbox.amount}
          userId={proofLightbox.userId}
          onClose={() => setProofLightbox(null)}
        />
      )}

      {/* Reject Modal */}
      {rejectModalOpen && rejectingDeposit && (
        <div
          className="fixed inset-0 z-50 bg-[#0b0b0e]/85 backdrop-blur-md flex items-center justify-center p-4 pb-[max(16px,env(safe-area-inset-bottom))]"
          onClick={() => {
            if (processingId === null) setRejectModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-sm bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ef4444]/15 border border-[#ef4444]/30 flex items-center justify-center text-[#ef4444]">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Reject Deposit #{rejectingDeposit.deposit_id ?? (rejectingDeposit as any).id}</h3>
                <span className="text-xs text-[#a1a1aa]">₹{rejectingDeposit.amount} from User #{rejectingDeposit.user_id}</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                Rejection Reason (will be logged in database):
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-[#121217] border border-[#262630] rounded-xl p-2.5 text-base sm:text-xs text-white outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={processingId !== null}
                onClick={() => setRejectModalOpen(false)}
                className="flex-1 min-h-[42px] bg-[#121217] hover:bg-[#20202a] text-[#a1a1aa] font-semibold py-2 rounded-xl text-xs disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={processingId !== null}
                onClick={handleConfirmReject}
                className="flex-1 min-h-[42px] bg-[#ef4444] hover:bg-[#dc2626] text-white font-bold py-2 rounded-xl text-xs shadow-md disabled:opacity-50"
              >
                {processingId !== null ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog}
    </div>
  );
};
