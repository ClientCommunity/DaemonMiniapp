import cwalletCardImg from '../../assets/cwallet-card.jpg';
import React, { useState, useEffect, useRef } from 'react';
import { useDashboardSection } from '../common/DashboardPage';
import { useApp } from '../../context/AppContext';
import { PaymentMethodType, BscInvoice } from '../../types';
import { depositApi, ManualMethodItem } from '../../api/endpoints';
import { isTelegramWebApp } from '../../api/client';
import { QRCodeSVG } from 'qrcode.react';
import {
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Building,
  AlertTriangle,
  Clock,
  RotateCcw,
  Receipt,
  QrCode,
  Clipboard,
  Loader2,
  X,
  Image as ImageIcon,
  Upload,
  Send,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { hapticFeedback } from '../../utils/haptics';
import { PaymentSuccessModal, PaymentSuccessData } from './PaymentSuccessModal';

interface VerifyingDepositState {
  depositId: number;
  amount: number;
  utr: string;
  method: PaymentMethodType;
  orderReference?: string;
  expiresAt: number;
}

interface EscalatedNoticeState {
  depositId: number;
  amount: number;
  utr: string;
}

function extractApiError(
  err: unknown,
  fallbackNetworkMsg: string
): { isNetwork: boolean; message: string } {
  const raw = err instanceof Error ? err.message.trim() : '';
  if (!raw || raw.startsWith('API Network Error:')) {
    return { isNetwork: true, message: fallbackNetworkMsg };
  }
  if (raw === 'Unauthorized' || /failed with status 401\b/i.test(raw)) {
    return {
      isNetwork: false,
      message: 'Session expired. Please reopen the app or sign in again.',
    };
  }
  return { isNetwork: false, message: raw };
}

type DetectedRefKind = 'fampay_txn' | 'upi_utr' | 'upi_vpa' | 'invoice_ref' | 'short' | 'other';

function inspectPaymentRef(
  raw: string,
  invoiceRef?: string,
  expectedAmt?: number,
  allowFlexibleUpiDirect = false
): { normalized: string; kind: DetectedRefKind; hint: string; isWarning?: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { normalized: '', kind: 'short', hint: '' };
  if (trimmed.includes('@')) {
    return {
      normalized: trimmed,
      kind: 'upi_vpa',
      hint: 'Looks like a UPI ID — paste your Transaction ID or 12-digit UTR from the receipt.',
      isWarning: true,
    };
  }
  const clean = trimmed.replace(/\s+/g, '').toUpperCase();
  if (
    invoiceRef &&
    clean.replace(/[^A-Z0-9]/g, '') === invoiceRef.toUpperCase().replace(/[^A-Z0-9]/g, '')
  ) {
    return {
      normalized: clean,
      kind: 'invoice_ref',
      hint: 'That is your Invoice Ref — paste the Txn ID (FMP...) or 12-digit UTR from your payment app.',
      isWarning: true,
    };
  }
  if (expectedAmt && expectedAmt > 0 && clean === String(Math.floor(expectedAmt))) {
    return {
      normalized: clean,
      kind: 'other',
      hint: 'Enter your Payment Txn ID or UTR, not the deposit amount.',
      isWarning: true,
    };
  }
  if (/^\d{12}$/.test(clean)) {
    return {
      normalized: clean,
      kind: 'upi_utr',
      hint: allowFlexibleUpiDirect
        ? '12-digit UPI UTR detected — will auto-verify (≤60s)'
        : '12-digit UPI UTR detected',
    };
  }
  if (/^(?:FMP|FP|TXN)[A-Z0-9_-]{3,44}$/.test(clean)) {
    return {
      normalized: clean,
      kind: 'fampay_txn',
      hint: allowFlexibleUpiDirect
        ? 'FamPay Transaction ID detected — will auto-verify (≤60s)'
        : 'FamPay Transaction ID detected',
    };
  }
  if (allowFlexibleUpiDirect) {
    if (clean.length < 4) {
      return { normalized: clean, kind: 'short', hint: 'At least 4 characters required' };
    }
    if (clean.length > 64 || !/^[A-Z0-9._:/#-]{4,64}$/.test(clean)) {
      return {
        normalized: clean,
        kind: 'other',
        hint: 'Use 4–64 letters/numbers (no spaces or special symbols).',
        isWarning: true,
      };
    }
    return {
      normalized: clean,
      kind: 'other',
      hint: 'Custom Transaction ID — will be sent directly to Admin for review',
    };
  }
  if (clean.length < 6) {
    return { normalized: clean, kind: 'short', hint: 'At least 6 characters required' };
  }
  return { normalized: clean, kind: 'other', hint: 'Transaction reference detected' };
}

function decodeHtmlEntities(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;#x27;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

interface ParsedCryptoNetwork {
  id: string;
  name: string;
  badge: string;
  address: string;
  type: 'evm' | 'tron' | 'ton' | 'sol' | 'cwallet' | 'custom';
  description?: string;
}

function parseCryptoPaymentNetworks(raw: string, isCwalletMethod = false): ParsedCryptoNetwork[] {
  if (!raw) return [];
  const clean = decodeHtmlEntities(raw);
  const networks: ParsedCryptoNetwork[] = [];

  // If this is specifically the Cwallet method
  if (isCwalletMethod) {
    const cwalletMatch =
      clean.match(/(?:CWallet\s*ID|Cwallet\s*ID|cwallet\s*id)[:\s<code]*([0-9]{6,12})/i) ||
      clean.match(/\b([0-9]{8})\b/);
    networks.push({
      id: 'cwallet-main',
      name: 'Cwallet Direct',
      badge: 'Zero Fee Internal Transfer',
      address: cwalletMatch ? cwalletMatch[1] : '61286356',
      type: 'cwallet',
      description: 'Transfer directly to Cwallet UID with zero gas fees',
    });
    return networks;
  }

  // 1. BEP20 (Binance Smart Chain) / EVM
  const evmMatch = clean.match(/0x[a-fA-F0-9]{40}/);
  if (evmMatch) {
    networks.push({
      id: 'bep20',
      name: 'USDT (BEP20)',
      badge: 'BSC Network • Low Fees',
      address: evmMatch[0],
      type: 'evm',
      description: 'Send USDT on BSC (BEP20). Also compatible with Polygon, ERC20 & opBNB.',
    });
  }

  // 2. TRC20 (TRON)
  const tronMatch = clean.match(/\b(T[1-9A-HJ-NP-Za-km-z]{33})\b/);
  if (tronMatch) {
    networks.push({
      id: 'trc20',
      name: 'USDT (TRC20)',
      badge: 'TRON Network',
      address: tronMatch[1],
      type: 'tron',
      description: 'Send USDT on TRON (TRC20) network.',
    });
  }

  // 3. TON
  const tonMatch = clean.match(/\b((?:EQ|UQ)[A-Za-z0-9_-]{46})\b/);
  if (tonMatch) {
    networks.push({
      id: 'ton',
      name: 'USDT (TON)',
      badge: 'TON Network',
      address: tonMatch[1],
      type: 'ton',
      description: 'Send USDT on The Open Network (TON).',
    });
  }

  // 4. Solana
  const solMatch = clean.match(/\b([1-9A-HJ-NP-Za-km-z]{32,44})\b/);
  if (solMatch && /sol|solana/i.test(clean) && !tronMatch) {
    networks.push({
      id: 'sol',
      name: 'USDT (Solana)',
      badge: 'Solana Network',
      address: solMatch[1],
      type: 'sol',
      description: 'Send USDT on Solana (SPL) network.',
    });
  }

  return networks;
}

export const DepositHub: React.FC = () => {
  const { user, currency, submitDeposit, addToast, activeInvoice, setActiveInvoice, refreshUser, refreshHistory, setActiveTab, theme } = useApp();
  const isIvory = theme === 'ivory';
  const [paymentSuccess, setPaymentSuccess] = useState<PaymentSuccessData | null>(null);
  const bscStorageKey = user?.id ? `krish_bsc_invoice_${user.id}` : 'krish_bsc_invoice';

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>(() => {
    try {
      if (sessionStorage.getItem('krish_deeplink_deposit_method') === 'usdt_bep20_auto') {
        return 'usdt_bep20_auto';
      }
      if (localStorage.getItem(bscStorageKey)) return 'usdt_bep20_auto';
      const saved = localStorage.getItem('krish_deposit_method');
      if (
        saved === 'fampay' ||
        saved === 'upi_direct' ||
        saved === 'usdt_bep20' ||
        saved === 'usdt_bep20_auto'
      ) {
        return saved as PaymentMethodType;
      }
    } catch {}
    return 'fampay';
  });
  const [amount, setAmount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('krish_deposit_amount');
      if (saved && Number(saved) > 0) return Number(saved);
    } catch {}
    return 250;
  });
  const [utrNumber, setUtrNumber] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_deposit_utr') || '';
    } catch {
      return '';
    }
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCancellingVerify, setIsCancellingVerify] = useState(false);
  const [verifyingDeposit, setVerifyingDeposit] = useState<VerifyingDepositState | null>(() => {
    try {
      const raw = localStorage.getItem('krish_verifying_deposit');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as VerifyingDepositState;
      if (!parsed?.depositId || !parsed?.expiresAt) return null;
      if (Date.now() - parsed.expiresAt > 4 * 60 * 1000) return null;
      return parsed;
    } catch {
      return null;
    }
  });
  const [verifySecondsLeft, setVerifySecondsLeft] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('krish_verifying_deposit');
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as VerifyingDepositState;
      if (!parsed?.expiresAt) return 0;
      return Math.max(0, Math.ceil((parsed.expiresAt - Date.now()) / 1000));
    } catch {
      return 0;
    }
  });
  const [escalatedNotice, setEscalatedNotice] = useState<EscalatedNoticeState | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedAddressId, setCopiedAddressId] = useState<string | null>(null);
  const [qrImgError, setQrImgError] = useState(false);
  const [selectedCryptoNetworkId, setSelectedCryptoNetworkId] = useState<string>('bep20');
  const [hasPickedChain, setHasPickedChain] = useState<boolean>(false);
  const [isChainPickerOpen, setIsChainPickerOpen] = useState<boolean>(false);

  // UPI Direct screenshot proof upload — FamPay Auto untouched
  const isTg = isTelegramWebApp();
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreviewUrl, setScreenshotPreviewUrl] = useState<string | null>(null);
  const [screenshotConfirmOpen, setScreenshotConfirmOpen] = useState(false);
  const [isSubmittingScreenshot, setIsSubmittingScreenshot] = useState(false);
  const screenshotInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!screenshotFile) {
      setScreenshotPreviewUrl(null);
      return;
    }
    const url = window.URL.createObjectURL(screenshotFile);
    setScreenshotPreviewUrl(url);
    return () => {
      window.URL.revokeObjectURL(url);
    };
  }, [screenshotFile]);

  useEffect(() => {
    if (!screenshotConfirmOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !isSubmittingScreenshot) {
        setScreenshotConfirmOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [screenshotConfirmOpen, isSubmittingScreenshot]);

  useEffect(() => {
    setQrImgError(false);
  }, [activeInvoice?.reference]);

  useEffect(() => {
    try {
      if (verifyingDeposit) {
        localStorage.setItem('krish_verifying_deposit', JSON.stringify(verifyingDeposit));
      } else {
        localStorage.removeItem('krish_verifying_deposit');
      }
    } catch {}
  }, [verifyingDeposit]);

  // Dynamic live payment gateways
  const [merchantUpi, setMerchantUpi] = useState<string>('');
  const [manualUpi, setManualUpi] = useState<string>('');
  const [fampayEnabled, setFampayEnabled] = useState<boolean>(true);
  const [upiEnabled, setUpiEnabled] = useState<boolean>(true);
  const [cwalletEnabled, setCwalletEnabled] = useState<boolean>(true);
  const [bscUsdtEnabled, setBscUsdtEnabled] = useState<boolean>(true);
  const [bscUsdtBonusEnabled, setBscUsdtBonusEnabled] = useState<boolean>(true);
  const [bscUsdtBonusPercent, setBscUsdtBonusPercent] = useState<number>(1);
  const [usdtInrRate, setUsdtInrRate] = useState<number>(95);
  const [usdtInput, setUsdtInput] = useState<string>('5');
  const usdtAmount = parseFloat(usdtInput) || 0;
  const [cryptoUsdtInput, setCryptoUsdtInput] = useState<string>('5');
  const cryptoUsdtAmount = parseFloat(cryptoUsdtInput) || 0;
  const isUsdPref = currency === 'USDT';
  const quickUsdtAmounts = [1, 2, 5, 10, 25];
  const [fampayMinDeposit, setFampayMinDeposit] = useState<number>(50);
  const [upiMinDeposit, setUpiMinDeposit] = useState<number>(50);
  const [cwalletMinDeposit, setCwalletMinDeposit] = useState<number>(50);
  const [bscInvoice, setBscInvoice] = useState<BscInvoice | null>(() => {
    try {
      const raw = localStorage.getItem(bscStorageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as BscInvoice;
      return parsed?.invoice_id ? parsed : null;
    } catch {
      return null;
    }
  });
  const [bscSecondsLeft, setBscSecondsLeft] = useState<number>(1800);
  const [isCreatingBsc, setIsCreatingBsc] = useState<boolean>(false);
  const [isCheckingBsc, setIsCheckingBsc] = useState<boolean>(false);
  const [isCancellingBsc, setIsCancellingBsc] = useState<boolean>(false);
  const [copiedBscAmount, setCopiedBscAmount] = useState<boolean>(false);
  const [manualMethods, setManualMethods] = useState<ManualMethodItem[]>([]);
  const [selectedManualId, setSelectedManualId] = useState<number | null>(null);
  const [isLoadingManual, setIsLoadingManual] = useState<boolean>(false);
  const [hasPickedMethod, setHasPickedMethod] = useState<boolean>(() => {
    try {
      if (sessionStorage.getItem('krish_deeplink_deposit_method') === 'usdt_bep20_auto') {
        sessionStorage.removeItem('krish_deeplink_deposit_method');
        return true;
      }
      const hasVerify = Boolean(localStorage.getItem('krish_verifying_deposit'));
      const hasBsc = Boolean(localStorage.getItem(bscStorageKey));
      return Boolean(activeInvoice || hasVerify || hasBsc);
    } catch {
      return Boolean(activeInvoice);
    }
  });

  useDashboardSection(isIvory || hasPickedMethod ? selectedMethod : 'methods');

  // Real-world countdown timer for active invoice
  const [timeLeft, setTimeLeft] = useState<number>(() => {
    if (!activeInvoice) return 900;
    return Math.max(0, Math.floor((activeInvoice.expiresAt - Date.now()) / 1000));
  });

  // Persist form inputs across app closes
  useEffect(() => {
    try {
      localStorage.setItem('krish_deposit_method', selectedMethod);
      localStorage.setItem('krish_deposit_amount', String(amount));
      if (utrNumber) {
        localStorage.setItem('krish_deposit_utr', utrNumber);
      } else {
        localStorage.removeItem('krish_deposit_utr');
      }
    } catch {}
  }, [selectedMethod, amount, utrNumber]);

  const quickAmounts = [100, 250, 500, 1000, 2500];

  // Load live manual payment methods & merchant UPI on mount
  useEffect(() => {
    let isMounted = true;
    setIsLoadingManual(true);
    depositApi
      .getManualMethods()
      .then((res) => {
        if (isMounted && res && res.success) {
          const isFpOn = res.fampay_enabled !== false;
          const isUpiOn = res.upi_enabled !== false;
          const isCwOn = res.cwallet_enabled !== false;
          const isBscOn = res.bsc_usdt_enabled !== false;

          setFampayEnabled(isFpOn);
          setUpiEnabled(isUpiOn);
          setCwalletEnabled(isCwOn);
          setBscUsdtEnabled(isBscOn);
          if (res.bsc_usdt_bonus_enabled !== undefined) {
            setBscUsdtBonusEnabled(Boolean(res.bsc_usdt_bonus_enabled));
          }
          if (res.bsc_usdt_bonus_percent !== undefined) {
            setBscUsdtBonusPercent(Math.max(0, Number(res.bsc_usdt_bonus_percent) || 0));
          }
          if (res.usdt_inr_rate && Number(res.usdt_inr_rate) > 0) {
            setUsdtInrRate(Number(res.usdt_inr_rate));
          }

          if (res.fampay_min_deposit) setFampayMinDeposit(res.fampay_min_deposit);
          else if (res.min_deposit) setFampayMinDeposit(res.min_deposit);
          if (res.upi_min_deposit) setUpiMinDeposit(res.upi_min_deposit);
          else if (res.min_deposit) setUpiMinDeposit(res.min_deposit);
          if (res.cwallet_min_deposit) setCwalletMinDeposit(res.cwallet_min_deposit);
          else if (res.min_deposit) setCwalletMinDeposit(res.min_deposit);

          if (!isFpOn && selectedMethod === 'fampay') {
            setSelectedMethod(isUpiOn ? 'upi_direct' : 'usdt_bep20');
          } else if (!isUpiOn && selectedMethod === 'upi_direct') {
            setSelectedMethod(isFpOn ? 'fampay' : 'usdt_bep20');
          }

          if (res.merchant_upi) {
            setMerchantUpi(res.merchant_upi);
          }
          if (res.manual_upi || res.merchant_upi) {
            setManualUpi(res.manual_upi || res.merchant_upi || '');
          }
          if (res.methods && res.methods.length > 0) {
            setManualMethods(res.methods);
            setSelectedManualId(res.methods[0].id);
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load live manual methods:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingManual(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Persist active BSC USDT invoice (user-scoped)
  useEffect(() => {
    try {
      if (bscInvoice) {
        localStorage.setItem(bscStorageKey, JSON.stringify(bscInvoice));
      } else {
        localStorage.removeItem(bscStorageKey);
      }
    } catch {}
  }, [bscInvoice, bscStorageKey]);

  // Live countdown timer for active BSC USDT invoice
  useEffect(() => {
    if (!bscInvoice || bscInvoice.status !== 'pending') return;
    const calcRemaining = () => {
      const rawExp = String(bscInvoice.expires_at || '').trim();
      if (!rawExp) return 1800;
      const iso = rawExp.includes('T') ? rawExp : rawExp.replace(' ', 'T') + 'Z';
      const ms = Date.parse(iso);
      if (Number.isNaN(ms)) return 1800;
      return Math.max(0, Math.floor((ms - Date.now()) / 1000));
    };
    setBscSecondsLeft(calcRemaining());
    const timer = window.setInterval(() => {
      const rem = calcRemaining();
      setBscSecondsLeft(rem);
      if (rem <= 0) {
        window.clearInterval(timer);
        setBscInvoice(null);
        addToast('USDT (BEP-20) invoice expired. Please generate a new one.', 'warning');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [bscInvoice, addToast]);

  // Auto-poll BSC USDT invoice status every 5 seconds
  useEffect(() => {
    if (!bscInvoice || bscInvoice.status !== 'pending') return;
    let active = true;
    const poll = async () => {
      try {
        const res = await depositApi.checkBscStatus(bscInvoice.invoice_id);
        if (!active || !res?.success) return;
        if (res.verified || res.status === 'verified') {
          hapticFeedback.success();
          const creditedAmt = Number(res.amount_inr || bscInvoice.amount_inr || 0);
          setPaymentSuccess({
            amountInr: creditedAmt,
            methodLabel: 'USDT (BEP-20) AutoPay',
            referenceId: String(bscInvoice.invoice_id || ''),
          });
          addToast(
            `USDT (BEP-20) payment verified! ₹${creditedAmt} credited to your wallet.`,
            'success',
            'Auto-Credited'
          );
          await refreshUser();
          await refreshHistory();
          setBscInvoice(null);
        } else if (res.status === 'expired' || res.status === 'cancelled') {
          addToast(`USDT invoice ${res.status}. Please create a new deposit.`, 'warning');
          setBscInvoice(null);
        }
      } catch {
        // Silent background poll retry
      }
    };
    const timer = window.setInterval(poll, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [bscInvoice, addToast, refreshUser, refreshHistory]);

  const handleCreateBscInvoice = async () => {
    if (!bscUsdtEnabled) {
      addToast('USDT (BEP-20) auto-deposit is currently disabled.', 'warning');
      return;
    }
    const minUsdt = Math.max(0.01, Number((cwalletMinDeposit / usdtInrRate).toFixed(2)));
    const enteredUsdt = Number(usdtAmount || 0);
    if (!Number.isFinite(enteredUsdt) || enteredUsdt < minUsdt) {
      hapticFeedback.error();
      addToast(`Minimum USDT (BEP-20) deposit is ${minUsdt} USDT.`, 'error', 'Invalid Amount');
      return;
    }
    const payAmt = Math.max(cwalletMinDeposit, Math.round(enteredUsdt * usdtInrRate));
    setIsCreatingBsc(true);
    try {
      const res = await depositApi.createBscInvoice(payAmt);
      if (res?.success && res.invoice_id && res.temp_address) {
        hapticFeedback.success();
        setBscInvoice({
          invoice_id: res.invoice_id,
          temp_address: res.temp_address,
          receiving_address: res.receiving_address || '',
          chain: res.chain || 'BSC',
          token: res.token || 'USDT',
          amount_usdt: Number(res.amount_usdt || 0),
          amount_inr: Number(res.amount_inr || payAmt),
          usdt_rate: Number(res.usdt_rate || usdtInrRate),
          expires_at: res.expires_at || '',
          status: 'pending',
        });
        addToast('BEP-20 deposit address generated!', 'success');
      } else {
        hapticFeedback.error();
        addToast(res?.error || 'Failed to generate USDT deposit address.', 'error');
      }
    } catch (err) {
      hapticFeedback.error();
      const { message } = extractApiError(err, 'Failed to connect to USDT payment gateway.');
      addToast(message, 'error');
    } finally {
      setIsCreatingBsc(false);
    }
  };

  const handleManualCheckBsc = async () => {
    if (!bscInvoice) return;
    setIsCheckingBsc(true);
    try {
      const res = await depositApi.manualVerifyBsc(bscInvoice.invoice_id);
      if (res?.success && (res.verified || res.status === 'verified')) {
        hapticFeedback.success();
        const creditedAmt = Number(res.amount_inr || bscInvoice.amount_inr || 0);
        setPaymentSuccess({
          amountInr: creditedAmt,
          methodLabel: 'USDT (BEP-20) AutoPay',
          referenceId: String(bscInvoice.invoice_id || ''),
        });
        addToast(
          `Payment verified! ₹${creditedAmt} credited to your wallet.`,
          'success',
          'Payment Confirmed'
        );
        await refreshUser();
        await refreshHistory();
        setBscInvoice(null);
      } else {
        hapticFeedback.medium();
        addToast(
          res?.message || res?.error || 'Payment not detected on BSC yet. Please wait a few seconds after confirmation and try again.',
          'info',
          'Checking BSC'
        );
      }
    } catch (err) {
      hapticFeedback.error();
      const { message } = extractApiError(err, 'Failed to check payment status.');
      addToast(message, 'error');
    } finally {
      setIsCheckingBsc(false);
    }
  };

  const handleCancelBscInvoice = async () => {
    if (!bscInvoice) return;
    setIsCancellingBsc(true);
    try {
      await depositApi.cancelBscInvoice(bscInvoice.invoice_id);
      hapticFeedback.medium();
      setBscInvoice(null);
      addToast('USDT invoice cancelled.', 'info');
    } catch {
      hapticFeedback.medium();
      setBscInvoice(null);
      addToast('USDT invoice dismissed.', 'info');
    } finally {
      setIsCancellingBsc(false);
    }
  };

  // Filter manual methods to crypto/custom only for the Crypto tab (exclude UPI which belongs in the UPI tabs)
  const cryptoMethods = React.useMemo(() => {
    return manualMethods
      .filter((m) => {
        if (m.name.toLowerCase().includes('upi')) return false;
        // Only filter out dedicated Cwallet method if admin toggled cwallet off
        if (!cwalletEnabled && m.name.toLowerCase().includes('cwallet')) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Prefer 'crypto' or 'usdt' first so Crypto tab defaults to Crypto, then 'cwallet'
        const aIsCrypto = /crypto|usdt/i.test(a.name);
        const bIsCrypto = /crypto|usdt/i.test(b.name);
        if (aIsCrypto && !bIsCrypto) return -1;
        if (!aIsCrypto && bIsCrypto) return 1;
        return a.id - b.id;
      });
  }, [manualMethods, cwalletEnabled]);

  const activeManualMethod =
    cryptoMethods.find((m) => m.id === selectedManualId) || cryptoMethods[0] || null;

  // 15-minute countdown timer for active invoice
  useEffect(() => {
    if (!activeInvoice) return;

    const tick = () => {
      const remaining = Math.max(0, Math.floor((activeInvoice.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeInvoice?.expiresAt]);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCopyUpi = () => {
    const targetUpi = activeInvoice ? activeInvoice.upiId : (manualUpi || merchantUpi);
    if (!targetUpi) return;
    navigator.clipboard?.writeText(targetUpi);
    setCopiedUpi(true);
    addToast(`UPI ID ${targetUpi} copied to clipboard!`, 'info', 'Copied');
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleCopyCustom = (textToCopy: string, id?: string) => {
    if (!textToCopy) return;
    navigator.clipboard?.writeText(textToCopy);
    if (id) setCopiedAddressId(id);
    setCopiedText(true);
    addToast('Copied to clipboard!', 'info', 'Copied');
    setTimeout(() => {
      setCopiedAddressId(null);
      setCopiedText(false);
    }, 2000);
  };

  // Explicit user trigger: Generates the dynamic QR invoice only when requested
  const handleMakeInvoice = async () => {
    if (amount < fampayMinDeposit) {
      hapticFeedback.error();
      addToast(`Please enter an amount of ₹${fampayMinDeposit} or greater.`, 'error', 'Minimum Amount');
      return;
    }

    setIsGenerating(true);
    addToast(`Generating dynamic UPI invoice for ₹${amount}...`, 'info', 'Creating Invoice');

    try {
      const res = await depositApi.createFamPay(amount);
      if (res && res.success && res.reference) {
        const genUpiId = res.upi_id || merchantUpi || '';
        const genRef = res.reference;
        const genQr = res.qr_url || '';

        setActiveInvoice({
          reference: genRef,
          amount: res.amount || amount,
          upiId: genUpiId,
          qrUrl: genQr,
          upiUri: res.upi_uri,
          expiresAt: Date.now() + 15 * 60 * 1000,
        });
        setTimeLeft(900);
        addToast(`Invoice ${genRef} ready! Scan QR to complete payment.`, 'success', 'Invoice Ready');
      } else {
        if ((res as any)?.code === 'GATEWAY_OFFLINE') {
          setFampayEnabled(false);
          setSelectedMethod('upi_direct');
        }
        addToast(
          res?.error || 'UPI Gateway is temporarily unconfigured or offline. Please use UPI Direct (UTR) or Crypto below.',
          'error',
          'Gateway Offline'
        );
      }
    } catch (err) {
      const { isNetwork, message } = extractApiError(
        err,
        'Unable to connect to UPI payment gateway. Please check connection or use manual deposit.'
      );
      if (!isNetwork && /offline|disabled|unconfigured|maintenance/i.test(message)) {
        setFampayEnabled(false);
        setSelectedMethod('upi_direct');
      }
      addToast(
        message,
        'error',
        isNetwork ? 'Connection Error' : 'Invoice Failed'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCancelInvoice = () => {
    setActiveInvoice(null);
    addToast('Invoice cancelled. You can select another amount.', 'info', 'Invoice Cancelled');
  };

  // Live 1-second countdown + 4.5s status poller for 60s payment verification
  useEffect(() => {
    if (!verifyingDeposit) {
      setVerifySecondsLeft(0);
      return;
    }

    let active = true;
    let inFlight = false;

    const tickCountdown = () => {
      if (!active) return;
      const rem = Math.max(0, Math.ceil((verifyingDeposit.expiresAt - Date.now()) / 1000));
      setVerifySecondsLeft(rem);
    };

    const pollStatus = async () => {
      if (!active || inFlight) return;
      inFlight = true;
      try {
        const st = await depositApi.getManualStatus(verifyingDeposit.depositId);
        if (!active || !st || !st.success) return;

        if (st.status === 'success') {
          const finalAmt = st.amount || verifyingDeposit.amount;
          const finalRef = st.utr || verifyingDeposit.utr;
          hapticFeedback.success();
          setPaymentSuccess({
            amountInr: Number(finalAmt || 0),
            methodLabel: verifyingDeposit.method === 'fampay' ? 'UPI Auto (Instant QR)' : 'Auto-Verified Deposit',
            referenceId: finalRef ? String(finalRef) : undefined,
          });
          addToast(
            `Payment verified! ₹${finalAmt} credited to your wallet.`,
            'success',
            'Auto-Verified'
          );
          await refreshUser();
          submitDeposit(verifyingDeposit.method, finalAmt, finalRef, true);
          setVerifyingDeposit(null);
          setEscalatedNotice(null);
          setUtrNumber('');
          setActiveInvoice(null);
        } else if (st.status === 'pending') {
          const finalAmt = st.amount || verifyingDeposit.amount;
          const finalRef = st.utr || verifyingDeposit.utr;
          hapticFeedback.medium();
          addToast(
            'Still awaiting bank email. Queued for priority verification & background auto-check.',
            'info',
            'Priority Review'
          );
          submitDeposit(verifyingDeposit.method, finalAmt, finalRef, true);
          setVerifyingDeposit(null);
          setEscalatedNotice({
            depositId: verifyingDeposit.depositId,
            amount: finalAmt,
            utr: finalRef,
          });
          setUtrNumber('');
          setActiveInvoice(null);
        } else if (st.status === 'rejected' || st.status === 'cancelled' || st.status === 'not_found') {
          setVerifyingDeposit(null);
          if (st.status === 'rejected') {
            hapticFeedback.error();
            addToast('Deposit request was declined during verification.', 'error', 'Declined');
            refreshHistory().catch(() => {});
          }
        } else if (typeof st.remaining_seconds === 'number') {
          const syncedExpires = Date.now() + st.remaining_seconds * 1000;
          if (Math.abs(syncedExpires - verifyingDeposit.expiresAt) > 4000) {
            setVerifyingDeposit((prev) => (prev ? { ...prev, expiresAt: syncedExpires } : null));
          }
        }
      } catch {
        // Silent retry on transient network glitch during 60s window
      } finally {
        inFlight = false;
      }
    };

    tickCountdown();
    const secTimer = setInterval(() => {
      tickCountdown();
      if (Date.now() >= verifyingDeposit.expiresAt) {
        void pollStatus();
      }
    }, 1000);
    const pollTimer = setInterval(() => {
      void pollStatus();
    }, 4500);
    const kickTimer = setTimeout(() => {
      void pollStatus();
    }, 2500);

    return () => {
      active = false;
      clearInterval(secTimer);
      clearInterval(pollTimer);
      clearTimeout(kickTimer);
    };
  }, [verifyingDeposit?.depositId, verifyingDeposit?.expiresAt]);

  const handlePasteUtr = async () => {
    hapticFeedback.light();
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        const cleaned = text.trim();
        if (cleaned) {
          setUtrNumber(cleaned);
          addToast('Pasted payment reference from clipboard!', 'info', 'Clipboard');
          return;
        }
      }
      addToast('Clipboard is empty or access denied', 'warning', 'Clipboard');
    } catch {
      addToast('Unable to read clipboard. Please paste manually.', 'warning', 'Clipboard');
    }
  };

  const handleCancelVerifying = async () => {
    if (!verifyingDeposit || isCancellingVerify) return;
    setIsCancellingVerify(true);
    hapticFeedback.light();
    try {
      const res = await depositApi.cancelManualVerify(verifyingDeposit.depositId);
      if (res && res.success) {
        setUtrNumber(res.utr || verifyingDeposit.utr);
        setVerifyingDeposit(null);
        addToast('Check cancelled. Edit your Transaction ID / UTR and retry.', 'info', 'Edit & Retry');
      } else {
        // Refresh status immediately in case it just verified or escalated during click
        const st = await depositApi.getManualStatus(verifyingDeposit.depositId).catch(() => null);
        if (st && st.status === 'success') {
          const creditedAmt = Number(st.amount || verifyingDeposit.amount || 0);
          await refreshUser();
          setVerifyingDeposit(null);
          setActiveInvoice(null);
          setUtrNumber('');
          setPaymentSuccess({
            amountInr: creditedAmt,
            methodLabel: verifyingDeposit.method === 'fampay' ? 'UPI Auto (Instant QR)' : 'Auto-Verified Deposit',
            referenceId: verifyingDeposit.utr || undefined,
          });
          addToast(
            `Payment verified! ₹${creditedAmt} already credited.`,
            'success',
            'Auto-Verified'
          );
        } else {
          addToast(
            res?.error || 'Verification already completed or moved to review.',
            'warning',
            'Unable to Edit'
          );
          if (st?.status === 'pending') {
            setVerifyingDeposit(null);
          }
        }
      }
    } catch (err) {
      const { isNetwork, message } = extractApiError(
        err,
        'Network error cancelling active check. Please try again.'
      );
      if (!isNetwork) {
        // Backend returned HTTP 400 (e.g. already processed): sync latest deposit status immediately
        const st = await depositApi.getManualStatus(verifyingDeposit.depositId).catch(() => null);
        if (st && st.status === 'success') {
          const creditedAmt = Number(st.amount || verifyingDeposit.amount || 0);
          await refreshUser();
          setVerifyingDeposit(null);
          setActiveInvoice(null);
          setUtrNumber('');
          setPaymentSuccess({
            amountInr: creditedAmt,
            methodLabel: verifyingDeposit.method === 'fampay' ? 'UPI Auto (Instant QR)' : 'Auto-Verified Deposit',
            referenceId: verifyingDeposit.utr || undefined,
          });
          addToast(
            `Payment verified! ₹${creditedAmt} already credited.`,
            'success',
            'Auto-Verified'
          );
        } else {
          addToast(message, 'warning', 'Unable to Edit');
          if (st && st.status !== 'verifying') {
            setVerifyingDeposit(null);
          }
        }
      } else {
        addToast(message, 'error', 'Connection Error');
      }
    } finally {
      setIsCancellingVerify(false);
    }
  };

  const handleUtrSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isVerifying) return;
    if (verifyingDeposit) {
      addToast('A verification check is already running. Wait or tap Edit & Retry.', 'info', 'Verifying');
      return;
    }

    const manualCryptoRate = user?.exchangeRateUsdt || usdtInrRate || 95;
    const minManualCryptoUsdt = Math.max(0.01, Number((cwalletMinDeposit / manualCryptoRate).toFixed(2)));
    const payAmount =
      selectedMethod === 'fampay' && activeInvoice
        ? activeInvoice.amount
        : selectedMethod === 'usdt_bep20' && isUsdPref
        ? Math.round(cryptoUsdtAmount * manualCryptoRate)
        : amount;
    const refCheck = inspectPaymentRef(
      utrNumber,
      selectedMethod === 'fampay' ? activeInvoice?.reference : undefined,
      payAmount,
      selectedMethod === 'upi_direct'
    );
    if (!refCheck.normalized || refCheck.kind === 'short' || refCheck.isWarning) {
      hapticFeedback.error();
      addToast(
        refCheck.hint ||
          (selectedMethod === 'upi_direct'
            ? 'Please enter a valid Transaction ID / UTR or switch to Payment Screenshot.'
            : 'Please enter a valid FamPay Transaction ID (FMP...) or 12-digit UTR.'),
        'error',
        'Invalid Reference'
      );
      return;
    }

    const requiredMin =
      selectedMethod === 'upi_direct'
        ? upiMinDeposit
        : selectedMethod === 'fampay'
        ? fampayMinDeposit
        : cwalletMinDeposit;
    if (!Number.isFinite(payAmount) || payAmount < requiredMin) {
      hapticFeedback.error();
      if (selectedMethod === 'usdt_bep20' && isUsdPref) {
        addToast(`Minimum deposit amount is ${minManualCryptoUsdt} USDT.`, 'error', 'Invalid Amount');
      } else {
        addToast(`Minimum deposit amount is ₹${requiredMin}.`, 'error', 'Invalid Amount');
      }
      return;
    }

    setIsVerifying(true);
    setEscalatedNotice(null);
    hapticFeedback.light();

    try {
      const methodId: number | string =
        selectedMethod === 'usdt_bep20' && activeManualMethod
          ? activeManualMethod.id
          : selectedMethod;
      const res = await depositApi.submitManual(methodId, refCheck.normalized, payAmount, {
        order_reference: selectedMethod === 'fampay' ? activeInvoice?.reference : undefined,
        method_type: selectedMethod,
      });

      if (res && res.success) {
        if (res.auto_verified || res.status === 'success') {
          hapticFeedback.success();
          setPaymentSuccess({
            amountInr: Number(payAmount || 0),
            methodLabel: selectedMethod === 'fampay' ? 'UPI Auto (Instant QR)' : 'Auto-Verified Deposit',
            referenceId: refCheck.normalized || undefined,
          });
          addToast(
            res.message || `Payment of ₹${payAmount} auto-verified! Your balance has been credited.`,
            'success',
            'Auto-Verified'
          );
          await refreshUser();
          submitDeposit(selectedMethod, payAmount, refCheck.normalized, true);
          setUtrNumber('');
          setActiveInvoice(null);
        } else if (res.status === 'verifying' && res.deposit_id) {
          const waitSecs = Math.max(15, Number(res.wait_seconds || res.remaining_seconds || 60));
          hapticFeedback.medium();
          addToast(
            'Checking for bank confirmation email every 5 seconds...',
            'info',
            'Verifying Payment'
          );
          setVerifyingDeposit({
            depositId: res.deposit_id,
            amount: res.amount || payAmount,
            utr: res.utr || refCheck.normalized,
            method: selectedMethod,
            orderReference: res.order_reference || activeInvoice?.reference,
            expiresAt: Date.now() + waitSecs * 1000,
          });
          setVerifySecondsLeft(waitSecs);
        } else {
          hapticFeedback.medium();
          addToast(
            res.message || 'Deposit submitted successfully! Queued for admin verification.',
            'info',
            'Submitted'
          );
          submitDeposit(selectedMethod, payAmount, refCheck.normalized, true);
          setUtrNumber('');
          setActiveInvoice(null);
        }
      } else {
        hapticFeedback.error();
        addToast(
          res?.error || 'Failed to submit reference. Please try again.',
          'error',
          'Submission Failed'
        );
      }
    } catch (err) {
      hapticFeedback.error();
      const { isNetwork, message } = extractApiError(
        err,
        'Network error while submitting reference. Please verify your connection.'
      );
      addToast(
        message,
        'error',
        isNetwork ? 'Connection Error' : 'Submission Failed'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const manualCryptoRate = user?.exchangeRateUsdt || usdtInrRate || 95;
  const minManualCryptoUsdt = Math.max(0.01, Number((cwalletMinDeposit / manualCryptoRate).toFixed(2)));
  const effectiveProofAmount =
    selectedMethod === 'usdt_bep20' && isUsdPref
      ? Math.round(cryptoUsdtAmount * manualCryptoRate)
      : amount;

  const isProofAmountValid =
    selectedMethod === 'usdt_bep20' && isUsdPref
      ? Number.isFinite(cryptoUsdtAmount) && cryptoUsdtAmount >= minManualCryptoUsdt
      : Number.isFinite(amount) &&
        amount >= (selectedMethod === 'usdt_bep20' ? cwalletMinDeposit : upiMinDeposit);

  const handleSelectScreenshotFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const mime = (file.type || '').toLowerCase();
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const hasValidExt = /\.(jpe?g|png|webp)$/i.test(file.name || '');
    if (mime ? !validTypes.includes(mime) : !hasValidExt) {
      hapticFeedback.error();
      addToast('Please upload a JPG, PNG, or WebP screenshot image.', 'error', 'Invalid File');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      hapticFeedback.error();
      addToast('Screenshot must be 5 MB or smaller.', 'error', 'File Too Large');
      e.target.value = '';
      return;
    }
    setScreenshotFile(file);
  };

  const handleRequestScreenshotSubmit = () => {
    const minRequired = selectedMethod === 'usdt_bep20' ? cwalletMinDeposit : upiMinDeposit;
    if (!isProofAmountValid) {
      hapticFeedback.error();
      if (selectedMethod === 'usdt_bep20' && isUsdPref) {
        addToast(`Please enter a deposit amount of ${minManualCryptoUsdt} USDT or greater first.`, 'error', 'Invalid Amount');
      } else {
        addToast(`Please enter a deposit amount of ₹${minRequired} or greater first.`, 'error', 'Invalid Amount');
      }
      return;
    }
    if (!isTg && !screenshotFile) {
      hapticFeedback.error();
      addToast('Please choose your payment screenshot image first.', 'error', 'No Screenshot');
      return;
    }
    setScreenshotConfirmOpen(true);
  };

  const handleConfirmScreenshotAction = async () => {
    if (isSubmittingScreenshot || !isProofAmountValid) return;
    setIsSubmittingScreenshot(true);
    hapticFeedback.light();

    const currentMethodLabel =
      selectedMethod === 'usdt_bep20' && activeManualMethod
        ? `${activeManualMethod.name}${activeManualMethod.name.trim().toLowerCase() !== 'cwallet' ? ` (${selectedCryptoNetworkId.toUpperCase()})` : ''} (Screenshot)`
        : 'UPI Direct (Screenshot)';

    try {
      if (isTg) {
        const res = await depositApi.startUpiDirectBotHandoff(Math.floor(effectiveProofAmount), currentMethodLabel);
        if (res?.success) {
          hapticFeedback.success();
          setScreenshotConfirmOpen(false);
          addToast(
            res.message ||
              (selectedMethod === 'usdt_bep20' && isUsdPref
                ? `Check your Telegram bot chat and send your ${cryptoUsdtAmount.toFixed(2)} USDT payment screenshot.`
                : `Check your Telegram bot chat and send your ₹${Math.floor(effectiveProofAmount)} payment screenshot.`),
            'success',
            'Opening Bot Chat'
          );
          setTimeout(() => {
            try {
              (window as unknown as { Telegram?: { WebApp?: { close?: () => void } } })?.Telegram?.WebApp?.close?.();
            } catch {
              // ignore if outside TG webview
            }
          }, 400);
        } else {
          hapticFeedback.error();
          addToast(res?.error || 'Could not start screenshot upload in bot chat.', 'error', 'Handoff Failed');
        }
      } else if (screenshotFile) {
        const res = await depositApi.submitUpiDirectScreenshot(Math.floor(effectiveProofAmount), screenshotFile, currentMethodLabel);
        if (res?.success) {
          hapticFeedback.success();
          setScreenshotConfirmOpen(false);
          setScreenshotFile(null);
          if (screenshotInputRef.current) {
            screenshotInputRef.current.value = '';
          }
          addToast(
            res.message || `Payment screenshot for ₹${Math.floor(amount)} submitted! Admins have been notified.`,
            'success',
            'Screenshot Submitted'
          );
          submitDeposit(selectedMethod, Math.floor(amount), 'SCREENSHOT', true);
        } else {
          hapticFeedback.error();
          addToast(res?.error || 'Failed to upload payment screenshot.', 'error', 'Upload Failed');
        }
      }
    } catch (err) {
      hapticFeedback.error();
      const { isNetwork, message } = extractApiError(
        err,
        'Network error while submitting screenshot. Please verify your connection.'
      );
      addToast(message, 'error', isNetwork ? 'Connection Error' : 'Submission Failed');
    } finally {
      setIsSubmittingScreenshot(false);
    }
  };

  const currentPayAmount = selectedMethod === 'fampay' && activeInvoice ? activeInvoice.amount : amount;
  const currentRefInspection = inspectPaymentRef(
    utrNumber,
    selectedMethod === 'fampay' ? activeInvoice?.reference : undefined,
    currentPayAmount,
    selectedMethod === 'upi_direct'
  );

  const renderUpiVerificationSection = (isDynamicInvoice: boolean) => {
    const buttonPayAmount = isDynamicInvoice && activeInvoice ? activeInvoice.amount : amount;
    return (
      <div
        className={
          isIvory
            ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl p-3 sm:p-3.5 text-left mb-3'
            : 'w-full bg-[#121217] border border-[#262630] rounded-xl p-3 sm:p-3.5 text-left mb-3'
        }
      >
        <div className="flex items-center justify-between mb-2">
          <span
            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                isIvory ? 'bg-[#14532D] text-white' : 'bg-[#22c55e] text-black'
              }`}
            >
              2
            </span>
            <span>Step 2: Enter FamPay Txn ID or 12-Digit UTR</span>
          </span>
          <span className={`text-[10px] font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
            Auto-Verify (≤60s)
          </span>
        </div>

        {verifyingDeposit ? (
          <div
            className={
              isIvory
                ? 'bg-[#FFFFFF] border border-[#BBF7D0] rounded-xl p-3.5 space-y-2.5'
                : 'bg-[#0b0b0e] border border-[#7c3aed]/50 rounded-xl p-3.5 space-y-2.5'
            }
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Loader2 className={`w-4 h-4 animate-spin shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
                <span className={`text-xs font-bold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  Trying to Verify Payment...
                </span>
              </div>
              <span
                className={
                  isIvory
                    ? 'text-xs font-mono font-extrabold text-[#14532D] bg-[#ECFDF5] border border-[#BBF7D0] px-2 py-0.5 rounded-full shrink-0'
                    : 'text-xs font-mono font-extrabold text-[#a78bfa] bg-[#7c3aed]/15 border border-[#7c3aed]/30 px-2 py-0.5 rounded-full shrink-0'
                }
              >
                {verifySecondsLeft}s
              </span>
            </div>

            <div
              className={
                isIvory
                  ? 'flex items-center justify-between text-[11px] bg-[#F7F6F2] border border-[#E8E6E0] rounded-lg px-2.5 py-1.5'
                  : 'flex items-center justify-between text-[11px] bg-[#14141b] border border-[#262630] rounded-lg px-2.5 py-1.5'
              }
            >
              <span className={`truncate ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                Ref: <code className={`font-mono ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{verifyingDeposit.utr}</code>
              </span>
              <span className={`font-mono font-bold shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                ₹{verifyingDeposit.amount}
              </span>
            </div>

            <p className={`text-[11px] leading-relaxed ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
              Checking bank / FamPay confirmation email automatically every 5 seconds. Please do not re-submit.
            </p>

            <button
              type="button"
              onClick={handleCancelVerifying}
              disabled={isCancellingVerify}
              className={
                isIvory
                  ? 'w-full min-h-[36px] py-1.5 px-3 rounded-lg bg-[#F7F6F2] hover:bg-[#ECEAE3] border border-[#E8E6E0] text-[11px] font-semibold text-[#111827] transition-colors cursor-pointer disabled:opacity-50'
                  : 'w-full min-h-[36px] py-1.5 px-3 rounded-lg bg-[#181820] hover:bg-[#22222d] border border-[#2e2e3d] text-[11px] font-semibold text-[#e4e4e7] transition-colors cursor-pointer disabled:opacity-50'
              }
            >
              {isCancellingVerify ? 'Releasing...' : 'Wrong ID? Edit & Retry'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleUtrSubmit} className="flex flex-col gap-2.5">
            {escalatedNotice && (
              <div
                className={
                  isIvory
                    ? 'bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-900 flex items-start justify-between gap-2'
                    : 'bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5 text-[11px] text-amber-200 flex items-start justify-between gap-2'
                }
              >
                <div className="space-y-0.5">
                  <div className={`font-bold ${isIvory ? 'text-amber-800' : 'text-amber-300'}`}>
                    Priority Verification Queued (#{escalatedNotice.depositId})
                  </div>
                  <div className={`leading-relaxed ${isIvory ? 'text-amber-800/90' : 'text-amber-100/80'}`}>
                    Email hasn&apos;t arrived within 60s for ₹{escalatedNotice.amount} (
                    <code className="font-mono">{escalatedNotice.utr}</code>). Still checking automatically &amp; queued for admin review.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEscalatedNotice(null)}
                  className={`p-0.5 shrink-0 cursor-pointer ${isIvory ? 'text-amber-700 hover:text-amber-900' : 'text-amber-300 hover:text-white'}`}
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="relative flex items-center">
              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="FamPay Txn ID (FMP...) or 12-digit UTR"
                maxLength={48}
                className={
                  isIvory
                    ? 'w-full bg-[#FFFFFF] border border-[#E8E6E0] focus:border-[#14532D] rounded-xl pl-3.5 pr-20 py-3 text-xs font-mono text-[#111827] placeholder-[#9CA3AF] focus:outline-none transition-colors'
                    : 'w-full bg-[#0b0b0e] border border-[#262630] focus:border-[#7c3aed] rounded-xl pl-3.5 pr-20 py-3 text-xs font-mono text-white placeholder-[#71717a] focus:outline-none transition-colors'
                }
                required
              />
              <button
                type="button"
                onClick={handlePasteUtr}
                className={
                  isIvory
                    ? 'absolute right-2 min-h-[34px] px-2.5 py-1 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] active:scale-95 text-[11px] font-semibold text-[#14532D] border border-[#BBF7D0] flex items-center gap-1 transition-all cursor-pointer'
                    : 'absolute right-2 min-h-[34px] px-2.5 py-1 rounded-lg bg-[#1f1f2a] hover:bg-[#2a2a38] active:scale-95 text-[11px] font-semibold text-[#a78bfa] border border-[#38384a] flex items-center gap-1 transition-all cursor-pointer'
                }
                title="Paste FamPay Txn ID or UTR from clipboard"
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span>Paste</span>
              </button>
            </div>

            {utrNumber.trim() ? (
              <div
                className={`text-[10px] font-medium flex items-center gap-1.5 ${
                  currentRefInspection.isWarning
                    ? isIvory
                      ? 'text-amber-700'
                      : 'text-amber-400'
                    : currentRefInspection.kind === 'fampay_txn' || currentRefInspection.kind === 'upi_utr'
                    ? isIvory
                      ? 'text-[#14532D]'
                      : 'text-[#22c55e]'
                    : isIvory
                    ? 'text-[#6B7280]'
                    : 'text-[#a1a1aa]'
                }`}
              >
                {currentRefInspection.isWarning ? (
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                ) : (
                  <Check className="w-3 h-3 shrink-0" />
                )}
                <span>{currentRefInspection.hint}</span>
              </div>
            ) : (
              <div className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
                Paid via FamPay? Paste <span className={`font-mono ${isIvory ? 'text-[#111827]' : 'text-[#a1a1aa]'}`}>FMP...</span> Txn ID. Used GPay/PhonePe/Paytm? Paste 12-digit UTR.
              </div>
            )}

            <button
              type="submit"
              disabled={isVerifying || !utrNumber.trim()}
              className={
                isIvory
                  ? 'w-full min-h-[46px] flex items-center justify-center gap-2 py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-extrabold text-xs transition-colors disabled:opacity-50 cursor-pointer'
                  : 'w-full min-h-[46px] flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] hover:from-[#16a34a] hover:to-[#15803d] text-black font-extrabold text-xs shadow-green-glow transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer'
              }
            >
              <Zap className={`w-4 h-4 ${isIvory ? 'fill-white' : 'fill-black'}`} />
              <span>
                {isVerifying
                  ? 'Verifying with Bank...'
                  : isDynamicInvoice
                  ? 'Verify & Auto-Credit Balance'
                  : `Verify & Auto-Credit Balance (₹${buttonPayAmount})`}
              </span>
            </button>
          </form>
        )}
      </div>
    );
  };

  const renderProofSubmissionSection = (isCrypto = false) => {
    const cleanAmt = Number.isFinite(amount) ? Math.floor(amount) : 0;
    const minRequired = isCrypto ? cwalletMinDeposit : upiMinDeposit;
    const isValid = Number.isFinite(amount) && amount >= minRequired;
    const methodName = isCrypto ? (activeManualMethod?.name || 'Crypto') : 'UPI Direct';

    return (
      <div
        className={
          isIvory
            ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl p-3 sm:p-3.5 text-left mb-3 space-y-3'
            : 'w-full bg-[#121217] border border-[#262630] rounded-xl p-3 sm:p-3.5 text-left mb-3 space-y-3'
        }
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                isIvory ? 'bg-[#14532D] text-white' : 'bg-[#22c55e] text-black'
              }`}
            >
              2
            </span>
            <span>Step 2: Submit Payment Screenshot</span>
          </span>
          <span className={`text-[10px] font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
            Manual Admin Review
          </span>
        </div>

        {/* Payment Screenshot Submission (Website direct upload & Mini App bot handoff) */}
        <div className="space-y-3">
          {!isValid ? (
            <div
              className={
                isIvory
                  ? 'bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2.5'
                  : 'bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-200 flex items-start gap-2.5'
              }
            >
              <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isIvory ? 'text-amber-600' : 'text-amber-400'}`} />
              <div className="space-y-0.5">
                <div className={`font-bold ${isIvory ? 'text-amber-800' : 'text-amber-300'}`}>Enter Deposit Amount First</div>
                <p className={`text-[11px] leading-relaxed ${isIvory ? 'text-amber-800/90' : 'text-amber-100/80'}`}>
                  Please select or type a deposit amount of at least <b>₹{minRequired}</b> above to unlock Screenshot submission.
                </p>
              </div>
            </div>
          ) : isTg ? (
            /* Telegram Mini App: Handoff to Bot Chat with Temporary Close Confirmation */
            <div className="space-y-2.5">
              <div
                className={
                  isIvory
                    ? 'bg-[#FFFFFF] border border-[#E8E6E0] rounded-xl p-3 space-y-1.5'
                    : 'bg-[#0b0b0e] border border-[#262630] rounded-xl p-3 space-y-1.5'
                }
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold flex items-center gap-1.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    <ImageIcon className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
                    <span>Upload Payment Screenshot via Bot</span>
                  </span>
                  <span className={`font-mono font-extrabold ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>₹{cleanAmt}</span>
                </div>
                <p className={`text-[11px] leading-relaxed ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  No need to type any Txn ID or Hash. Tap below to temporarily close the Mini App and send your {methodName} payment screenshot directly to the bot chat.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRequestScreenshotSubmit}
                disabled={isSubmittingScreenshot}
                className={
                  isIvory
                    ? 'w-full min-h-[46px] flex items-center justify-center gap-2 py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-extrabold text-xs transition-colors disabled:opacity-50 cursor-pointer'
                    : 'w-full min-h-[46px] flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6366f1] hover:from-[#6d28d9] hover:to-[#4f46e5] text-white font-extrabold text-xs shadow-violet-glow transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer'
                }
              >
                <Send className="w-4 h-4" />
                <span>Submit Payment Screenshot (₹{cleanAmt})</span>
              </button>
            </div>
          ) : (
            /* Website Version: Direct Image Upload + Live Preview */
            <div className="space-y-2.5">
              <input
                ref={screenshotInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleSelectScreenshotFile}
                className="hidden"
              />

              {!screenshotFile ? (
                <button
                  type="button"
                  onClick={() => screenshotInputRef.current?.click()}
                  className={
                    isIvory
                      ? 'w-full border-2 border-dashed border-[#D6D3CB] hover:border-[#14532D] bg-[#FFFFFF] hover:bg-[#FAF9F6] rounded-xl p-5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer'
                      : 'w-full border-2 border-dashed border-[#343448] hover:border-[#7c3aed] bg-[#0b0b0e] hover:bg-[#14141f] rounded-xl p-5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer'
                  }
                >
                  <div
                    className={
                      isIvory
                        ? 'w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center text-[#14532D]'
                        : 'w-10 h-10 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center text-[#a78bfa]'
                    }
                  >
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    Tap to Select {methodName} Payment Screenshot
                  </div>
                  <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
                    JPG, PNG or WebP • Max 5 MB • Skip typing Txn Hash
                  </span>
                </button>
              ) : (
                <div
                  className={
                    isIvory
                      ? 'bg-[#FFFFFF] border border-[#BBF7D0] rounded-xl p-3 space-y-2.5'
                      : 'bg-[#0b0b0e] border border-[#7c3aed]/40 rounded-xl p-3 space-y-2.5'
                  }
                >
                  {screenshotPreviewUrl && (
                    <div className={`relative rounded-lg overflow-hidden max-h-56 flex items-center justify-center ${isIvory ? 'bg-[#F7F6F2] border border-[#E8E6E0]' : 'bg-black/40 border border-[#262630]'}`}>
                      <img
                        src={screenshotPreviewUrl}
                        alt="Payment screenshot preview"
                        className="max-h-56 w-auto object-contain"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="min-w-0">
                      <div className={`font-semibold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{screenshotFile.name}</div>
                      <div className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
                        {(screenshotFile.size / 1024).toFixed(0)} KB • Ready to submit for ₹{cleanAmt}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => screenshotInputRef.current?.click()}
                        className={
                          isIvory
                            ? 'px-2.5 py-1 rounded-lg bg-[#F7F6F2] hover:bg-[#ECEAE3] border border-[#E8E6E0] text-[10px] font-semibold text-[#111827] cursor-pointer'
                            : 'px-2.5 py-1 rounded-lg bg-[#181820] hover:bg-[#232332] border border-[#2e2e3d] text-[10px] font-semibold text-[#e4e4e7] cursor-pointer'
                        }
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScreenshotFile(null);
                          if (screenshotInputRef.current) screenshotInputRef.current.value = '';
                        }}
                        className={
                          isIvory
                            ? 'p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer'
                            : 'p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 cursor-pointer'
                        }
                        title="Remove screenshot"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleRequestScreenshotSubmit}
                disabled={!screenshotFile || isSubmittingScreenshot}
                className={
                  isIvory
                    ? 'w-full min-h-[46px] flex items-center justify-center gap-2 py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-extrabold text-xs transition-colors disabled:opacity-50 cursor-pointer'
                    : 'w-full min-h-[46px] flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6366f1] hover:from-[#6d28d9] hover:to-[#4f46e5] text-white font-extrabold text-xs shadow-violet-glow transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer'
                }
              >
                <Upload className="w-4 h-4" />
                <span>Submit Payment Screenshot (₹{cleanAmt})</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto flex flex-col pt-2 pb-10">
      {/* Header Banner */}
      {isIvory ? (
        <div className="p-4 mb-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0]">
          <span className="text-[10px] font-bold text-[#14532D] uppercase tracking-wider block mb-1">
            Zero Fee Gateway
          </span>
          <h2 className="text-base font-extrabold text-[#111827] tracking-tight">
            Wallet Top-Up Hub
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Fast automated balance credit via UPI &amp; Instant QR.
          </p>
        </div>
      ) : (
        <div className="p-4 mb-4 rounded-2xl bg-gradient-to-r from-[#181820] to-[#121217] relative overflow-hidden shadow-md">
          <span className="text-[10px] font-bold text-[#22c55e] uppercase tracking-wider block mb-1">
            Zero Fee Gateway
          </span>
          <h2 className="text-base font-extrabold text-white tracking-tight">
            Wallet Top-Up Hub
          </h2>
          <p className="text-xs text-[#a1a1aa] mt-0.5">
            Fast automated balance credit via UPI & Instant QR.
          </p>
        </div>
      )}

      {/* Payment Method Selection: Ivory Horizontal Method Pills OR Dark/Light Card List */}
      {isIvory ? (
        !(activeInvoice || verifyingDeposit || bscInvoice) ? (
          <div className="mb-4 bg-[#FFFFFF] border border-[#E8E6E0] rounded-2xl p-1.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!fampayEnabled) {
                    addToast('FamPay instant automatic QR is currently disabled by administrator. Please use UPI Direct.', 'warning');
                    return;
                  }
                  hapticFeedback.selection();
                  setSelectedMethod('fampay');
                  setHasPickedMethod(true);
                }}
                className={`px-3 py-2.5 rounded-xl text-left transition-all flex items-center gap-2 border ${
                  !fampayEnabled
                    ? 'opacity-50 cursor-not-allowed border-transparent text-[#9CA3AF]'
                    : selectedMethod === 'fampay'
                    ? 'bg-[#ECFDF5] border-[#14532D]/30 text-[#14532D] cursor-pointer'
                    : 'bg-[#FFFFFF] border-transparent text-[#374151] hover:bg-[#F7F6F2] cursor-pointer'
                }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}icons/upi.svg`}
                  alt="UPI Auto"
                  className={`h-3.5 w-auto max-w-[34px] shrink-0 object-contain ${!fampayEnabled ? 'grayscale opacity-50' : ''}`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">UPI Auto</div>
                  <div className="text-[10px] opacity-75 truncate">{!fampayEnabled ? 'Disabled' : 'Instant QR'}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!upiEnabled) {
                    addToast('UPI Direct manual deposits are currently disabled by administrator.', 'warning');
                    return;
                  }
                  hapticFeedback.selection();
                  setSelectedMethod('upi_direct');
                  setHasPickedMethod(true);
                }}
                className={`px-3 py-2.5 rounded-xl text-left transition-all flex items-center gap-2 border ${
                  !upiEnabled
                    ? 'opacity-50 cursor-not-allowed border-transparent text-[#9CA3AF]'
                    : selectedMethod === 'upi_direct'
                    ? 'bg-[#ECFDF5] border-[#14532D]/30 text-[#14532D] cursor-pointer'
                    : 'bg-[#FFFFFF] border-transparent text-[#374151] hover:bg-[#F7F6F2] cursor-pointer'
                }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}icons/upi.svg`}
                  alt="UPI Direct"
                  className={`h-3.5 w-auto max-w-[34px] shrink-0 object-contain ${!upiEnabled ? 'grayscale opacity-50' : ''}`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">UPI Direct</div>
                  <div className="text-[10px] opacity-75 truncate">{!upiEnabled ? 'Disabled' : 'Any UPI App'}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!bscUsdtEnabled) {
                    addToast('USDT (BEP-20) auto-deposit is currently disabled by administrator.', 'warning');
                    return;
                  }
                  hapticFeedback.selection();
                  setSelectedMethod('usdt_bep20_auto');
                  setHasPickedMethod(true);
                }}
                className={`relative px-3 py-2.5 rounded-xl text-left transition-all flex items-center gap-2 border ${
                  !bscUsdtEnabled
                    ? 'opacity-50 cursor-not-allowed border-transparent text-[#9CA3AF]'
                    : selectedMethod === 'usdt_bep20_auto'
                    ? 'bg-[#ECFDF5] border-[#14532D]/30 text-[#14532D] cursor-pointer'
                    : 'bg-[#FFFFFF] border-transparent text-[#374151] hover:bg-[#F7F6F2] cursor-pointer'
                }`}
              >
                {bscUsdtEnabled && bscUsdtBonusEnabled && bscUsdtBonusPercent > 0 && (
                  <span
                    data-theme-white="true"
                    className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-full bg-amber-600 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] font-extrabold tracking-wide shadow-sm"
                  >
                    OFFER +{bscUsdtBonusPercent}%
                  </span>
                )}
                <img
                  src={`${import.meta.env.BASE_URL}icons/tether.svg`}
                  alt="USDT BEP-20"
                  className={`w-4 h-4 shrink-0 rounded-full object-contain ${!bscUsdtEnabled ? 'grayscale opacity-50' : ''}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold truncate">USDT Auto</div>
                  <div className="text-[10px] opacity-75 truncate">{!bscUsdtEnabled ? 'Disabled' : 'BEP-20'}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!cwalletEnabled) {
                    addToast('Crypto deposits are currently disabled by administrator.', 'warning');
                    return;
                  }
                  hapticFeedback.selection();
                  setSelectedMethod('usdt_bep20');
                  setHasPickedMethod(true);
                }}
                className={`px-3 py-2.5 rounded-xl text-left transition-all flex items-center gap-2 border ${
                  !cwalletEnabled
                    ? 'opacity-50 cursor-not-allowed border-transparent text-[#9CA3AF]'
                    : selectedMethod === 'usdt_bep20'
                    ? 'bg-[#ECFDF5] border-[#14532D]/30 text-[#14532D] cursor-pointer'
                    : 'bg-[#FFFFFF] border-transparent text-[#374151] hover:bg-[#F7F6F2] cursor-pointer'
                }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}icons/cwallet.svg`}
                  alt="Cwallet"
                  className={`w-4 h-4 shrink-0 rounded object-contain ${!cwalletEnabled ? 'grayscale opacity-50' : ''}`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">Cwallet / Crypto</div>
                  <div className="text-[10px] opacity-75 truncate">{!cwalletEnabled ? 'Disabled' : 'Manual'}</div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 mb-3 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E8E6E0]">
            <span className="text-xs font-bold text-[#111827]">Active Payment Session</span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0]">
              {selectedMethod === 'fampay'
                ? 'UPI Auto · Instant QR'
                : selectedMethod === 'upi_direct'
                ? 'UPI Direct (Manual)'
                : selectedMethod === 'usdt_bep20_auto'
                ? 'USDT (BEP-20) · AutoPay'
                : activeManualMethod?.name || 'Cwallet / Crypto'}
            </span>
          </div>
        )
      ) : !(hasPickedMethod || activeInvoice || verifyingDeposit) ? (
        <div className="mb-4 space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div>
              <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
                Select a Payment Method
              </h3>
              <p className="text-[11px] text-[#a1a1aa]">
                Choose how you want to add funds to your wallet
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* 1. UPI Auto (FamPay) */}
            <button
              type="button"
              onClick={() => {
                if (!fampayEnabled) {
                  addToast('FamPay instant automatic QR is currently disabled by administrator. Please use UPI Direct.', 'warning');
                  return;
                }
                hapticFeedback.selection();
                setSelectedMethod('fampay');
                setHasPickedMethod(true);
              }}
              className={`store-server-card p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                !fampayEnabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  !fampayEnabled ? 'bg-[#262630]/40' : 'bg-white/90'
                }`}>
                  <img
                    src={`${import.meta.env.BASE_URL}icons/upi.svg`}
                    alt="UPI Auto"
                    className={`h-4 w-auto max-w-[30px] object-contain ${!fampayEnabled ? 'grayscale opacity-50' : ''}`}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs sm:text-sm font-extrabold text-white ${!fampayEnabled ? 'line-through' : ''}`}>
                      UPI Auto
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      !fampayEnabled ? 'bg-red-500/15 text-red-400' : 'bg-[#22c55e]/15 text-[#22c55e]'
                    }`}>
                      {!fampayEnabled ? 'Disabled' : 'Instant QR'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#a1a1aa] truncate">
                    Scan &amp; pay · Min ₹{fampayMinDeposit} · Auto-credit
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" />
            </button>

            {/* 2. UPI Direct */}
            <button
              type="button"
              onClick={() => {
                if (!upiEnabled) {
                  addToast('UPI Direct manual deposits are currently disabled by administrator.', 'warning');
                  return;
                }
                hapticFeedback.selection();
                setSelectedMethod('upi_direct');
                setHasPickedMethod(true);
              }}
              className={`store-server-card p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                !upiEnabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  !upiEnabled ? 'bg-[#262630]/40' : 'bg-white/90'
                }`}>
                  <img
                    src={`${import.meta.env.BASE_URL}icons/upi.svg`}
                    alt="UPI Direct"
                    className={`h-4 w-auto max-w-[30px] object-contain ${!upiEnabled ? 'grayscale opacity-50' : ''}`}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs sm:text-sm font-extrabold text-white ${!upiEnabled ? 'line-through' : ''}`}>
                      UPI Direct (Manual)
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      !upiEnabled ? 'bg-red-500/15 text-red-400' : 'bg-blue-500/15 text-blue-400'
                    }`}>
                      {!upiEnabled ? 'Disabled' : 'Any UPI App'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#a1a1aa] truncate">
                    GPay / PhonePe / Paytm · Min ₹{upiMinDeposit}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" />
            </button>

            {/* 2b. USDT (BEP-20) Auto Deposit */}
            <button
              type="button"
              onClick={() => {
                if (!bscUsdtEnabled) {
                  addToast('USDT (BEP-20) auto-deposit is currently disabled by administrator.', 'warning');
                  return;
                }
                hapticFeedback.selection();
                setSelectedMethod('usdt_bep20_auto');
                setHasPickedMethod(true);
              }}
              className={`relative store-server-card p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                !bscUsdtEnabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              {bscUsdtEnabled && bscUsdtBonusEnabled && bscUsdtBonusPercent > 0 && (
                <span
                  data-theme-white="true"
                  className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-600 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] font-extrabold uppercase tracking-wider shadow-md"
                >
                  Offer · +{bscUsdtBonusPercent}% Extra
                </span>
              )}
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  !bscUsdtEnabled ? 'bg-[#262630]/40' : 'bg-[#26A17B]/15'
                }`}>
                  <img
                    src={`${import.meta.env.BASE_URL}icons/tether.svg`}
                    alt="USDT BEP-20"
                    className={`w-5 h-5 rounded-full object-contain ${!bscUsdtEnabled ? 'grayscale opacity-50' : ''}`}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs sm:text-sm font-extrabold text-white ${!bscUsdtEnabled ? 'line-through' : ''}`}>
                      USDT Auto (BEP-20)
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      !bscUsdtEnabled ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-[#22c55e]'
                    }`}>
                      {!bscUsdtEnabled ? 'Disabled' : 'Instant AutoPay'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#a1a1aa] truncate">
                    {isUsdPref
                      ? `Instant AutoPay · Min ${Math.max(0.01, Number((cwalletMinDeposit / usdtInrRate).toFixed(2)))} USDT`
                      : `Instant AutoPay · 1 USDT = ₹${usdtInrRate} · Min ₹${cwalletMinDeposit}`}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" />
            </button>

            {/* 3. Cwallet Direct */}
            <button
              type="button"
              onClick={() => {
                if (!cwalletEnabled) {
                  addToast('Cwallet / Crypto deposits are currently disabled by administrator.', 'warning');
                  return;
                }
                hapticFeedback.selection();
                const cwMethod = manualMethods.find((m) => m.name.toLowerCase().includes('cwallet'));
                if (cwMethod) setSelectedManualId(cwMethod.id);
                setSelectedMethod('usdt_bep20');
                setHasPickedMethod(true);
              }}
              className={`store-server-card p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                !cwalletEnabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  !cwalletEnabled ? 'bg-[#262630]/40' : 'bg-[#121212]'
                }`}>
                  <img
                    src={`${import.meta.env.BASE_URL}icons/cwallet.svg`}
                    alt="Cwallet"
                    className={`w-7 h-7 rounded-lg object-contain ${!cwalletEnabled ? 'grayscale opacity-50' : ''}`}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs sm:text-sm font-extrabold text-white ${!cwalletEnabled ? 'line-through' : ''}`}>
                      Cwallet
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      !cwalletEnabled ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-[#22c55e]'
                    }`}>
                      {!cwalletEnabled ? 'Disabled' : 'Zero Gas Fees'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#a1a1aa] truncate">
                    {isUsdPref
                      ? `Direct Cwallet UID transfer · Min ${minManualCryptoUsdt} USDT`
                      : `Direct Cwallet UID transfer · Min ₹${cwalletMinDeposit}`}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" />
            </button>

            {/* 4. Crypto / USDT */}
            <button
              type="button"
              onClick={() => {
                if (!cwalletEnabled) {
                  addToast('Crypto deposits are currently disabled by administrator.', 'warning');
                  return;
                }
                hapticFeedback.selection();
                const cryptoMethod = manualMethods.find((m) => !m.name.toLowerCase().includes('cwallet'));
                if (cryptoMethod) setSelectedManualId(cryptoMethod.id);
                setSelectedMethod('usdt_bep20');
                setHasPickedMethod(true);
              }}
              className={`store-server-card p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all ${
                !cwalletEnabled ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  !cwalletEnabled ? 'bg-[#262630]/40' : 'bg-transparent'
                }`}>
                  <img
                    src={`${import.meta.env.BASE_URL}icons/crypto-coins.svg`}
                    alt="Crypto / USDT"
                    className={`w-9 h-9 object-contain ${!cwalletEnabled ? 'grayscale opacity-50' : ''}`}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs sm:text-sm font-extrabold text-white ${!cwalletEnabled ? 'line-through' : ''}`}>
                      Crypto / USDT
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      !cwalletEnabled ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'
                    }`}>
                      {!cwalletEnabled ? 'Disabled' : 'USDT / Multi-Chain'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#a1a1aa] truncate">
                    {isUsdPref
                      ? `BEP20 / TRC20 / Custom · Min ${minManualCryptoUsdt} USDT`
                      : `BEP20 / TRC20 / Custom · Min ₹${cwalletMinDeposit}`}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#71717a] shrink-0" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 mb-3 px-0.5">
          <button
            type="button"
            onClick={() => {
              hapticFeedback.light();
              setHasPickedMethod(false);
            }}
            className="btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Payment Methods</span>
          </button>
          <span className="text-[11px] font-bold text-[#a78bfa]">
            {selectedMethod === 'fampay'
              ? 'UPI Auto · Instant QR'
              : selectedMethod === 'upi_direct'
              ? 'UPI Direct (Manual)'
              : selectedMethod === 'usdt_bep20_auto'
              ? 'USDT (BEP-20) · Instant AutoPay'
              : activeManualMethod?.name || 'Cwallet / Crypto'}
          </span>
        </div>
      )}

      {(isIvory || hasPickedMethod || activeInvoice || verifyingDeposit || bscInvoice) && (
      <>
      {/* METHOD 1: FAMPAY INSTANT QR INVOICE */}
      {selectedMethod === 'fampay' && (
        !fampayEnabled ? (
          <div className="bg-[#181820] border border-[#ef4444]/30 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#ef4444]/15 flex items-center justify-center mx-auto text-[#ef4444]">
              <Zap className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Instant UPI Auto is Currently Offline</h3>
              <p className="text-xs text-[#a1a1aa] max-w-sm mx-auto">
                Automatic QR deposits have been temporarily disabled by administrator. You can still deposit using UPI Direct or Crypto below.
              </p>
            </div>
            <button
              onClick={() => setSelectedMethod('upi_direct')}
              className="inline-flex items-center gap-2 bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <span>Continue with UPI Direct</span>
            </button>
          </div>
        ) : (
        <>
          {/* STATE A: NO ACTIVE INVOICE (Select Amount, View Guidelines & Make Invoice) */}
          {!activeInvoice ? (
            verifyingDeposit && verifyingDeposit.method === 'fampay' ? (
              renderUpiVerificationSection(false)
            ) : (
            <div className="flex flex-col gap-4">
              {/* Amount Selector Card */}
              <div className={isIvory ? 'p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0]' : 'p-4 rounded-2xl bg-[#181820] border border-[#262630]'}>
                <div className="flex items-center justify-between mb-2.5">
                  <label className={`text-xs font-bold flex items-center gap-1.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {isIvory && (
                      <span className="w-4 h-4 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] flex items-center justify-center text-[10px] font-bold">1</span>
                    )}
                    <span>Select Deposit Amount (INR)</span>
                  </label>
                  {isIvory && (
                    <span className="text-[10px] font-medium text-[#6B7280]">Min ₹{fampayMinDeposit}</span>
                  )}
                </div>

                {/* Quick Amount Chips */}
                <div className="grid grid-cols-5 gap-1.5 mb-3">
                  {quickAmounts.map((q) => (
                    <button
                      key={q}
                      onClick={() => setAmount(q)}
                      className={`py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                        isIvory
                          ? amount === q
                            ? 'bg-[#ECFDF5] text-[#14532D] border border-[#14532D]'
                            : 'bg-[#F7F6F2] text-[#374151] border border-[#E8E6E0] hover:bg-[#ECEAE3]'
                          : amount === q
                          ? 'bg-[#7c3aed] text-white shadow-violet-glow-sm'
                          : 'bg-[#121217] text-[#a1a1aa] border border-[#262630] hover:text-white'
                      }`}
                    >
                      ₹{q}
                    </button>
                  ))}
                </div>

                {/* Custom Amount Input */}
                <div className="relative">
                  <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                    ₹
                  </span>
                  <input
                    type="number"
                    value={amount || ''}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder={`Custom amount (Min ₹${fampayMinDeposit})`}
                    className={`w-full rounded-xl pl-8 pr-4 py-2.5 text-sm font-bold font-mono focus:outline-none transition-colors border ${
                      isIvory
                        ? amount > 0 && amount < fampayMinDeposit
                          ? 'bg-[#F7F6F2] text-[#111827] border-rose-400 focus:border-rose-500'
                          : 'bg-[#F7F6F2] text-[#111827] border-[#E8E6E0] focus:border-[#14532D]'
                        : amount > 0 && amount < fampayMinDeposit
                        ? 'bg-[#0b0b0e] text-white border-rose-500/70 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'bg-[#0b0b0e] text-white border-[#262630] focus:border-[#7c3aed]'
                    }`}
                  />
                </div>

                {/* Minimum Amount Inline Notice */}
                {amount > 0 && amount < fampayMinDeposit ? (
                  <div className={`mt-2.5 flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold animate-pulse ${isIvory ? 'bg-rose-50 border border-rose-200 text-rose-700' : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'}`}>
                    <AlertTriangle className={`w-4 h-4 shrink-0 ${isIvory ? 'text-rose-600' : 'text-rose-400'}`} />
                    <span>Please enter an amount of ₹{fampayMinDeposit} or greater.</span>
                  </div>
                ) : amount >= fampayMinDeposit ? (
                  <div className={`mt-2 flex items-center gap-1.5 px-2 text-[11px] font-medium ${isIvory ? 'text-[#14532D]' : 'text-emerald-400'}`}>
                    <Check className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-emerald-400'}`} />
                    <span>Valid deposit amount (₹{amount})</span>
                  </div>
                ) : null}
              </div>

              {/* Simplified Deposit Rule Note + Make Invoice Button */}
              <div className="space-y-3">
                <p className={`text-[11px] leading-relaxed px-1 ${
                  isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'
                }`}>
                  Pay exact <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>₹{amount}</strong> within 15 minutes using the fresh QR generated below — never reuse an expired QR.
                </p>

                {/* MAKE YOUR INVOICE BUTTON */}
                <button
                  onClick={handleMakeInvoice}
                  disabled={isGenerating || amount < fampayMinDeposit}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-extrabold text-sm transition-all active:scale-[0.98] ${
                    amount > 0 && amount < fampayMinDeposit
                      ? isIvory
                        ? 'bg-rose-50 border border-rose-200 text-rose-700 cursor-not-allowed'
                        : 'bg-rose-500/15 border border-rose-500/30 text-rose-300 cursor-not-allowed opacity-90'
                      : isIvory
                      ? 'bg-[#14532D] hover:bg-[#166534] text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                      : 'bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] text-white shadow-violet-glow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Generating Invoice...</span>
                    </>
                  ) : amount > 0 && amount < fampayMinDeposit ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span>Enter ₹{fampayMinDeposit} or greater</span>
                    </>
                  ) : (
                    <>
                      <Receipt className="w-4 h-4" />
                      <span>Make Your Invoice — ₹{amount}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            )
          ) : (
            /* STATE B: ACTIVE INVOICE VIEW (Prominent Step-by-Step FamPay Txn ID / UTR Verification Card) */
            <div
              className={
                isIvory
                  ? 'p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] flex flex-col items-center relative overflow-hidden'
                  : 'p-4 sm:p-5 rounded-2xl bg-[#181820] border border-[#262630] flex flex-col items-center shadow-xl relative overflow-hidden'
              }
            >
              {/* Header with Title + 15-min countdown timer */}
              <div className={`w-full flex items-center justify-between pb-3 mb-3 border-b ${isIvory ? 'border-[#E8E6E0]' : 'border-[#262630]'}`}>
                <div className="flex items-center gap-2">
                  <div
                    className={
                      isIvory
                        ? 'w-8 h-8 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center'
                        : 'w-8 h-8 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center'
                    }
                  >
                    <QrCode className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                  </div>
                  <div className="text-left">
                    <span className={`text-xs font-bold block ${isIvory ? 'text-[#111827]' : 'text-white'}`}>UPI Instant Invoice</span>
                    <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Auto-credited via Txn ID / UTR</span>
                  </div>
                </div>

                <div
                  className={
                    isIvory
                      ? 'flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200'
                      : 'flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30'
                  }
                >
                  <Clock className={`w-3.5 h-3.5 ${isIvory ? 'text-amber-600' : 'text-amber-400'}`} />
                  <span className={`text-xs font-bold font-mono ${isIvory ? 'text-amber-800' : 'text-amber-300'}`}>
                    {timeLeft > 0 ? formatCountdown(timeLeft) : 'Expired'}
                  </span>
                </div>
              </div>

              {/* Desktop 2-Column Checkout Layout (md+) vs Mobile Stacking (< md) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full items-start mb-2">
                {/* STEP 1: Pay exact amount via QR or UPI ID */}
                <div
                  className={
                    isIvory
                      ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl p-3 sm:p-3.5 text-left'
                      : 'w-full bg-[#121217] border border-[#262630] rounded-xl p-3 sm:p-3.5 text-left'
                  }
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`}>
                      <span className={`w-4 h-4 rounded-full text-white flex items-center justify-center text-[10px] font-bold ${isIvory ? 'bg-[#14532D]' : 'bg-[#7c3aed]'}`}>1</span>
                      <span>Step 1: Transfer Exact Amount</span>
                    </span>
                    <span className={`text-[10px] font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                      Ref: <code className={isIvory ? 'text-[#14532D] font-bold' : 'text-[#8b5cf6]'}>{activeInvoice.reference}</code>
                    </span>
                  </div>

                  {/* Amount Highlight */}
                  <div
                    className={
                      isIvory
                        ? 'flex items-center justify-between bg-[#FFFFFF] border border-[#E8E6E0] rounded-xl p-2.5 sm:p-3 mb-2.5'
                        : 'flex items-center justify-between bg-[#181820] border border-[#262630] rounded-xl p-2.5 sm:p-3 mb-2.5'
                    }
                  >
                    <span className={`text-xs font-medium ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Amount to Transfer:</span>
                    <span className={`text-xl font-black font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>₹{activeInvoice.amount}</span>
                  </div>

                  {/* Dynamic QR Code (Dual Layer: Backend Base64 Data URI with Browser SVG Fallback) */}
                  <div className={`w-48 h-48 mx-auto bg-white p-2.5 rounded-2xl flex items-center justify-center my-2 relative ${isIvory ? 'border border-[#E8E6E0]' : 'shadow-xl'}`}>
                    <div className="w-full h-full border-2 border-black flex flex-col items-center justify-center bg-white p-1">
                      {!qrImgError && activeInvoice.qrUrl ? (
                        <img
                          src={activeInvoice.qrUrl}
                          alt={`UPI Auto ₹${activeInvoice.amount}`}
                          className="w-40 h-40 object-contain"
                          onError={() => setQrImgError(true)}
                        />
                      ) : (
                        <QRCodeSVG
                          value={
                            activeInvoice.upiUri ||
                            `upi://pay?pa=${activeInvoice.upiId || merchantUpi || 'Patel.96@fam'}&pn=Payment&am=${activeInvoice.amount}&tn=${activeInvoice.reference}&cu=INR`
                          }
                          size={152}
                          level="M"
                        />
                      )}
                    </div>
                  </div>

                  <div className="text-center text-[10px] text-[#71717a] my-1.5">
                    Scan using GPay, PhonePe, Paytm, CRED or any UPI app
                  </div>

                  {/* UPI ID Copy Box */}
                  {activeInvoice.upiId ? (
                    <div
                      className={
                        isIvory
                          ? 'w-full flex items-center justify-between bg-[#FFFFFF] border border-[#E8E6E0] rounded-xl px-3 py-2 mt-2'
                          : 'w-full flex items-center justify-between bg-[#0b0b0e] border border-[#262630] rounded-xl px-3 py-2 mt-2'
                      }
                    >
                      <div className="flex flex-col text-left min-w-0 pr-2">
                        <span className={`text-[9px] uppercase font-bold ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>UPI VPA</span>
                        <span className={`text-xs font-mono font-bold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{activeInvoice.upiId}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className={
                          isIvory
                            ? 'min-h-[36px] flex items-center gap-1.5 bg-[#ECFDF5] hover:bg-[#D1FAE5] active:scale-95 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#BBF7D0] text-[#14532D] transition-all shrink-0 cursor-pointer'
                            : 'min-h-[36px] flex items-center gap-1.5 bg-[#1f1f2a] hover:bg-[#262630] active:scale-95 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#262630] text-white transition-all shrink-0 cursor-pointer'
                        }
                      >
                        {copiedUpi ? (
                          <Check className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                        ) : (
                          <Copy className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                        )}
                        <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* STEP 2: Input FamPay Txn ID or 12-Digit UTR with 60s smart auto-verify */}
                <div className="w-full">
                  {renderUpiVerificationSection(true)}
                </div>
              </div>

              {/* Cancel / Change Amount button */}
              <button
                type="button"
                onClick={handleCancelInvoice}
                className="w-full min-h-[40px] flex items-center justify-center gap-1.5 py-2 rounded-xl bg-transparent hover:bg-[#181820] text-[#71717a] hover:text-[#a1a1aa] text-xs font-medium border border-transparent hover:border-[#262630] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Cancel / Change Amount</span>
              </button>
            </div>
          )}
        </>
        )
      )}

      {/* METHOD 2: UPI DIRECT MANUAL TRANSFER */}
      {selectedMethod === 'upi_direct' && (
        !upiEnabled ? (
          <div className="bg-[#181820] border border-[#ef4444]/30 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#ef4444]/15 flex items-center justify-center mx-auto text-[#ef4444]">
              <Building className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">UPI Direct is Currently Offline</h3>
              <p className="text-xs text-[#a1a1aa] max-w-sm mx-auto">
                UPI Direct manual deposits have been temporarily disabled by administrator. You can still deposit using UPI Auto QR or Crypto below.
              </p>
            </div>
            <button
              onClick={() => setSelectedMethod(fampayEnabled ? 'fampay' : 'usdt_bep20')}
              className="inline-flex items-center gap-2 bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <span>{fampayEnabled ? 'Continue with UPI Auto' : 'Continue with Crypto'}</span>
            </button>
          </div>
        ) : (
        <div className="flex flex-col gap-4">
          {/* Amount Selector Card */}
          <div className={isIvory ? 'p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0]' : 'p-4 rounded-2xl bg-[#181820] border border-[#262630]'}>
            <div className="flex items-center justify-between mb-2.5">
              <label className={`text-xs font-bold flex items-center gap-1.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                {isIvory && (
                  <span className="w-4 h-4 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] flex items-center justify-center text-[10px] font-bold">1</span>
                )}
                <span>Select Deposit Amount (INR)</span>
              </label>
              {isIvory && (
                <span className="text-[10px] font-medium text-[#6B7280]">Min ₹{upiMinDeposit}</span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5 mb-3">
              {quickAmounts.map((q) => (
                <button
                  key={q}
                  onClick={() => setAmount(q)}
                  className={`py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                    isIvory
                      ? amount === q
                        ? 'bg-[#ECFDF5] text-[#14532D] border border-[#14532D]'
                        : 'bg-[#F7F6F2] text-[#374151] border border-[#E8E6E0] hover:bg-[#ECEAE3]'
                      : amount === q
                      ? 'bg-[#7c3aed] text-white shadow-violet-glow-sm'
                      : 'bg-[#121217] text-[#a1a1aa] border border-[#262630] hover:text-white'
                  }`}
                >
                  ₹{q}
                </button>
              ))}
            </div>
            <div className="relative">
              <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                ₹
              </span>
              <input
                type="number"
                value={amount || ''}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder={`Custom amount (Min ₹${upiMinDeposit})`}
                className={`w-full rounded-xl pl-8 pr-4 py-2.5 text-sm font-bold font-mono focus:outline-none transition-colors border ${
                  isIvory
                    ? amount > 0 && amount < upiMinDeposit
                      ? 'bg-[#F7F6F2] text-[#111827] border-rose-400 focus:border-rose-500'
                      : 'bg-[#F7F6F2] text-[#111827] border-[#E8E6E0] focus:border-[#14532D]'
                    : amount > 0 && amount < upiMinDeposit
                    ? 'bg-[#0b0b0e] text-white border-rose-500/70 focus:border-rose-500 ring-1 ring-rose-500/20'
                    : 'bg-[#0b0b0e] text-white border-[#262630] focus:border-[#7c3aed]'
                }`}
              />
            </div>
            {amount > 0 && amount < upiMinDeposit && (
              <div className={`mt-2.5 flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold animate-pulse ${isIvory ? 'bg-rose-50 border border-rose-200 text-rose-700' : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'}`}>
                <AlertTriangle className={`w-4 h-4 shrink-0 ${isIvory ? 'text-rose-600' : 'text-rose-400'}`} />
                <span>Please enter an amount of ₹{upiMinDeposit} or greater.</span>
              </div>
            )}
          </div>

          <div className={isIvory ? 'p-4 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] flex flex-col text-left' : 'p-4 rounded-2xl bg-[#181820] border border-[#262630] flex flex-col text-left'}>
            <span className={`text-xs font-bold mb-1.5 flex items-center gap-1.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
              {isIvory && (
                <span className="w-4 h-4 rounded-full bg-[#14532D] text-white flex items-center justify-center text-[10px] font-bold">1</span>
              )}
              <span>Step 1: Send payment to Merchant UPI</span>
            </span>
            <div className={isIvory ? 'w-full flex items-center justify-between bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl px-3.5 py-2.5 mb-3' : 'w-full flex items-center justify-between bg-[#0b0b0e] border border-[#262630] rounded-xl px-3.5 py-2.5 mb-3'}>
              <div className="flex flex-col">
                <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Merchant UPI</span>
                <span className={`text-xs font-mono font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  {manualUpi || merchantUpi || 'Contact @DeamonOTPbot for UPI'}
                </span>
              </div>
              {manualUpi || merchantUpi ? (
                <button
                  onClick={handleCopyUpi}
                  className={
                    isIvory
                      ? 'flex items-center gap-1.5 bg-[#ECFDF5] text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#BBF7D0] text-[#14532D] hover:bg-[#D1FAE5] cursor-pointer'
                      : 'flex items-center gap-1.5 bg-[#1f1f2a] text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#262630] text-white hover:bg-[#262630]'
                  }
                >
                  {copiedUpi ? (
                    <Check className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                  ) : (
                    <Copy className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  )}
                  <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                </button>
              ) : null}
            </div>

            {manualUpi || merchantUpi ? (
              <div className={isIvory ? 'flex flex-col items-center justify-center my-2 p-3 bg-[#F7F6F2] rounded-xl border border-[#E8E6E0]' : 'flex flex-col items-center justify-center my-2 p-3 bg-[#121217] rounded-xl border border-[#262630]'}>
                <div className={`w-44 h-44 bg-white p-2.5 rounded-2xl flex items-center justify-center ${isIvory ? 'border border-[#E8E6E0]' : 'shadow-xl'}`}>
                  <div className="w-full h-full border-2 border-black flex flex-col items-center justify-center bg-white p-1">
                    <QRCodeSVG
                      value={`upi://pay?pa=${manualUpi || merchantUpi}&pn=Payment${amount ? `&am=${amount}` : ''}&cu=INR`}
                      size={144}
                      level="M"
                    />
                  </div>
                </div>
                <span className={`text-[10px] mt-2 flex items-center gap-1 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  <QrCode className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  Scan with GPay, PhonePe, Paytm or any UPI app
                </span>
              </div>
            ) : null}

            {renderProofSubmissionSection(false)}
          </div>
        </div>
        )
      )}

      {/* METHOD 2B: USDT (BEP-20) AUTO DEPOSIT */}
      {selectedMethod === 'usdt_bep20_auto' && (
        <div className="flex flex-col gap-4">
          {!bscInvoice ? (
            <div className="p-4 rounded-2xl bg-[#181820] border border-[#262635] space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                    <img
                      src={`${import.meta.env.BASE_URL}icons/tether.svg`}
                      alt="USDT BEP-20"
                      className="w-4 h-4 shrink-0 rounded-full object-contain"
                    />
                    USDT (BEP-20) Instant AutoPay
                  </h4>
                  <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                    {isUsdPref ? (
                      <>Min <span className="text-amber-400 font-bold">{Math.max(0.01, Number((cwalletMinDeposit / usdtInrRate).toFixed(2)))} USDT</span></>
                    ) : (
                      <>Rate: <span className="text-amber-400 font-bold">1 USDT = ₹{usdtInrRate}</span> · Min {Math.max(0.01, Number((cwalletMinDeposit / usdtInrRate).toFixed(2)))} USDT</>
                    )}
                  </p>
                </div>
                <span className={`text-[10px] font-mono font-bold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 ${
                  isIvory ? 'text-[#111827]' : theme === 'light' ? 'text-slate-900' : 'text-zinc-200'
                }`}>
                  BSC Network
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-white block mb-2">
                  Select Deposit Amount (USDT)
                </label>
                <div className="grid grid-cols-5 gap-1.5 mb-3">
                  {quickUsdtAmounts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setUsdtInput(String(q))}
                      className={`py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                        usdtAmount === q
                          ? 'btn-25d-primary'
                          : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      ${q}
                    </button>
                  ))}
                </div>
                <div className="flex items-center bg-[#101016] rounded-xl border border-[#262635] focus-within:ring-2 focus-within:ring-amber-500/50 transition-all overflow-hidden">
                  <span className="px-3.5 py-2.5 text-xs font-extrabold text-amber-400 bg-[#14141d] border-r border-[#262635] shrink-0 select-none">
                    USDT :
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={usdtInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^\d*(\.\d{0,4})?$/.test(val)) {
                        setUsdtInput(val);
                      }
                    }}
                    placeholder={`Min ${Math.max(0.01, Number((cwalletMinDeposit / usdtInrRate).toFixed(2)))}`}
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm font-bold font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#111118] border border-amber-500/20 flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="text-xs text-[#a1a1aa]">
                    {isUsdPref ? 'You will receive:' : 'You will receive (approx.):'}
                  </span>
                  {bscUsdtBonusEnabled && bscUsdtBonusPercent > 0 && (
                    <span className="text-[10px] font-bold text-[#22c55e]">
                      Includes +{bscUsdtBonusPercent}% Auto-Deposit Offer Bonus
                    </span>
                  )}
                </div>
                <span className="text-sm font-extrabold font-mono text-amber-400 shrink-0">
                  {(() => {
                    const mult = bscUsdtBonusEnabled && bscUsdtBonusPercent > 0 ? 1 + bscUsdtBonusPercent / 100 : 1;
                    return isUsdPref
                      ? `≈ $${usdtAmount > 0 ? (usdtAmount * mult).toFixed(2) : '0.00'} USD`
                      : `≈ ₹${usdtAmount > 0 ? Math.round(usdtAmount * usdtInrRate * mult) : 0}`;
                  })()}
                </span>
              </div>

              <button
                type="button"
                disabled={isCreatingBsc || !bscUsdtEnabled}
                onClick={handleCreateBscInvoice}
                className="w-full py-3 rounded-xl btn-25d-primary font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isCreatingBsc ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating BEP-20 Address...</span>
                  </>
                ) : (
                  <>
                    <QrCode className="w-4 h-4" />
                    <span>Generate USDT Deposit Address</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#181820] border border-amber-500/30 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                    BSC (BEP-20) · USDT Only
                  </span>
                  <h4 className="text-sm font-extrabold text-white">
                    Send {bscInvoice.amount_usdt} USDT
                  </h4>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold font-mono">
                  {isUsdPref ? `≈ $${bscInvoice.amount_usdt} USD` : `≈ ₹${bscInvoice.amount_inr}`}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2 text-[11px] text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Send <strong>USDT on BNB Smart Chain (BEP-20)</strong> only. Sending any other token or network may result in permanent loss.
                </span>
              </div>

              <div className="flex flex-col items-center justify-center bg-white p-3 rounded-2xl w-fit mx-auto">
                <QRCodeSVG value={bscInvoice.temp_address} size={172} />
              </div>

              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-[#101016] border border-[#262635]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#a1a1aa]">
                      Exact Amount (USDT BEP-20)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(String(bscInvoice.amount_usdt));
                        setCopiedBscAmount(true);
                        setTimeout(() => setCopiedBscAmount(false), 1800);
                      }}
                      className="text-[11px] font-bold text-amber-400 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedBscAmount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedBscAmount ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="text-sm font-extrabold font-mono text-white">
                    {bscInvoice.amount_usdt} USDT
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#101016] border border-[#262635]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#a1a1aa]">
                      BEP-20 Deposit Address
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCustom(bscInvoice.temp_address, 'bsc-temp-addr')}
                      className="text-[11px] font-bold text-[#a78bfa] flex items-center gap-1 cursor-pointer"
                    >
                      {copiedAddressId === 'bsc-temp-addr' ? (
                        <Check className="w-3.5 h-3.5 text-[#22c55e]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedAddressId === 'bsc-temp-addr' ? 'Copied' : 'Copy Address'}</span>
                    </button>
                  </div>
                  <div className="text-xs font-mono text-white break-all select-all">
                    {bscInvoice.temp_address}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-[#a1a1aa] bg-[#101016] px-3 py-2 rounded-xl border border-[#262635]">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#a78bfa] animate-pulse" />
                  <span>Auto-checking BSC every 5s...</span>
                </div>
                <span className={`font-mono font-bold ${bscSecondsLeft <= 120 ? 'text-rose-400' : 'text-amber-400'}`}>
                  {String(Math.floor(bscSecondsLeft / 60)).padStart(2, '0')}:{String(bscSecondsLeft % 60).padStart(2, '0')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isCheckingBsc}
                  onClick={handleManualCheckBsc}
                  className="py-3 rounded-xl btn-25d-primary font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isCheckingBsc ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Checking Payment...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Check Payment</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isCancellingBsc}
                  onClick={handleCancelBscInvoice}
                  className="py-3 rounded-xl btn-25d-secondary text-[#ef4444] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isCancellingBsc ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  <span>Cancel Invoice</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* METHOD 3: LIVE CRYPTO & MANUAL CUSTOM METHODS */}
      {selectedMethod === 'usdt_bep20' && (
        <div className="flex flex-col gap-4">
          {/* Amount Selector Card */}
          <div className="p-4 rounded-2xl bg-[#181820] shadow-sm space-y-3">
            <label className="text-xs font-bold text-white block">
              {isUsdPref ? 'Select Deposit Amount (USDT)' : 'Select Deposit Amount (INR)'}
            </label>
            {isUsdPref ? (
              <>
                <div className="grid grid-cols-5 gap-1.5">
                  {quickUsdtAmounts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setCryptoUsdtInput(String(q))}
                      className={`py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                        cryptoUsdtAmount === q
                          ? 'btn-25d-primary'
                          : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      ${q}
                    </button>
                  ))}
                </div>
                <div className="flex items-center bg-[#101016] rounded-xl border border-[#262635] focus-within:ring-2 focus-within:ring-[#7c3aed]/50 transition-all overflow-hidden">
                  <span className="px-3.5 py-2.5 text-xs font-extrabold text-emerald-400 bg-[#14141d] border-r border-[#262635] shrink-0 select-none">
                    USDT :
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={cryptoUsdtInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^\d*(\.\d{0,4})?$/.test(val)) {
                        setCryptoUsdtInput(val);
                      }
                    }}
                    placeholder={`Min ${minManualCryptoUsdt} USDT`}
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm font-bold font-mono text-white focus:outline-none"
                  />
                </div>
                <div className="p-2.5 rounded-xl bg-[#111118] border border-emerald-500/20 flex items-center justify-between text-xs">
                  <span className="text-[#a1a1aa]">Deposit Value:</span>
                  <span className="font-extrabold font-mono text-emerald-400">
                    ${cryptoUsdtAmount > 0 ? cryptoUsdtAmount.toFixed(2) : '0.00'} USD
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-5 gap-1.5">
                  {quickAmounts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setAmount(q)}
                      className={`py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                        amount === q
                          ? 'btn-25d-primary'
                          : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      ₹{q}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#22c55e]">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={amount || ''}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder={`Custom amount (Min ₹${cwalletMinDeposit})`}
                    className="w-full bg-[#101016] rounded-xl pl-8 pr-4 py-2.5 text-sm font-bold font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all"
                  />
                </div>
                <div className="p-2.5 rounded-xl bg-[#111118] border border-[#262635] flex items-center justify-between text-xs">
                  <span className="text-[#a1a1aa]">Approx. USD Equivalent:</span>
                  <span className="font-extrabold font-mono text-emerald-400">
                    ≈ ${amount > 0 ? (amount / manualCryptoRate).toFixed(2) : '0.00'} USDT
                  </span>
                </div>
              </>
            )}
          </div>

          {isLoadingManual ? (
            <div className="p-8 rounded-2xl bg-[#181820] flex flex-col items-center justify-center shadow-sm">
              <div className="w-6 h-6 border-2 border-[#7c3aed] border-t-transparent rounded-full animate-spin mb-2" />
              <span className="text-xs text-[#a1a1aa]">Loading payment methods...</span>
            </div>
          ) : manualMethods.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#181820] flex flex-col items-center text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-3">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
              <span className="text-sm font-bold text-white">No Crypto Gateways Active</span>
              <p className="text-xs text-[#a1a1aa] mt-1 max-w-xs">
                Custom crypto payment methods (Cwallet / USDT) are currently not configured. Please use UPI Auto or contact support @DeamonOTPbot.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {/* Selector Pills if multiple methods exist */}
              {cryptoMethods.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {cryptoMethods.map((m) => {
                    const isActive = (selectedManualId === m.id || (!selectedManualId && cryptoMethods[0].id === m.id));
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSelectedManualId(m.id);
                          setSelectedCryptoNetworkId('bep20');
                        }}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                          isActive
                            ? 'btn-25d-primary'
                            : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}icons/${m.name.toLowerCase().includes('cwallet') ? 'cwallet.svg' : 'crypto-coins.svg'}`}
                          alt={m.name}
                          className={`w-4 h-4 shrink-0 object-contain ${m.name.toLowerCase().includes('cwallet') ? 'rounded' : ''}`}
                        />
                        {m.name}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeManualMethod && (() => {
                const isCwalletMethod = activeManualMethod.name.trim().toLowerCase() === 'cwallet';
                const cleanCaption = decodeHtmlEntities(activeManualMethod.caption);
                const networks = parseCryptoPaymentNetworks(activeManualMethod.caption, isCwalletMethod);
                const currentNetwork =
                  networks.find((n) => n.id === selectedCryptoNetworkId) || networks[0];

                return (
                  <div className="p-4 rounded-2xl bg-[#181820] flex flex-col text-left shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        <img
                          src={`${import.meta.env.BASE_URL}icons/${activeManualMethod.name.toLowerCase().includes('cwallet') ? 'cwallet.svg' : 'crypto-coins.svg'}`}
                          alt={activeManualMethod.name}
                          className={`w-5 h-5 shrink-0 object-contain ${activeManualMethod.name.toLowerCase().includes('cwallet') ? 'rounded' : ''}`}
                        />
                        {activeManualMethod.name}
                      </span>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#22c55e]/15 text-[#22c55e] font-semibold">
                        Manual Verification
                      </span>
                    </div>

                    {/* Step 1: Destination Address / UID */}
                    {isCwalletMethod ? (
                      /* Dedicated Cwallet Method (Method 1) */
                      <div className="flex flex-col items-center justify-center my-1 p-3 bg-[#121217] rounded-2xl mb-3">
                        <div className="max-w-[280px] w-full rounded-2xl overflow-hidden border border-[#262630] shadow-2xl bg-white p-1">
                          <img
                            src={activeManualMethod.qr_url || cwalletCardImg}
                            alt="Cwallet Card"
                            className="w-full h-auto object-contain rounded-xl"
                          />
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white bg-[#181820] px-3 py-1.5 rounded-xl border border-[#262630]">
                            UID: {currentNetwork?.address || '61286356'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCustom(currentNetwork?.address || '61286356', 'cwallet-uid')}
                            className={`px-3 py-1.5 rounded-xl text-white text-xs font-bold transition-all shadow-violet-glow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                              copiedAddressId === 'cwallet-uid'
                                ? 'bg-[#22c55e]'
                                : 'bg-[#7c3aed] hover:bg-[#6d28d9]'
                            }`}
                          >
                            {copiedAddressId === 'cwallet-uid' ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy UID</span>
                              </>
                            )}
                          </button>
                        </div>
                        <span className="text-[10px] text-[#a1a1aa] mt-2 flex items-center gap-1">
                          <QrCode className="w-3 h-3 text-[#8b5cf6]" />
                          Scan with Cwallet app or transfer directly to UID {currentNetwork?.address || '61286356'}
                        </span>
                      </div>
                    ) : networks.length > 0 && currentNetwork ? (
                      /* Normal Crypto Method: Single Selected Chain Address + QR with Chain Picker Popup */
                      <div className="flex flex-col gap-3 mb-3">
                        {/* Select / Change Chain Trigger */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#a1a1aa] uppercase tracking-wider">
                            {networks.length > 1 ? 'Deposit Chain' : 'Deposit Address'}
                          </span>
                          {networks.length > 1 && (hasPickedChain || networks.length === 1) && (
                            <button
                              type="button"
                              onClick={() => setIsChainPickerOpen(true)}
                              className="btn-25d-secondary text-[11px] font-bold px-2.5 py-1 rounded-xl text-[#a78bfa] cursor-pointer"
                            >
                              Change Chain
                            </button>
                          )}
                        </div>

                        {networks.length > 1 && !hasPickedChain ? (
                          <button
                            type="button"
                            onClick={() => {
                              hapticFeedback.selection();
                              setIsChainPickerOpen(true);
                            }}
                            className="store-server-card w-full p-4 rounded-2xl flex items-center justify-between gap-3 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-transparent flex items-center justify-center shrink-0">
                                <img
                                  src={`${import.meta.env.BASE_URL}icons/crypto-coins.svg`}
                                  alt="Select Chain"
                                  className="w-8 h-8 object-contain"
                                />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs sm:text-sm font-extrabold text-white">
                                  Select Chain
                                </span>
                                <span className="text-[11px] text-[#a1a1aa] truncate">
                                  Choose {networks.map((n) => n.name).join(' or ')}
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#a78bfa] shrink-0" />
                          </button>
                        ) : (
                          <>
                            {/* Single Active Chain Address Card */}
                            <div className="p-3 rounded-xl bg-[#181820] border border-[#7c3aed]/60 flex flex-col gap-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-white">{currentNetwork.name}</span>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#7c3aed]/20 text-[#c4b5fd] font-semibold">
                                    {currentNetwork.badge}
                                  </span>
                                </div>
                                <span className="text-[10px] text-[#a78bfa] font-semibold flex items-center gap-1">
                                  <QrCode className="w-3 h-3 text-[#a78bfa]" /> QR Active
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 bg-[#0b0b0e] p-2.5 rounded-lg border border-[#262630]">
                                <span className="text-xs font-mono font-bold text-white break-all select-all">
                                  {currentNetwork.address}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCustom(currentNetwork.address, currentNetwork.id)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer ${
                                    copiedAddressId === currentNetwork.id
                                      ? 'bg-[#22c55e] text-white shadow-sm'
                                      : 'bg-[#7c3aed] hover:bg-[#6d28d9] text-white shadow-violet-glow-sm'
                                  }`}
                                  title={`Copy ${currentNetwork.name} address`}
                                >
                                  {copiedAddressId === currentNetwork.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copy {currentNetwork.id.toUpperCase()}</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {currentNetwork.description && (
                                <span className="text-[10px] text-[#71717a]">
                                  {currentNetwork.description}
                                </span>
                              )}
                            </div>

                            {/* Dynamic QR Code for the Active Selected Network */}
                            <div className="flex flex-col items-center justify-center p-3.5 bg-[#121217] rounded-xl border border-[#262630]">
                              <div className="w-44 h-44 bg-white p-2.5 rounded-2xl shadow-xl flex items-center justify-center">
                                <div className="w-full h-full border-2 border-black flex flex-col items-center justify-center bg-white p-1">
                                  <QRCodeSVG value={currentNetwork.address} size={140} level="M" />
                                </div>
                              </div>
                              <span className="text-xs text-white font-semibold mt-2.5 flex items-center gap-1.5">
                                <QrCode className="w-3.5 h-3.5 text-[#8b5cf6]" />
                                Scan to pay with <b>{currentNetwork.name}</b>
                              </span>
                              <span className="text-[10px] text-[#a1a1aa] mt-0.5">
                                Address: <span className="font-mono text-violet-300">{currentNetwork.address.slice(0, 10)}...{currentNetwork.address.slice(-6)}</span>
                              </span>
                            </div>

                            {/* Network Caution Alert */}
                            <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-200/90 flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              <span>
                                <b>Network Caution:</b> Send funds strictly via <b>{currentNetwork.name}</b>. Assets sent to the wrong chain or address cannot be recovered.
                              </span>
                            </div>
                          </>
                        )}

                        {/* Chain Selection Popup Modal */}
                        {isChainPickerOpen && (
                          <div
                            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
                            onClick={() => setIsChainPickerOpen(false)}
                          >
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="w-full max-w-sm rounded-3xl bg-[#14141d] border border-[#262630] p-4 shadow-2xl space-y-3 animate-slideUp"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="text-sm font-extrabold text-white">Select Network Chain</h4>
                                  <p className="text-[11px] text-[#a1a1aa]">Choose the chain you will send USDT on</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setIsChainPickerOpen(false)}
                                  className="w-7 h-7 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[#a1a1aa] flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="space-y-2">
                                {networks.map((net) => {
                                  const isSelected = hasPickedChain && currentNetwork.id === net.id;
                                  return (
                                    <button
                                      key={net.id}
                                      type="button"
                                      onClick={() => {
                                        hapticFeedback.selection();
                                        setSelectedCryptoNetworkId(net.id);
                                        setHasPickedChain(true);
                                        setIsChainPickerOpen(false);
                                      }}
                                      className={`w-full p-3.5 rounded-2xl text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                                        isSelected
                                          ? 'bg-[#7c3aed]/20 border border-[#7c3aed] text-white'
                                          : 'store-server-card text-white'
                                      }`}
                                    >
                                      <div className="flex flex-col min-w-0">
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs font-extrabold">{net.name}</span>
                                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#7c3aed]/20 text-[#c4b5fd] font-bold">
                                            {net.badge}
                                          </span>
                                        </div>
                                        {net.description && (
                                          <span className="text-[10px] text-[#a1a1aa] truncate mt-0.5">
                                            {net.description}
                                          </span>
                                        )}
                                      </div>
                                      <ChevronRight className="w-4 h-4 text-[#a78bfa] shrink-0" />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Fallback for other manual instructions */
                      <div className="flex flex-col gap-3 mb-3">
                        {cleanCaption && (
                          <div className="p-3 bg-[#121217] border border-[#262630] rounded-xl flex items-start justify-between gap-2">
                            <span className="text-xs text-[#e4e4e7] leading-relaxed break-words whitespace-pre-wrap">
                              {cleanCaption}
                            </span>
                            <button
                              onClick={() => handleCopyCustom(cleanCaption)}
                              className="p-1.5 bg-[#1f1f2a] rounded-lg border border-[#262630] text-white hover:bg-[#262630] shrink-0 cursor-pointer"
                              title="Copy details"
                            >
                              {copiedText ? (
                                <Check className="w-3.5 h-3.5 text-[#22c55e]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-[#8b5cf6]" />
                              )}
                            </button>
                          </div>
                        )}
                        {activeManualMethod.qr_url && (
                          <div className="flex flex-col items-center justify-center p-3 bg-[#121217] rounded-xl border border-[#262630]">
                            <div className="w-44 h-44 bg-white p-2.5 rounded-2xl shadow-xl flex items-center justify-center">
                              <div className="w-full h-full border-2 border-black flex flex-col items-center justify-center bg-white p-1">
                                <img
                                  src={activeManualMethod.qr_url}
                                  alt={activeManualMethod.name}
                                  className="w-40 h-40 object-contain"
                                />
                              </div>
                            </div>
                            <span className="text-[10px] text-[#a1a1aa] mt-2 flex items-center gap-1">
                              <QrCode className="w-3 h-3 text-[#8b5cf6]" />
                              Scan QR code to pay
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step 2: Submit Payment Screenshot (identical to UPI Direct) */}
                    {renderProofSubmissionSection(true)}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
      </>
      )}

      {/* Security Assurance */}
      <div
        className={
          isIvory
            ? 'mt-4 p-3 bg-[#FFFFFF] border border-[#E8E6E0] rounded-xl flex items-center gap-2.5 text-xs text-[#6B7280]'
            : 'mt-4 p-3 bg-[#181820]/60 border border-[#262630] rounded-xl flex items-center gap-2.5 text-xs text-[#a1a1aa]'
        }
      >
        <ShieldCheck className={`w-4 h-4 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
        <span>
          Deposited funds are instantly credited to your Transferable Main Balance.
        </span>
      </div>

      {/* Confirmation Modal for UPI Direct Screenshot Submission (Mini App Bot Handoff & Website Upload) */}
      {screenshotConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => {
            if (!isSubmittingScreenshot) setScreenshotConfirmOpen(false);
          }}
        >
          <div
            style={{ backgroundColor: isIvory ? '#FFFFFF' : '#16161f', opacity: 1 }}
            className={
              isIvory
                ? 'w-full max-w-md rounded-2xl border border-[#E8E6E0] bg-[#FFFFFF] shadow-xl overflow-hidden'
                : 'w-full max-w-md rounded-2xl border border-[#2e2e40] bg-[#16161f] shadow-2xl overflow-hidden'
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={
                isIvory
                  ? 'px-5 py-4 border-b border-[#E8E6E0] bg-[#F7F6F2] flex items-center justify-between gap-2'
                  : 'px-5 py-4 border-b border-[#262635] bg-[#12121a] flex items-center justify-between gap-2'
              }
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={
                    isIvory
                      ? 'w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center text-[#14532D]'
                      : 'w-9 h-9 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center text-[#a78bfa]'
                  }
                >
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {isTg ? 'Confirm Screenshot Upload via Bot' : 'Confirm Payment Screenshot'}
                  </h3>
                  <p className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    {selectedMethod === 'usdt_bep20'
                      ? `${activeManualMethod?.name || 'Crypto'} Manual Verification`
                      : 'UPI Direct Manual Verification'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSubmittingScreenshot}
                onClick={() => setScreenshotConfirmOpen(false)}
                className={
                  isIvory
                    ? 'p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#ECEAE3] cursor-pointer'
                    : 'p-1.5 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-[#20202c] cursor-pointer'
                }
                aria-label="Close confirmation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div
                className={
                  isIvory
                    ? 'bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl p-3 space-y-1.5'
                    : 'bg-[#121217] border border-[#262630] rounded-xl p-3 space-y-1.5'
                }
              >
                <div className="flex items-center justify-between">
                  <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Deposit Amount</span>
                  <span className={`text-base font-black font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                    {selectedMethod === 'usdt_bep20' && isUsdPref
                      ? `${cryptoUsdtAmount > 0 ? cryptoUsdtAmount.toFixed(2) : '0.00'} USDT`
                      : `₹${Math.floor(effectiveProofAmount)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Payment Method</span>
                  <span className={`font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {selectedMethod === 'usdt_bep20'
                      ? activeManualMethod?.name || 'Crypto'
                      : 'UPI Direct (Manual)'}{' '}
                    (Screenshot)
                  </span>
                </div>
              </div>

              {isTg ? (
                <div
                  className={
                    isIvory
                      ? 'bg-[#ECFDF5] border border-[#BBF7D0] rounded-xl p-3 text-[11px] text-[#14532D] leading-relaxed space-y-1'
                      : 'bg-[#7c3aed]/10 border border-[#7c3aed]/30 rounded-xl p-3 text-[11px] text-violet-200 leading-relaxed space-y-1'
                  }
                >
                  <div className={`font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>What happens next:</div>
                  <p>
                    1. The Mini App will <b>close temporarily</b>.
                  </p>
                  <p>
                    2. Our bot will immediately send you a message in Telegram chat asking for your{' '}
                    <b>
                      {selectedMethod === 'usdt_bep20' && isUsdPref
                        ? `${cryptoUsdtAmount > 0 ? cryptoUsdtAmount.toFixed(2) : '0.00'} USDT`
                        : `₹${Math.floor(effectiveProofAmount)}`}
                    </b>{' '}
                    {selectedMethod === 'usdt_bep20'
                      ? activeManualMethod?.name || 'crypto'
                      : 'UPI'}{' '}
                    payment screenshot.
                  </p>
                  <p>
                    3. Reply with the screenshot photo there — Admins will verify and credit your wallet!
                  </p>
                </div>
              ) : (
                screenshotPreviewUrl && (
                  <div className={`rounded-xl overflow-hidden max-h-52 flex items-center justify-center ${isIvory ? 'bg-[#F7F6F2] border border-[#E8E6E0]' : 'bg-black/40 border border-[#262630]'}`}>
                    <img
                      src={screenshotPreviewUrl}
                      alt="Confirm screenshot"
                      className="max-h-52 w-auto object-contain"
                    />
                  </div>
                )
              )}
            </div>

            <div
              className={
                isIvory
                  ? 'px-5 py-3.5 border-t border-[#E8E6E0] bg-[#F7F6F2] flex items-center justify-end gap-2'
                  : 'px-5 py-3.5 border-t border-[#262635] bg-[#12121a] flex items-center justify-end gap-2'
              }
            >
              <button
                type="button"
                disabled={isSubmittingScreenshot}
                onClick={() => setScreenshotConfirmOpen(false)}
                className={
                  isIvory
                    ? 'px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:text-[#111827] hover:bg-[#ECEAE3] cursor-pointer'
                    : 'px-4 py-2 rounded-xl text-xs font-semibold text-[#a1a1aa] hover:text-white hover:bg-[#20202c] cursor-pointer'
                }
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingScreenshot}
                onClick={handleConfirmScreenshotAction}
                className={
                  isIvory
                    ? 'px-5 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-extrabold disabled:opacity-50 cursor-pointer flex items-center gap-1.5'
                    : 'px-5 py-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6366f1] hover:from-[#6d28d9] hover:to-[#4f46e5] text-white text-xs font-extrabold shadow-md disabled:opacity-50 cursor-pointer flex items-center gap-1.5'
                }
              >
                {isSubmittingScreenshot ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{isTg ? 'Opening Bot...' : 'Uploading...'}</span>
                  </>
                ) : (
                  <span>{isTg ? 'Confirm & Open Bot Chat' : 'Confirm & Submit'}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <PaymentSuccessModal
        data={paymentSuccess}
        theme={theme}
        onClose={() => setPaymentSuccess(null)}
        onGoToStore={() => {
          setPaymentSuccess(null);
          setActiveTab('store');
        }}
        onViewHistory={() => {
          setPaymentSuccess(null);
          setActiveTab('history');
        }}
      />
    </div>
  );
};
