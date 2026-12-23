import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  adminApi,
  Server1Settings,
  Server2StockItemAdmin,
  ManagedServerConfig,
  SmmProvider,
  SmmCategory,
  SmmOrder,
} from '../../../api/adminApi';
import { useApp } from '../../../context/AppContext';
import {
  Server,
  Key,
  Globe,
  Upload,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Percent,
  Database,
  Search,
  Radio,
  TrendingUp,
  Edit2,
  Pin,
  X,
  Archive,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { PinServiceModal, PreselectedServiceInfo } from '../PinServiceModal';
import { useAdminConfirmDialog } from '../AdminConfirmModal';
import { PinnedServiceItem } from '../../../api/endpoints';
const PinnedServicesTab = React.lazy(() => import('./PinnedServicesTab').then(m => ({ default: m.PinnedServicesTab })));

type ServerSubTab = 'server1' | 'server2' | 'server3_4' | 'server5' | 'pinned';

export const ServerManagementTab: React.FC = () => {
  const { addToast, refreshVirtualServer } = useApp();
  const { confirm, prompt: promptDialog, dialog: confirmDialog } = useAdminConfirmDialog();
  const [subTab, setSubTab] = useState<ServerSubTab>('server1');

  // ============================================================================
  // PINNED SERVICES GLOBAL STATE & QUICK PIN MODAL (FEATURE B)
  // ============================================================================
  const [pinnedList, setPinnedList] = useState<PinnedServiceItem[]>([]);
  const [quickPinModal, setQuickPinModal] = useState<{
    isOpen: boolean;
    service: PreselectedServiceInfo | null;
    defaultServer?: number;
  }>({ isOpen: false, service: null, defaultServer: 1 });

  const loadPinnedList = useCallback(async () => {
    try {
      const res = await adminApi.getPinnedServices();
      if (res?.success && Array.isArray(res.pinned)) {
        setPinnedList(res.pinned);
      }
    } catch {
      console.warn('Failed to refresh pinned services list');
    }
  }, []);

  useEffect(() => {
    loadPinnedList();
  }, [loadPinnedList]);

  const isServicePinned = useCallback(
    (serverNo: number, serviceId: string) => {
      return pinnedList.some(
        (p) =>
          p.server_no === serverNo &&
          String(p.service_id).trim().toLowerCase() === String(serviceId).trim().toLowerCase()
      );
    },
    [pinnedList]
  );

  // ============================================================================
  // SERVER 1 STATE
  // ============================================================================
  const [s1Settings, setS1Settings] = useState<Server1Settings | null>(null);
  const [s1Loading, setS1Loading] = useState(false);
  const [s1NewToken, setS1NewToken] = useState('');
  const [s1GlobalMarkupInput, setS1GlobalMarkupInput] = useState('');
  const [s1CountryCode, setS1CountryCode] = useState('');
  const [s1CountryMarkup, setS1CountryMarkup] = useState('');

  const loadServer1 = useCallback(async () => {
    setS1Loading(true);
    try {
      const res = await adminApi.getServer1Settings();
      if (res?.success && res.settings) {
        setS1Settings(res.settings);
        setS1GlobalMarkupInput(String(res.settings.global_markup || 20));
      }
    } catch {
      addToast('Failed to load Server 1 settings', 'error');
    } finally {
      setS1Loading(false);
    }
  }, [addToast]);

  const handleToggleServer1 = async () => {
    if (!s1Settings) return;
    const newStatus = s1Settings.status === 'on' ? 'off' : 'on';
    try {
      const res = await adminApi.toggleServer1(newStatus);
      if (res?.success) {
        setS1Settings((prev) => (prev ? { ...prev, status: newStatus } : null));
        addToast(`Server 1 switched ${newStatus.toUpperCase()}`, 'success');
      }
    } catch {
      addToast('Failed to toggle Server 1 status', 'error');
    }
  };

  const handleUpdateS1Token = async () => {
    if (!s1NewToken.trim()) return;
    try {
      const res = await adminApi.setServer1Token(s1NewToken.trim());
      if (res?.success) {
        setS1Settings((prev) => (prev ? { ...prev, has_token: true } : null));
        setS1NewToken('');
        addToast('Server 1 LZT Token updated successfully', 'success');
      }
    } catch {
      addToast('Failed to update LZT token', 'error');
    }
  };

  const handleUpdateS1GlobalMarkup = async () => {
    const num = parseFloat(s1GlobalMarkupInput);
    if (isNaN(num) || num < 0) {
      addToast('Please enter a valid markup percentage', 'error');
      return;
    }
    try {
      const res = await adminApi.updateServer1GlobalMarkup(num);
      if (res?.success) {
        setS1Settings((prev) => (prev ? { ...prev, global_markup: num } : null));
        addToast(`Global markup updated to ${num}%`, 'success');
      }
    } catch {
      addToast('Failed to update global markup', 'error');
    }
  };

  const handleSetCountryMarkup = async () => {
    if (!s1CountryCode.trim()) return;
    const num = parseFloat(s1CountryMarkup);
    if (isNaN(num) || num < 0) {
      addToast('Please enter a valid country markup', 'error');
      return;
    }
    try {
      const country = s1CountryCode.trim().toUpperCase();
      const res = await adminApi.updateServer1Markup(country, num);
      if (res?.success) {
        setS1Settings((prev) => {
          if (!prev) return null;
          const updated = { ...prev.country_markups };
          if (num === 0) {
            delete updated[country];
          } else {
            updated[country] = num;
          }
          return { ...prev, country_markups: updated };
        });
        setS1CountryCode('');
        setS1CountryMarkup('');
        addToast(`Country ${country} markup updated to ${num}%`, 'success');
      }
    } catch {
      addToast('Failed to set country markup', 'error');
    }
  };

  // ============================================================================
  // SERVER 2 STATE (STOCK MANAGEMENT)
  // ============================================================================
  const [s2Stock, setS2Stock] = useState<Server2StockItemAdmin[]>([]);
  const [s2Loading, setS2Loading] = useState(false);
  const [s2TierFilter, setS2TierFilter] = useState<'all' | 'good' | 'cheap'>('all');
  const [s2Search, setS2Search] = useState('');
  const [s2UploadMode, setS2UploadMode] = useState<'bot' | 'single' | 'bulk'>('bot');
  const [s2MoveConfirmOpen, setS2MoveConfirmOpen] = useState(false);
  const [s2MovePrice, setS2MovePrice] = useState('');
  const [s2MovingTier, setS2MovingTier] = useState(false);

  const handleOpenBotUpload = (mode: 'zip' | 'single') => {
    const botUsername = (window as any).Telegram?.WebApp?.initDataUnsafe?.bot_username || 'DeamonOTPBot';
    const param = mode === 'zip' ? 'upload_zip' : 'upload_session';
    const deepLink = `https://t.me/${botUsername}?start=${param}`;

    if (window.Telegram?.WebApp?.openTelegramLink) {
      window.Telegram.WebApp.openTelegramLink(deepLink);
      window.Telegram.WebApp.close();
    } else {
      window.open(deepLink, '_blank');
    }
  };

  // Single upload form
  const [s2SingleTier, setS2SingleTier] = useState<'good' | 'cheap'>('good');
  const [s2SinglePhone, setS2SinglePhone] = useState('');
  const [s2SingleCountry, setS2SingleCountry] = useState('India');
  const [s2SingleYear, setS2SingleYear] = useState('2023');
  const [s2SinglePrice, setS2SinglePrice] = useState('120');
  const [s2Single2fa, setS2Single2fa] = useState('');

  // Bulk upload form
  const [s2BulkTier, setS2BulkTier] = useState<'good' | 'cheap'>('good');
  const [s2BulkCountry, setS2BulkCountry] = useState('India');
  const [s2BulkYear, setS2BulkYear] = useState('2023');
  const [s2BulkPrice, setS2BulkPrice] = useState('120');
  const [s2BulkText, setS2BulkText] = useState('');
  const [s2IsSubmitting, setS2IsSubmitting] = useState(false);

  const loadServer2Stock = useCallback(async () => {
    setS2Loading(true);
    try {
      const res = await adminApi.getServer2Stock({
        tier: s2TierFilter === 'all' ? undefined : s2TierFilter,
        limit: 150,
      });
      if (res?.success && res.items) {
        setS2Stock(res.items);
      }
    } catch {
      addToast('Failed to load Server 2 stock inventory', 'error');
    } finally {
      setS2Loading(false);
    }
  }, [s2TierFilter, addToast]);

  const handleAddSingleStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!s2SinglePhone.trim()) {
      addToast('Phone number is required', 'error');
      return;
    }
    setS2IsSubmitting(true);
    try {
      const res = await adminApi.addServer2StockSingle({
        phone: s2SinglePhone.trim(),
        country_name: s2SingleCountry.trim(),
        quality_tier: s2SingleTier,
        account_year: parseInt(s2SingleYear) || 2023,
        price: parseFloat(s2SinglePrice) || 100,
        twofa: s2Single2fa.trim() || undefined,
      });
      if (res?.success) {
        addToast(`Account ${s2SinglePhone} added to ${s2SingleTier} tier`, 'success');
        setS2SinglePhone('');
        setS2Single2fa('');
        loadServer2Stock();
      } else {
        addToast(res?.error || 'Failed to add account', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      addToast(msg, 'error');
    } finally {
      setS2IsSubmitting(false);
    }
  };

  const handleBulkUploadStock = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = s2BulkText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      addToast('Please enter at least one phone number / account item', 'error');
      return;
    }

    setS2IsSubmitting(true);
    try {
      const items = lines.map((line) => {
        const parts = line.split(':');
        const phone = parts[0]?.trim();
        const twofa = parts[1]?.trim() || undefined;
        return { phone, twofa };
      });

      const res = await adminApi.uploadServer2Stock({
        quality_tier: s2BulkTier,
        country: s2BulkCountry.trim(),
        year: parseInt(s2BulkYear) || 2023,
        price: parseFloat(s2BulkPrice) || 100,
        items,
      });

      if (res?.success) {
        addToast(`Successfully added ${res.added || items.length} accounts to ${s2BulkTier} tier`, 'success');
        setS2BulkText('');
        loadServer2Stock();
      } else {
        addToast(res?.error || 'Bulk upload failed', 'error');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Bulk upload failed';
      addToast(msg, 'error');
    } finally {
      setS2IsSubmitting(false);
    }
  };

  const handleDeleteStockItem = async (phone: string) => {
    const ok = await confirm({
      title: 'Delete Session Account',
      message: `Are you sure you want to delete session account ${phone}? This cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      const res = await adminApi.deleteServer2Stock(phone);
      if (res?.success) {
        setS2Stock((prev) => prev.filter((item) => item.phone !== phone));
        addToast(`Deleted session ${phone}`, 'success');
      } else {
        addToast(res?.error || 'Failed to delete account', 'error');
      }
    } catch {
      addToast('Failed to delete account', 'error');
    }
  };

  const handleUpdateStockPrice = async (item: { phone: string; price: number; country_name?: string; account_year?: number }) => {
    const newPriceStr = await promptDialog({
      title: 'Update Session Price',
      message: `Set new price for +${item.phone.replace(/^\+/, '')} (${item.country_name || 'Global'} ${item.account_year || ''}).`,
      confirmLabel: 'Save Price',
      variant: 'primary',
      promptConfig: {
        label: 'Price (INR)',
        defaultValue: item.price.toString(),
        type: 'number',
        min: '1',
        step: '1',
        inputMode: 'numeric',
        prefix: '₹',
        validate: (val) => {
          const n = parseInt(val, 10);
          return isNaN(n) || n <= 0 ? 'Enter a valid positive integer price.' : null;
        },
      },
    });
    if (!newPriceStr) return;
    const newPrice = parseInt(newPriceStr, 10);
    if (isNaN(newPrice) || newPrice <= 0) {
      addToast('Invalid price entered', 'error');
      return;
    }
    try {
      const res = await adminApi.updateStockPrice({ phone: item.phone, price: newPrice });
      if (res?.success) {
        setS2Stock((prev) => prev.map((s) => (s.phone === item.phone ? { ...s, price: newPrice } : s)));
        addToast(`Updated price for +${item.phone.replace(/^\+/, '')} to ₹${newPrice}`, 'success');
      } else {
        addToast(res?.error || 'Failed to update price', 'error');
      }
    } catch {
      addToast('Failed to update price', 'error');
    }
  };

  // ============================================================================
  // SERVERS 3 & 4 STATE (VIRTUAL OTP)
  // ============================================================================
  const [srvConfigs, setSrvConfigs] = useState<ManagedServerConfig[]>([]);
  const [syncingSrv, setSyncingSrv] = useState<number | null>(null);

  const loadServersConfig = useCallback(async () => {
    try {
      const res = await adminApi.getServersConfig();
      if (res?.success && res.servers) {
        setSrvConfigs(res.servers);
      }
    } catch {
      addToast('Failed to load Servers 3 & 4 configuration', 'error');
    }
  }, [addToast]);

  const handleToggleManagedServer = async (serverNo: number, currentEnabled: boolean) => {
    try {
      const res = await adminApi.toggleServer(serverNo, !currentEnabled);
      if (res?.success) {
        setSrvConfigs((prev) =>
          prev.map((c) => (c.server_no === serverNo ? { ...c, enabled: !currentEnabled } : c))
        );
        addToast(`Server ${serverNo} ${!currentEnabled ? 'Enabled' : 'Disabled'}`, 'success');
      }
    } catch {
      addToast(`Failed to toggle Server ${serverNo}`, 'error');
    }
  };

  const handleSyncServerCatalogue = async (serverNo: number) => {
    setSyncingSrv(serverNo);
    try {
      const res = await adminApi.syncServer(serverNo);
      if (res?.success) {
        addToast(`Server ${serverNo} catalogue synced: ${res.message || 'Complete'}`, 'success');
        if (serverNo === 3 || serverNo === 4 || serverNo === 6 || serverNo === 7) {
          void refreshVirtualServer(serverNo as 3 | 4 | 6 | 7);
        }
      }
    } catch {
      addToast(`Failed to sync Server ${serverNo} catalogue`, 'error');
    } finally {
      setSyncingSrv(null);
    }
  };

  const handleUpdateManagedServerConfig = async (
    serverNo: number,
    percentMarkup: number,
    fixedMarkup: number,
    minimumPrice: number,
    apiUrl?: string,
    apiKey?: string
  ) => {
    try {
      const res = await adminApi.updateServerConfig(serverNo, {
        percent_markup: percentMarkup,
        fixed_markup: fixedMarkup,
        minimum_price: minimumPrice,
        api_url: apiUrl,
        api_key: apiKey,
      });
      if (res?.success) {
        addToast(`Server ${serverNo} configuration saved`, 'success');
        loadServersConfig();
      }
    } catch {
      addToast(`Failed to update Server ${serverNo} config`, 'error');
    }
  };

  // ============================================================================
  // GLOBAL CURRENCY EXCHANGE RATES STATE
  // ============================================================================
  const [usdtRateInput, setUsdtRateInput] = useState('93.0');
  const [rubRateInput, setRubRateInput] = useState('1.05');
  const [savingRates, setSavingRates] = useState(false);

  const loadExchangeRates = useCallback(async () => {
    try {
      const res = await adminApi.getExchangeRates();
      if (res?.success && res.rates) {
        setUsdtRateInput(String(res.rates.usdt_rate || 93.0));
        setRubRateInput(String(res.rates.rub_inr_rate || 1.05));
      }
    } catch {
      addToast('Failed to load exchange rates — using cached defaults', 'error');
    }
  }, [addToast]);

  const handleSaveExchangeRates = async () => {
    const usdt = parseFloat(usdtRateInput);
    const rub = parseFloat(rubRateInput);
    if (isNaN(usdt) || usdt <= 0) {
      addToast('Please enter a valid USD rate (e.g. 93.0)', 'error');
      return;
    }
    setSavingRates(true);
    try {
      const res = await adminApi.updateExchangeRates({
        usdt_rate: usdt,
        rub_inr_rate: isNaN(rub) ? 1.05 : rub,
      });
      if (res?.success) {
        addToast(`Exchange rates updated! 1 USD = ₹${usdt}`, 'success');
        loadExchangeRates();
      } else {
        addToast('Failed to update exchange rates', 'error');
      }
    } catch {
      addToast('Failed to update exchange rates', 'error');
    } finally {
      setSavingRates(false);
    }
  };

  // ============================================================================
  // SERVER 5 STATE (SMM BOOST)
  // ============================================================================
  const [smmMasterEnabled, setSmmMasterEnabled] = useState(true);
  const [smmProviders, setSmmProviders] = useState<SmmProvider[]>([]);
  const [smmCategories, setSmmCategories] = useState<SmmCategory[]>([]);
  const [smmOrders, setSmmOrders] = useState<SmmOrder[]>([]);
  const [smmSubSection, setSmmSubSection] = useState<'providers' | 'categories' | 'orders'>('providers');

  // SMM Categories state
  const [smmCatSearch, setSmmCatSearch] = useState('');
  const [smmCatPlatformFilter, setSmmCatPlatformFilter] = useState('all');
  const [smmCatStatusFilter, setSmmCatStatusFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [smmCatPage, setSmmCatPage] = useState(1);
  const SMM_CATS_PER_PAGE = 48;

  const smmPlatformList = [
    'all',
    'Instagram',
    'Telegram',
    'TikTok',
    'YouTube',
    'Facebook',
    'Twitter / X',
    'WhatsApp',
    'Other',
  ];

  const smmVisibleCount = useMemo(
    () => smmCategories.filter((c) => Boolean(c.enabled)).length,
    [smmCategories]
  );
  const smmHiddenCount = smmCategories.length - smmVisibleCount;

  const filteredSmmCategories = useMemo(() => {
    return smmCategories.filter((c) => {
      const isVis = Boolean(c.enabled);
      if (smmCatStatusFilter === 'visible' && !isVis) return false;
      if (smmCatStatusFilter === 'hidden' && isVis) return false;

      const plat = c.platform || 'Other';
      if (smmCatPlatformFilter !== 'all' && plat.toLowerCase() !== smmCatPlatformFilter.toLowerCase()) {
        return false;
      }

      if (smmCatSearch.trim()) {
        const q = smmCatSearch.toLowerCase();
        const name = (c.name || c.display_name || '').toLowerCase();
        const pName = (c.platform || '').toLowerCase();
        const prov = (c.provider_name || '').toLowerCase();
        if (!name.includes(q) && !pName.includes(q) && !prov.includes(q)) return false;
      }

      return true;
    });
  }, [smmCategories, smmCatStatusFilter, smmCatPlatformFilter, smmCatSearch]);

  const smmTotalPages = Math.max(1, Math.ceil(filteredSmmCategories.length / SMM_CATS_PER_PAGE));
  const paginatedSmmCategories = useMemo(() => {
    const start = (smmCatPage - 1) * SMM_CATS_PER_PAGE;
    return filteredSmmCategories.slice(start, start + SMM_CATS_PER_PAGE);
  }, [filteredSmmCategories, smmCatPage]);

  // Add provider form
  const [newProvName, setNewProvName] = useState('');
  const [newProvUrl, setNewProvUrl] = useState('');
  const [newProvKey, setNewProvKey] = useState('');
  const [newProvMarkup, setNewProvMarkup] = useState('20');

  const loadServer5 = useCallback(async () => {
    try {
      const [provRes, catRes, ordersRes] = await Promise.allSettled([
        adminApi.getSmmProviders(),
        adminApi.getSmmCategories(),
        adminApi.getSmmOrders(25),
      ]);

      if (provRes.status === 'fulfilled' && provRes.value?.providers) {
        setSmmProviders(provRes.value.providers);
      }
      if (catRes.status === 'fulfilled' && catRes.value?.categories) {
        setSmmCategories(catRes.value.categories);
      }
      if (ordersRes.status === 'fulfilled' && ordersRes.value?.orders) {
        setSmmOrders(ordersRes.value.orders);
      }
    } catch {
      addToast('Failed to load SMM hub data', 'error');
    }
  }, [addToast]);

  const handleToggleSmmMaster = async () => {
    try {
      const res = await adminApi.toggleSmmMaster(!smmMasterEnabled);
      if (res?.success) {
        setSmmMasterEnabled(res.enabled);
        addToast(`SMM Master ${res.enabled ? 'Enabled' : 'Disabled'}`, 'success');
      }
    } catch {
      addToast('Failed to toggle SMM master switch', 'error');
    }
  };

  const handleToggleSmmProvider = async (id: number) => {
    try {
      const res = await adminApi.toggleSmmProvider(id);
      if (res?.success) {
        setSmmProviders((prev) =>
          prev.map((p) => (p.id === id ? { ...p, enabled: res.enabled ? 1 : 0 } : p))
        );
        addToast(`Provider ${res.enabled ? 'Enabled' : 'Disabled'}`, 'success');
      }
    } catch {
      addToast('Failed to toggle SMM provider', 'error');
    }
  };

  const handleToggleSmmCategory = async (id: number) => {
    try {
      const res = await adminApi.toggleSmmCategory(id);
      if (res?.success) {
        setSmmCategories((prev) =>
          prev.map((c) => {
            if (c.id === id) {
              const nextVal = res.enabled !== undefined ? (res.enabled ? 1 : 0) : (c.enabled ? 0 : 1);
              return { ...c, enabled: nextVal, visible: nextVal };
            }
            return c;
          })
        );
        addToast('Category visibility updated', 'success');
      }
    } catch {
      addToast('Failed to toggle category', 'error');
    }
  };

  const handleAddSmmProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProvName || !newProvUrl || !newProvKey) {
      addToast('All provider fields are required', 'error');
      return;
    }
    try {
      const res = await adminApi.addSmmProvider({
        name: newProvName.trim(),
        api_url: newProvUrl.trim(),
        api_key: newProvKey.trim(),
        percent_markup: parseFloat(newProvMarkup) || 20,
      });
      if (res?.success) {
        addToast(`SMM Provider "${newProvName}" added`, 'success');
        setNewProvName('');
        setNewProvUrl('');
        setNewProvKey('');
        loadServer5();
      }
    } catch {
      addToast('Failed to add SMM provider', 'error');
    }
  };

  const [editingProviderId, setEditingProviderId] = useState<number | null>(null);
  const [editProvMarkup, setEditProvMarkup] = useState('');
  const [editProvExchangeRate, setEditProvExchangeRate] = useState('');
  const [savingProvEdit, setSavingProvEdit] = useState(false);

  const handleStartEditProvider = (p: SmmProvider) => {
    setEditingProviderId(p.id);
    setEditProvMarkup(String(p.percent_markup ?? 20));
    setEditProvExchangeRate(String(p.exchange_rate ?? usdtRateInput ?? '93.0'));
  };

  const handleSaveEditProvider = async (providerId: number) => {
    const markup = parseFloat(editProvMarkup);
    const rate = parseFloat(editProvExchangeRate);
    if (isNaN(markup)) {
      addToast('Please enter a valid markup %', 'error');
      return;
    }
    setSavingProvEdit(true);
    try {
      const res = await adminApi.updateSmmProvider(providerId, {
        percent_markup: markup,
        exchange_rate: !isNaN(rate) && rate > 0 ? rate : undefined,
      });
      if (res?.success) {
        addToast('SMM Provider updated', 'success');
        setEditingProviderId(null);
        loadServer5();
      }
    } catch {
      addToast('Failed to update provider', 'error');
    } finally {
      setSavingProvEdit(false);
    }
  };

  const handleDeleteSmmProvider = async (providerId: number, name: string) => {
    const ok = await confirm({
      title: 'Delete SMM Provider',
      message: `Are you sure you want to delete SMM provider "${name}"?`,
      confirmLabel: 'Delete Provider',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      const res = await adminApi.deleteSmmProvider(providerId);
      if (res?.success) {
        addToast(`Provider "${name}" deleted`, 'success');
        loadServer5();
      }
    } catch {
      addToast('Failed to delete provider', 'error');
    }
  };

  // Initial load on subtab change
  useEffect(() => {
    if (subTab === 'server1') loadServer1();
    if (subTab === 'server2') loadServer2Stock();
    if (subTab === 'server3_4') {
      loadServersConfig();
      loadExchangeRates();
    }
    if (subTab === 'server5') {
      loadServer5();
      loadExchangeRates();
    }
  }, [subTab, loadServer1, loadServer2Stock, loadServersConfig, loadServer5, loadExchangeRates]);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Sub-navigation Pills for Servers 1-7 */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar p-1.5 bg-[#181820] border border-[#262630] rounded-2xl">
        <button
          onClick={() => setSubTab('server1')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            subTab === 'server1'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>Server 1 (LZT Market)</span>
        </button>

        <button
          onClick={() => setSubTab('server2')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            subTab === 'server2'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Server 2 (Sessions Stock)</span>
        </button>

        <button
          onClick={() => setSubTab('server3_4')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            subTab === 'server3_4'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Virtual OTP (S3, S4, S6, S7)</span>
        </button>

        <button
          onClick={() => setSubTab('server5')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            subTab === 'server5'
              ? 'bg-[#7c3aed] text-white shadow-md'
              : 'text-[#a1a1aa] hover:text-white hover:bg-[#20202a]'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Server 5 (SMM Boost)</span>
        </button>

        <button
          onClick={() => setSubTab('pinned')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            subTab === 'pinned'
              ? 'bg-amber-500 text-black shadow-md font-bold'
              : 'text-amber-400 hover:text-amber-300 hover:bg-[#20202a]'
          }`}
        >
          <Pin className="w-3.5 h-3.5" />
          <span>Pinned Services</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* SUBTAB 1: SERVER 1 (LZT MARKET 2FA ACCOUNTS) */}
      {/* ===================================================================== */}
      {subTab === 'server1' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Master Toggle & Token Status Card */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Server 1: LZT Market Master Control
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    s1Settings?.status === 'on'
                      ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                      : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                  }`}
                >
                  {s1Settings?.status === 'on' ? 'ONLINE (ACTIVE)' : 'OFFLINE (DISABLED)'}
                </span>
              </div>
              <p className="text-xs text-[#a1a1aa]">
                Enables global Telegram 2FA account sourcing directly from LZT Market API.
              </p>
            </div>

            <button
              onClick={handleToggleServer1}
              disabled={s1Loading}
              className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md cursor-pointer ${
                s1Settings?.status === 'on'
                  ? 'bg-[#ef4444]/20 hover:bg-[#ef4444]/30 text-[#ef4444] border border-[#ef4444]/40'
                  : 'bg-[#22c55e]/20 hover:bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/40'
              }`}
            >
              {s1Settings?.status === 'on' ? (
                <>
                  <XCircle className="w-4 h-4" /> <span>Disable Server 1</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> <span>Enable Server 1</span>
                </>
              )}
            </button>
          </div>

          {/* Token & Markup Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* LZT Token Configuration */}
            <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-[#8b5cf6]" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    LZT Market API Token
                  </h4>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                    s1Settings?.has_token
                      ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                      : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                  }`}
                >
                  {s1Settings?.has_token ? 'Configured & Encrypted' : 'Missing Token'}
                </span>
              </div>

              <div className="space-y-2">
                <input
                  type="password"
                  placeholder="Paste new LZT Bearer token..."
                  value={s1NewToken}
                  onChange={(e) => setS1NewToken(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] focus:border-[#7c3aed] rounded-xl px-3.5 py-2 text-base sm:text-xs text-white placeholder-[#71717a] outline-none"
                />
                <button
                  onClick={handleUpdateS1Token}
                  disabled={!s1NewToken.trim()}
                  className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-50 text-white font-semibold py-2 rounded-xl text-xs transition-all shadow-sm"
                >
                  Update API Token
                </button>
              </div>
            </div>

            {/* Global Pricing Markup */}
            <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Percent className="w-4 h-4 text-[#22c55e]" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Default Global Markup
                  </h4>
                </div>
                <span className="text-xs font-bold text-[#22c55e]">
                  {s1Settings?.global_markup ?? 20}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="20"
                  value={s1GlobalMarkupInput}
                  onChange={(e) => setS1GlobalMarkupInput(e.target.value)}
                  className="flex-1 bg-[#121217] border border-[#262630] focus:border-[#7c3aed] rounded-xl px-3.5 py-2 text-base sm:text-xs text-white outline-none"
                />
                <button
                  onClick={handleUpdateS1GlobalMarkup}
                  className="bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm"
                >
                  Save %
                </button>
              </div>
              <p className="text-[11px] text-[#71717a]">
                Applied automatically to any country without a custom rate.
              </p>
            </div>
          </div>

          {/* Quick Pin Popular Server 1 Countries */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pin className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Feature / Pin Server 1 Countries to Storefront
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setQuickPinModal({ isOpen: true, service: null })}
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors"
              >
                + Browse & Pin Any Country
              </button>
            </div>
            <p className="text-[11px] text-[#a1a1aa]">
              Pin accounts directly to the top of the Home Dashboard & Store tab for instant customer checkout.
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { code: 'US', name: 'USA', flag: '🇺🇸' },
                { code: 'RU', name: 'Russia', flag: '🇷🇺' },
                { code: 'DZ', name: 'Algeria', flag: '🇩🇿' },
                { code: 'IN', name: 'India', flag: '🇮🇳' },
                { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
                { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
                { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
              ].map((c) => {
                const pinned = isServicePinned(1, c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() =>
                      setQuickPinModal({
                        isOpen: true,
                        service: {
                          server_no: 1,
                          service_id: c.code,
                          service_name: `${c.name} 2FA Account`,
                          category_name: 'Telegram 2FA',
                          country_name: c.name,
                          country_code: c.code,
                          badge: 'Hot',
                        },
                      })
                    }
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      pinned
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 ring-1 ring-amber-400/50'
                        : 'bg-[#121217] text-[#a1a1aa] border-[#262630] hover:text-white hover:border-[#383848]'
                    }`}
                  >
                    <span>{c.flag}</span>
                    <span>{c.name}</span>
                    <Pin className={`w-3 h-3 ${pinned ? 'fill-amber-400 text-amber-400' : 'text-[#71717a]'}`} />
                    {pinned && <span className="text-[9px] bg-amber-400/30 px-1 py-0.2 rounded text-amber-200">Pinned</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Country-Specific Markups Table */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#8b5cf6]" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Country-Specific Markup Rules
                </h4>
              </div>
              <span className="text-[11px] text-[#71717a]">
                {Object.keys(s1Settings?.country_markups || {}).length} Custom Countries Configured
              </span>
            </div>

            {/* Add / Edit Country Markup */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap bg-[#121217] p-3 rounded-xl border border-[#262630]">
              <input
                type="text"
                placeholder="ISO (e.g. US, RU, IN)"
                value={s1CountryCode}
                onChange={(e) => setS1CountryCode(e.target.value.toUpperCase())}
                maxLength={4}
                className="w-24 bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white uppercase outline-none"
              />
              <input
                type="number"
                placeholder="Markup % (0 to delete)"
                value={s1CountryMarkup}
                onChange={(e) => setS1CountryMarkup(e.target.value)}
                className="w-40 bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white outline-none"
              />
              <button
                onClick={handleSetCountryMarkup}
                className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold px-4 py-1.5 rounded-lg text-xs transition-all ml-auto"
              >
                Set Rule
              </button>
            </div>

            {/* Rules List */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {Object.entries(s1Settings?.country_markups || {}).map(([country, markup]) => (
                <div
                  key={country}
                  className="flex items-center justify-between bg-[#121217] border border-[#262630] rounded-xl px-3 py-2"
                >
                  <span className="font-bold text-xs text-white">{country}</span>
                  <span className="text-xs text-[#22c55e] font-semibold">{markup}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBTAB 2: SERVER 2 (FRESH SESSIONS STOCK MANAGEMENT) */}
      {/* ===================================================================== */}
      {subTab === 'server2' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Top Switcher: Bot Upload vs Text Override */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#8b5cf6]" />
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Server 2 Session Stock Management & Live Upload
                  </h3>
                  <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                    Upload real authorized accounts with 100% verified Telegram OTP support.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-[#121217] p-1 rounded-xl border border-[#262630] self-start sm:self-auto">
                <button
                  onClick={() => setS2UploadMode('bot')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    s2UploadMode === 'bot'
                      ? 'bg-[#7c3aed] text-white shadow'
                      : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <span>⚡ Bot Upload (Recommended)</span>
                </button>
                <button
                  onClick={() => setS2UploadMode('single')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    s2UploadMode === 'single'
                      ? 'bg-[#272730] text-white shadow'
                      : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  Single Text
                </button>
                <button
                  onClick={() => setS2UploadMode('bulk')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    s2UploadMode === 'bulk'
                      ? 'bg-[#272730] text-white shadow'
                      : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  Bulk Text
                </button>
              </div>
            </div>

            {/* Mode 1: Bot Upload Portal (Recommended) */}
            {s2UploadMode === 'bot' && (
              <div className="space-y-4 pt-1 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenBotUpload('zip')}
                    className="group bg-[#121217] hover:bg-[#1a1a22] border border-[#262630] hover:border-[#7c3aed]/50 rounded-xl p-4 text-left transition-all flex items-center justify-between cursor-pointer active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/10 border border-[#7c3aed]/20 flex items-center justify-center text-[#a78bfa] group-hover:scale-110 transition-transform">
                        <Archive className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Upload Bulk Archive (.zip)</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#7c3aed]/20 text-[#a78bfa] font-mono">Multi</span>
                        </div>
                        <div className="text-[11px] text-[#a1a1aa] mt-0.5">
                          Upload multiple .session files packed in a ZIP.
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#71717a] group-hover:text-white transition-colors shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenBotUpload('single')}
                    className="group bg-[#121217] hover:bg-[#1a1a22] border border-[#262630] hover:border-[#22c55e]/50 rounded-xl p-4 text-left transition-all flex items-center justify-between cursor-pointer active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#22c55e]/10 border border-[#22c55e]/20 flex items-center justify-center text-[#4ade80] group-hover:scale-110 transition-transform">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Upload Single Account (.session)</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#22c55e]/20 text-[#4ade80] font-mono">Direct</span>
                        </div>
                        <div className="text-[11px] text-[#a1a1aa] mt-0.5">
                          Send or forward a single .session file directly to bot.
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#71717a] group-hover:text-white transition-colors shrink-0" />
                  </button>
                </div>

                <div className="bg-[#121217] border border-[#262630] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#a1a1aa]">
                  <CheckCircle2 className="w-4 h-4 text-[#22c55e] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white">100% Verified Telethon Authorization: </span>
                    <span>
                      The bot connects to Telegram and tests authorization live before saving. Dead, revoked, or password-locked accounts are filtered out automatically, preventing customer refund issues.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Form: Single Upload */}
            {s2UploadMode === 'single' && (
              <form onSubmit={handleAddSingleStock} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Quality Tier Segregation
                    </label>
                    <select
                      value={s2SingleTier}
                      onChange={(e) => setS2SingleTier(e.target.value as 'good' | 'cheap')}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    >
                      <option value="good">Good Quality Tier</option>
                      <option value="cheap">Cheap Quality Tier</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+919876543210"
                      value={s2SinglePhone}
                      onChange={(e) => setS2SinglePhone(e.target.value)}
                      required
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Country Name
                    </label>
                    <input
                      type="text"
                      placeholder="India / USA"
                      value={s2SingleCountry}
                      onChange={(e) => setS2SingleCountry(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Registration Year
                    </label>
                    <input
                      type="number"
                      placeholder="2023"
                      value={s2SingleYear}
                      onChange={(e) => setS2SingleYear(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Price (INR ₹)
                    </label>
                    <input
                      type="number"
                      placeholder="120"
                      value={s2SinglePrice}
                      onChange={(e) => setS2SinglePrice(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      2FA Password (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Secret2FA"
                      value={s2Single2fa}
                      onChange={(e) => setS2Single2fa(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={s2IsSubmitting}
                  className="bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold px-5 py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{s2IsSubmitting ? 'Uploading Account...' : 'Save Stock Account'}</span>
                </button>
              </form>
            )}

            {/* Form: Bulk Upload */}
            {s2UploadMode === 'bulk' && (
              <form onSubmit={handleBulkUploadStock} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Tier Assignment
                    </label>
                    <select
                      value={s2BulkTier}
                      onChange={(e) => setS2BulkTier(e.target.value as 'good' | 'cheap')}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    >
                      <option value="good">Good Quality Tier</option>
                      <option value="cheap">Cheap Quality Tier</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Batch Country
                    </label>
                    <input
                      type="text"
                      value={s2BulkCountry}
                      onChange={(e) => setS2BulkCountry(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Batch Year
                    </label>
                    <input
                      type="number"
                      value={s2BulkYear}
                      onChange={(e) => setS2BulkYear(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                      Batch Price (₹)
                    </label>
                    <input
                      type="number"
                      value={s2BulkPrice}
                      onChange={(e) => setS2BulkPrice(e.target.value)}
                      className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#a1a1aa] block mb-1">
                    Phone Numbers (One per line or format <code className="text-[#8b5cf6]">phone:2fa</code>)
                  </label>
                  <textarea
                    rows={4}
                    placeholder={`+919876543210:Password123\n+919876543211\n+919876543212:Pass456`}
                    value={s2BulkText}
                    onChange={(e) => setS2BulkText(e.target.value)}
                    className="w-full bg-[#121217] border border-[#262630] rounded-xl p-3 text-base sm:text-xs font-mono text-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={s2IsSubmitting}
                  className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  <span>{s2IsSubmitting ? 'Uploading Batch...' : 'Submit Bulk Accounts'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Active Stock Inventory Table */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#22c55e]" />
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Active Stock Inventory Table
                </h3>
                <span className="text-xs text-[#71717a]">({s2Stock.length} items)</span>
              </div>

              {/* Tier Filters & Search */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1 bg-[#121217] p-1 rounded-xl border border-[#262630]">
                  <button
                    onClick={() => setS2TierFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      s2TierFilter === 'all' ? 'bg-[#7c3aed] text-white' : 'text-[#a1a1aa]'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setS2TierFilter('good')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      s2TierFilter === 'good' ? 'bg-[#22c55e] text-black font-bold' : 'text-[#22c55e]'
                    }`}
                  >
                    Good
                  </button>
                  <button
                    onClick={() => setS2TierFilter('cheap')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      s2TierFilter === 'cheap' ? 'bg-[#eab308] text-black font-bold' : 'text-[#eab308]'
                    }`}
                  >
                    Cheap
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#71717a]" />
                  <input
                    type="text"
                    placeholder="Search phone..."
                    value={s2Search}
                    onChange={(e) => setS2Search(e.target.value)}
                    className="bg-[#121217] border border-[#262630] rounded-xl pl-8 pr-3 py-1.5 text-base sm:text-xs text-white outline-none w-36 sm:w-48"
                  />
                </div>

                <button
                  onClick={loadServer2Stock}
                  className="p-1.5 rounded-xl bg-[#121217] border border-[#262630] text-[#a1a1aa] hover:text-white min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                >
                  <RefreshCw className={`w-4 h-4 ${s2Loading ? 'animate-spin' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => setS2MoveConfirmOpen((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#eab308]/15 hover:bg-[#eab308]/25 border border-[#eab308]/35 text-[#eab308] text-xs font-bold transition-all"
                  title="Move all available Cheap Tier accounts to Good Quality"
                >
                  <span>Move Cheap → Good</span>
                </button>

                <button
                  type="button"
                  onClick={() => setQuickPinModal({ isOpen: true, service: null, defaultServer: 2 })}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition-all shadow-sm"
                  title="Feature Server 2 Stock on Storefront"
                >
                  <Pin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pin Stock</span>
                </button>
              </div>
            </div>

            {s2MoveConfirmOpen && (
              <div className="p-3.5 rounded-xl bg-[#121217] border border-[#eab308]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#eab308]">
                    Move all available Cheap accounts to Good Quality?
                  </div>
                  <p className="text-[11px] text-[#a1a1aa]">
                    All available <code className="text-white">cheap</code> stock will become <code className="text-[#22c55e]">good</code> quality. Sold accounts stay unchanged.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="New price ₹ (optional)"
                    value={s2MovePrice}
                    onChange={(e) => setS2MovePrice(e.target.value)}
                    disabled={s2MovingTier}
                    className="w-40 bg-[#181820] border border-[#262630] rounded-xl px-3 py-1.5 text-base sm:text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    disabled={s2MovingTier}
                    onClick={async () => {
                      const trimmed = s2MovePrice.trim();
                      let parsedPrice: number | null = null;
                      if (trimmed) {
                        const n = Number(trimmed);
                        if (!Number.isInteger(n) || n <= 0) {
                          addToast('New price must be a positive whole number', 'error');
                          return;
                        }
                        parsedPrice = n;
                      }
                      setS2MovingTier(true);
                      try {
                        const res = await adminApi.moveServer2StockTier({
                          from_tier: 'cheap',
                          to_tier: 'good',
                          new_price: parsedPrice,
                        });
                        if (res.success) {
                          addToast(
                            `Moved ${res.moved_count ?? 0} account(s) from Cheap to Good Quality`,
                            'success'
                          );
                          setS2MoveConfirmOpen(false);
                          setS2MovePrice('');
                          await loadServer2Stock();
                        } else {
                          addToast(res.error || 'Failed to move accounts', 'error');
                        }
                      } catch (err) {
                        addToast(
                          err instanceof Error ? err.message : 'Failed to move accounts',
                          'error'
                        );
                      } finally {
                        setS2MovingTier(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-black text-xs font-bold disabled:opacity-50"
                  >
                    {s2MovingTier ? 'Moving...' : 'Confirm Move'}
                  </button>
                  <button
                    type="button"
                    disabled={s2MovingTier}
                    onClick={() => {
                      setS2MoveConfirmOpen(false);
                      setS2MovePrice('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#181820] border border-[#262630] text-[#a1a1aa] hover:text-white text-xs font-semibold disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Server 2 Stock: Mobile Card List */}
            <div className="md:hidden space-y-2.5">
              {s2Stock
                .filter((item) =>
                  s2Search ? item.phone.toLowerCase().includes(s2Search.toLowerCase()) : true
                )
                .map((item) => {
                  const country = item.country_name || 'Global';
                  const serviceId = `${country}_${item.quality_tier}_${item.account_year || 2023}`;
                  const pinned = isServicePinned(2, serviceId);
                  return (
                    <div
                      key={item.phone}
                      className="bg-[#121217] border border-[#262630] rounded-xl p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-white truncate">
                          {item.phone}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                            item.quality_tier === 'good'
                              ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                              : 'bg-[#eab308]/15 text-[#eab308] border-[#eab308]/30'
                          }`}
                        >
                          {item.quality_tier === 'good' ? 'Good' : 'Cheap'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-[#71717a] block">Country / Year</span>
                          <span className="text-[#a1a1aa]">
                            {country} • {item.account_year || '2023'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#71717a] block">Price / 2FA</span>
                          <span className="font-bold text-[#22c55e]">₹{item.price}</span>
                          <span className="text-[#71717a] ml-1.5">
                            {item.twofa ? '• 2FA' : '• No 2FA'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1 border-t border-[#262630]">
                        <button
                          type="button"
                          onClick={() =>
                            setQuickPinModal({
                              isOpen: true,
                              service: {
                                server_no: 2,
                                service_id: serviceId,
                                service_name: `${country} ${item.account_year || 2023} (${item.quality_tier === 'good' ? 'Good' : 'Cheap'})`,
                                category_name: `Telegram ${item.quality_tier.toUpperCase()} Session`,
                                country_name: country,
                                price: item.price,
                                badge: 'Hot',
                              },
                            })
                          }
                          className={`flex-1 min-h-[38px] rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                            pinned
                              ? 'text-amber-400 bg-amber-500/15 border-amber-500/30'
                              : 'text-[#a1a1aa] bg-[#181820] border-[#262630] hover:text-amber-400'
                          }`}
                        >
                          <Pin className={`w-3.5 h-3.5 ${pinned ? 'fill-amber-400 text-amber-400' : ''}`} />
                          <span>{pinned ? 'Pinned' : 'Pin'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateStockPrice(item)}
                          className="flex-1 min-h-[38px] rounded-lg bg-[#7c3aed]/15 border border-[#7c3aed]/30 text-[#a78bfa] text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Price</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStockItem(item.phone)}
                          aria-label={`Delete ${item.phone}`}
                          className="min-h-[38px] min-w-[40px] rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/30 text-[#ef4444] flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              {s2Stock.length === 0 && (
                <div className="text-center py-8 text-xs text-[#71717a] border border-[#262630] rounded-xl bg-[#121217]">
                  No active session accounts found in stock.
                </div>
              )}
            </div>

            {/* Table (Desktop) */}
            <div className="hidden md:block overflow-x-auto no-scrollbar border border-[#262630] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#121217] text-[#a1a1aa] border-b border-[#262630]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Phone Number</th>
                    <th className="py-2.5 px-3 font-semibold">Tier</th>
                    <th className="py-2.5 px-3 font-semibold">Country</th>
                    <th className="py-2.5 px-3 font-semibold">Year</th>
                    <th className="py-2.5 px-3 font-semibold">Price</th>
                    <th className="py-2.5 px-3 font-semibold">2FA</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262630]">
                  {s2Stock
                    .filter((item) =>
                      s2Search ? item.phone.toLowerCase().includes(s2Search.toLowerCase()) : true
                    )
                    .map((item) => (
                      <tr key={item.phone} className="hover:bg-[#121217]/50 transition-colors">
                        <td className="py-2 px-3 font-mono text-white font-medium">{item.phone}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              item.quality_tier === 'good'
                                ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                                : 'bg-[#eab308]/15 text-[#eab308] border-[#eab308]/30'
                            }`}
                          >
                            {item.quality_tier === 'good' ? 'Good' : 'Cheap'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[#a1a1aa]">{item.country_name || 'Global'}</td>
                        <td className="py-2 px-3 text-[#a1a1aa]">{item.account_year || '2023'}</td>
                        <td className="py-2 px-3 font-bold text-[#22c55e]">₹{item.price}</td>
                        <td className="py-2 px-3 text-[#71717a]">
                          {item.twofa ? <span className="text-[#a78bfa]">Yes</span> : 'None'}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {(() => {
                              const country = item.country_name || 'Global';
                              const serviceId = `${country}_${item.quality_tier}_${item.account_year || 2023}`;
                              const pinned = isServicePinned(2, serviceId);
                              return (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuickPinModal({
                                      isOpen: true,
                                      service: {
                                        server_no: 2,
                                        service_id: serviceId,
                                        service_name: `${country} ${item.account_year || 2023} (${item.quality_tier === 'good' ? 'Good' : 'Cheap'})`,
                                        category_name: `Telegram ${item.quality_tier.toUpperCase()} Session`,
                                        country_name: country,
                                        price: item.price,
                                        badge: 'Hot',
                                      },
                                    })
                                  }
                                  className={`p-1 rounded-lg transition-colors ${
                                    pinned
                                      ? 'text-amber-400 bg-amber-500/20 hover:bg-amber-500/30'
                                      : 'text-[#a1a1aa] hover:text-amber-400 hover:bg-amber-500/10'
                                  }`}
                                  title={pinned ? 'Pinned on Storefront (Click to manage)' : 'Pin this Country Stock to Storefront'}
                                >
                                  <Pin className={`w-3.5 h-3.5 ${pinned ? 'fill-amber-400 text-amber-400' : ''}`} />
                                </button>
                              );
                            })()}
                            <button
                              onClick={() => handleUpdateStockPrice(item)}
                              className="text-[#a78bfa] hover:text-[#c4b5fd] p-1 rounded-lg hover:bg-[#a78bfa]/10 transition-colors min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                              title="Edit Price"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteStockItem(item.phone)}
                              className="text-[#ef4444] hover:text-[#dc2626] p-1 rounded-lg hover:bg-[#ef4444]/10 transition-colors min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
                              title="Delete Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {s2Stock.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-[#71717a]">
                        No active session accounts found in stock.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBTAB 3: SERVERS 3 & 4 (DGOTP & TEMPORASMS) */}
      {/* ===================================================================== */}
      {subTab === 'server3_4' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Global Currency Exchange Rates Card */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#22c55e]/10 border border-[#22c55e]/20 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-[#22c55e]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Global Currency Exchange Rates</h3>
                  <p className="text-[11px] text-[#a1a1aa]">
                    Used automatically for Server 4 (TemporaSMS USD), SMM USD providers, and Server 1 (LZT RUB)
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#121217] p-4 rounded-xl border border-[#262630]">
              <div>
                <label className="text-[11px] text-[#a1a1aa] block mb-1 font-semibold">
                  USD to INR Rate (₹ / USD)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={usdtRateInput}
                    onChange={(e) => setUsdtRateInput(e.target.value)}
                    className="w-full bg-[#181820] border border-[#262630] rounded-lg px-3 py-2 text-base sm:text-xs text-white outline-none focus:border-[#7c3aed]"
                    placeholder="93.0"
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-[#71717a] font-mono">INR per USD</span>
                </div>
                <p className="text-[10px] text-[#71717a] mt-1">Converts USD wholesale prices to INR before profit markup.</p>
              </div>

              <div>
                <label className="text-[11px] text-[#a1a1aa] block mb-1 font-semibold">
                  RUB to INR Rate (₹ / RUB)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    value={rubRateInput}
                    onChange={(e) => setRubRateInput(e.target.value)}
                    className="w-full bg-[#181820] border border-[#262630] rounded-lg px-3 py-2 text-base sm:text-xs text-white outline-none focus:border-[#7c3aed]"
                    placeholder="1.05"
                  />
                  <span className="absolute right-3 top-2 text-[10px] text-[#71717a] font-mono">INR per RUB</span>
                </div>
                <p className="text-[10px] text-[#71717a] mt-1">Used for Server 1 Lolzteam account conversion.</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSaveExchangeRates}
                disabled={savingRates}
                className="bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold px-5 py-2 rounded-xl text-xs transition-all shadow-sm disabled:opacity-50"
              >
                {savingRates ? 'Saving Rates...' : 'Save Exchange Rates'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[3, 4, 6, 7].map((serverNo) => {
              const defaultMeta: Record<number, { name: string; url: string }> = {
                3: { name: 'Server 3: Instant Virtual OTP', url: 'https://dgotp.in/stubs/handler_api.php' },
                4: { name: 'Server 4: Fresh Carrier Numbers', url: 'https://api.temporasms.com/stubs/handler_api.php' },
                6: { name: 'Server 6: Global Multi-Server OTP', url: 'https://premiumotp.pro/api/v1/stark' },
                7: { name: 'Server 7: India Direct OTP', url: 'https://bilaisms.shop/stubs/handler_api.php' },
              };
              const config = srvConfigs.find((c) => c.server_no === serverNo) || {
                server_no: serverNo,
                name: defaultMeta[serverNo]?.name || `Server ${serverNo}`,
                enabled: true,
                percent_markup: 20,
                fixed_markup: 5,
              };

              return (
                <div
                  key={serverNo}
                  className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-4"
                >
                  {/* Server Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {defaultMeta[serverNo]?.name || `Server ${serverNo}`}
                      </h3>
                      <p className="text-[11px] text-[#a1a1aa]">Virtual OTP activation gateway</p>
                    </div>

                    <button
                      onClick={() => handleToggleManagedServer(serverNo, !!config.enabled)}
                      className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-all ${
                        config.enabled
                          ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                          : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
                      }`}
                    >
                      {config.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>

                  {/* API Credentials */}
                  <div className="space-y-2 bg-[#121217] p-3 rounded-xl border border-[#262630]">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] text-[#a1a1aa] font-semibold flex items-center gap-1">
                          <Key className="w-3 h-3 text-[#a78bfa]" />
                          <span>Provider API Key</span>
                        </label>
                        {config.has_api_key ? (
                          <span className="text-[9px] text-[#22c55e] font-medium bg-[#22c55e]/10 px-1.5 py-0.5 rounded">
                            ● Configured (Encrypted)
                          </span>
                        ) : (
                          <span className="text-[9px] text-[#ef4444] font-medium bg-[#ef4444]/10 px-1.5 py-0.5 rounded">
                            ● Key Missing
                          </span>
                        )}
                      </div>
                      <input
                        type="password"
                        placeholder={config.has_api_key ? "•••••••••••• (Enter new key to update)" : "Enter Provider API Key"}
                        id={`s${serverNo}_api_key`}
                        className="w-full bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-[#a1a1aa] block mb-1 font-semibold">
                        API Endpoint URL
                      </label>
                      <input
                        type="text"
                        defaultValue={config.api_url || defaultMeta[serverNo]?.url || ''}
                        id={`s${serverNo}_api_url`}
                        className="w-full bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white outline-none font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {serverNo === 4 && (
                    <div className="text-[11px] text-[#38bdf8] bg-[#38bdf8]/10 border border-[#38bdf8]/20 px-3 py-2 rounded-xl">
                      ℹ️ <strong>Provider currency is USD ($)</strong>. Wholesale prices are converted to INR using the USD rate (₹{usdtRateInput}) before applying your profit markup below.
                    </div>
                  )}
                  {(serverNo === 3 || serverNo === 6 || serverNo === 7) && (
                    <div className="text-[11px] text-[#22c55e] bg-[#22c55e]/10 border border-[#22c55e]/20 px-3 py-2 rounded-xl">
                      ℹ️ <strong>Provider currency is INR (₹)</strong>. The profit markup below applies synchronously across both the Telegram Bot and the Mini App / Website.
                    </div>
                  )}

                  {/* Pricing Markups */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#121217] p-3 rounded-xl border border-[#262630]">
                    <div>
                      <label className="text-[10px] text-[#a1a1aa] block mb-1 font-semibold">
                        Percent Markup (%)
                      </label>
                      <input
                        type="number"
                        defaultValue={config.percent_markup ?? (serverNo === 3 ? 0 : 15)}
                        id={`s${serverNo}_percent`}
                        className="w-full bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#a1a1aa] block mb-1 font-semibold">
                        Fixed Markup (₹)
                      </label>
                      <input
                        type="number"
                        defaultValue={config.fixed_markup ?? 0}
                        id={`s${serverNo}_fixed`}
                        className="w-full bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#a1a1aa] block mb-1 font-semibold">
                        Min Price Floor (₹)
                      </label>
                      <input
                        type="number"
                        defaultValue={config.minimum_price !== undefined ? config.minimum_price : (serverNo === 3 ? 10 : 15)}
                        id={`s${serverNo}_min`}
                        className="w-full bg-[#181820] border border-[#262630] rounded-lg px-2.5 py-1.5 text-base sm:text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  {/* Actions: Save Config & Sync Catalogue */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const pEl = document.getElementById(`s${serverNo}_percent`) as HTMLInputElement;
                        const fEl = document.getElementById(`s${serverNo}_fixed`) as HTMLInputElement;
                        const mEl = document.getElementById(`s${serverNo}_min`) as HTMLInputElement;
                        const uEl = document.getElementById(`s${serverNo}_api_url`) as HTMLInputElement;
                        const kEl = document.getElementById(`s${serverNo}_api_key`) as HTMLInputElement;
                        handleUpdateManagedServerConfig(
                          serverNo,
                          parseFloat(pEl?.value || '0'),
                          parseFloat(fEl?.value || '0'),
                          parseFloat(mEl?.value || (serverNo === 3 ? '10' : '15')),
                          uEl?.value?.trim() || undefined,
                          kEl?.value?.trim() || undefined
                        );
                        if (kEl) kEl.value = '';
                      }}
                      className="flex-1 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-semibold py-2 rounded-xl text-xs transition-all shadow-sm"
                    >
                      Save API & Markups
                    </button>

                    <button
                      onClick={() => handleSyncServerCatalogue(serverNo)}
                      disabled={syncingSrv === serverNo}
                      className="flex items-center justify-center gap-1.5 bg-[#121217] hover:bg-[#1f1f28] border border-[#262630] text-white font-semibold px-4 py-2 rounded-xl text-xs transition-all shadow-sm disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${syncingSrv === serverNo ? 'animate-spin' : ''}`}
                      />
                      <span>Sync Catalogue</span>
                    </button>
                  </div>

                  {/* Feature / Pin Popular Services */}
                  <div className="pt-3 border-t border-[#262630] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#a1a1aa] font-semibold flex items-center gap-1">
                        <Pin className="w-3 h-3 text-amber-400" />
                        <span>Feature Popular {serverNo === 3 ? 'Virtual' : serverNo === 4 ? 'Carrier' : serverNo === 6 ? 'Multi-Route' : 'India Direct'} OTP Apps:</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickPinModal({ isOpen: true, service: null, defaultServer: serverNo })}
                        className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold transition-colors"
                      >
                        + Browse & Pin
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {[
                        { code: 'tg', name: 'Telegram' },
                        { code: 'wa', name: 'WhatsApp' },
                        { code: 'ig', name: 'Instagram' },
                        { code: 'go', name: 'Google' },
                        { code: 'openai', name: 'OpenAI' },
                      ].map((app) => {
                        const isPinned = isServicePinned(serverNo, app.code);
                        return (
                          <button
                            key={app.code}
                            type="button"
                            onClick={() =>
                              setQuickPinModal({
                                isOpen: true,
                                service: {
                                  server_no: serverNo,
                                  service_id: app.code,
                                  service_name: `${app.name} Instant OTP (${serverNo === 3 ? 'Fast' : serverNo === 4 ? 'Carrier' : serverNo === 6 ? 'Multi-Route' : 'India Direct'})`,
                                  category_name: app.name,
                                  badge: 'Instant',
                                },
                              })
                            }
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                              isPinned
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-[#121217] text-[#a1a1aa] border-[#262630] hover:text-white'
                            }`}
                          >
                            <Pin className={`w-2.5 h-2.5 ${isPinned ? 'fill-amber-400 text-amber-400' : ''}`} />
                            <span>{app.name}</span>
                            {isPinned && <span className="text-[8px] bg-amber-400/30 px-1 rounded text-amber-200">Pinned</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBTAB 4: SERVER 5 (SMM BOOST PANELS & ORDERS) */}
      {/* ===================================================================== */}
      {subTab === 'server5' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* SMM Master Switch */}
          <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Server 5: Social Media Marketing (SMM) Hub
              </h3>
              <p className="text-xs text-[#a1a1aa]">
                Automated order dispatch to multi-provider external SMM panels.
              </p>
            </div>

            <button
              onClick={handleToggleSmmMaster}
              className={`text-xs font-bold px-4 py-2 rounded-xl border transition-all ${
                smmMasterEnabled
                  ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
                  : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30'
              }`}
            >
              {smmMasterEnabled ? 'SMM Online' : 'SMM Disabled'}
            </button>
          </div>

          {/* SMM Sub-sections (Providers / Categories / Orders) + Quick Pin Action */}
          <div className="flex items-center justify-between gap-2 border-b border-[#262630] pb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSmmSubSection('providers')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  smmSubSection === 'providers' ? 'bg-[#7c3aed] text-white' : 'text-[#a1a1aa]'
                }`}
              >
                Providers ({smmProviders.length})
              </button>
              <button
                onClick={() => setSmmSubSection('categories')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  smmSubSection === 'categories' ? 'bg-[#7c3aed] text-white' : 'text-[#a1a1aa]'
                }`}
              >
                Categories ({smmCategories.length})
              </button>
              <button
                onClick={() => setSmmSubSection('orders')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  smmSubSection === 'orders' ? 'bg-[#7c3aed] text-white' : 'text-[#a1a1aa]'
                }`}
              >
                Live Orders Log ({smmOrders.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setQuickPinModal({ isOpen: true, service: null })}
              className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm"
              title="Search across all 9,000+ SMM services and pin directly"
            >
              <Pin className="w-3.5 h-3.5" />
              <span>Search & Pin Any SMM Service</span>
            </button>
          </div>

          {/* SMM Providers Section */}
          {smmSubSection === 'providers' && (
            <div className="space-y-4">
              {/* Add SMM Provider */}
              <form
                onSubmit={handleAddSmmProvider}
                className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm space-y-3"
              >
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Connect New SMM Provider API
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Provider Name (e.g. SMM Raja)"
                    value={newProvName}
                    onChange={(e) => setNewProvName(e.target.value)}
                    required
                    className="bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                  />
                  <input
                    type="url"
                    placeholder="API URL (https://.../api/v2)"
                    value={newProvUrl}
                    onChange={(e) => setNewProvUrl(e.target.value)}
                    required
                    className="bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                  />
                  <input
                    type="password"
                    placeholder="API Key"
                    value={newProvKey}
                    onChange={(e) => setNewProvKey(e.target.value)}
                    required
                    className="bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Markup % (default 20)"
                    value={newProvMarkup}
                    onChange={(e) => setNewProvMarkup(e.target.value)}
                    className="bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#22c55e] hover:bg-[#16a34a] text-black font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm"
                >
                  Add Provider
                </button>
              </form>

              {/* Providers List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {smmProviders.map((p) => {
                  const isEditing = editingProviderId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="bg-[#181820] border border-[#262630] rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-white">{p.name}</span>
                            <span className="text-[10px] text-[#22c55e] font-semibold">
                              +{p.percent_markup}%
                            </span>
                            <span className="text-[10px] text-[#a78bfa] bg-[#a78bfa]/10 px-1.5 py-0.5 rounded font-mono">
                              {p.currency}
                            </span>
                            {p.currency === 'USD' && (
                              <span className="text-[10px] text-[#38bdf8] font-mono">
                                (₹{p.exchange_rate || usdtRateInput}/USD)
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#71717a] font-mono truncate max-w-[200px] block mt-0.5">
                            {p.api_url}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleToggleSmmProvider(p.id)}
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                              p.enabled
                                ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30 hover:bg-[#22c55e]/25'
                                : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30 hover:bg-[#ef4444]/25'
                            }`}
                          >
                            {p.enabled ? 'Active' : 'Disabled'}
                          </button>
                          <button
                            onClick={() => (isEditing ? setEditingProviderId(null) : handleStartEditProvider(p))}
                            className="p-1 rounded-lg text-[#a1a1aa] hover:text-white bg-[#121217] border border-[#262630] transition-colors min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                            title="Edit provider markup & rate"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSmmProvider(p.id, p.name)}
                            className="p-1 rounded-lg text-[#ef4444] hover:text-red-400 bg-[#121217] border border-[#262630] transition-colors min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
                            title="Delete provider"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Inline Edit Form */}
                      {isEditing && (
                        <div className="pt-2 border-t border-[#262630] grid grid-cols-2 gap-2 bg-[#121217] p-2.5 rounded-lg">
                          <div>
                            <label className="text-[10px] text-[#a1a1aa] block mb-1 font-semibold">Markup %</label>
                            <input
                              type="number"
                              value={editProvMarkup}
                              onChange={(e) => setEditProvMarkup(e.target.value)}
                              className="w-full bg-[#181820] border border-[#262630] rounded-md px-2 py-1 text-base sm:text-xs text-white outline-none"
                            />
                          </div>
                          {p.currency === 'USD' ? (
                            <div>
                              <label className="text-[10px] text-[#a1a1aa] block mb-1 font-semibold">₹/USD Rate</label>
                              <input
                                type="number"
                                step="0.1"
                                value={editProvExchangeRate}
                                onChange={(e) => setEditProvExchangeRate(e.target.value)}
                                className="w-full bg-[#181820] border border-[#262630] rounded-md px-2 py-1 text-base sm:text-xs text-white outline-none"
                              />
                            </div>
                          ) : (
                            <div className="flex items-end text-[11px] text-[#a1a1aa] pb-1">Direct INR provider</div>
                          )}
                          <div className="col-span-2 flex justify-end gap-2 mt-1">
                            <button
                              onClick={() => setEditingProviderId(null)}
                              className="px-2.5 py-1 text-xs text-[#a1a1aa] hover:text-white"
                            >
                              Cancel
                            </button>
                            <button
                              disabled={savingProvEdit}
                              onClick={() => handleSaveEditProvider(p.id)}
                              className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold px-3 py-1 rounded-md transition-all disabled:opacity-50"
                            >
                              {savingProvEdit ? 'Saving...' : 'Save Changes'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SMM Categories Section */}
          {smmSubSection === 'categories' && (
            <div className="space-y-4">
              {/* Controls bar: Search + Status filter */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#181820] border border-[#262630] rounded-2xl p-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1 bg-[#121217] p-1 rounded-xl border border-[#262630]">
                    <button
                      onClick={() => { setSmmCatStatusFilter('all'); setSmmCatPage(1); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        smmCatStatusFilter === 'all'
                          ? 'bg-[#7c3aed] text-white'
                          : 'text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      All ({smmCategories.length})
                    </button>
                    <button
                      onClick={() => { setSmmCatStatusFilter('visible'); setSmmCatPage(1); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        smmCatStatusFilter === 'visible'
                          ? 'bg-[#22c55e] text-black font-bold'
                          : 'text-[#22c55e] hover:bg-[#22c55e]/10'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>Visible ({smmVisibleCount})</span>
                      </span>
                    </button>
                    <button
                      onClick={() => { setSmmCatStatusFilter('hidden'); setSmmCatPage(1); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        smmCatStatusFilter === 'hidden'
                          ? 'bg-[#ef4444] text-white font-bold'
                          : 'text-[#ef4444] hover:bg-[#ef4444]/10'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-400" />
                        <span>Hidden ({smmHiddenCount})</span>
                      </span>
                    </button>
                  </div>
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <input
                    type="text"
                    placeholder="Search categories..."
                    value={smmCatSearch}
                    onChange={(e) => {
                      setSmmCatSearch(e.target.value);
                      setSmmCatPage(1);
                    }}
                    className="w-full bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-base sm:text-xs text-white placeholder-[#71717a] outline-none focus:border-[#7c3aed]"
                  />
                  {smmCatSearch && (
                    <button
                      onClick={() => { setSmmCatSearch(''); setSmmCatPage(1); }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#71717a] hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Platform Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {smmPlatformList.map((plat) => (
                  <button
                    key={plat}
                    onClick={() => { setSmmCatPlatformFilter(plat); setSmmCatPage(1); }}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                      smmCatPlatformFilter.toLowerCase() === plat.toLowerCase()
                        ? 'bg-[#7c3aed]/20 border-[#7c3aed] text-[#a78bfa] font-bold'
                        : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    {plat === 'all' ? 'All Platforms' : plat}
                  </button>
                ))}
              </div>

              {/* Category Cards Grid */}
              {paginatedSmmCategories.length === 0 ? (
                <div className="bg-[#181820] border border-[#262630] rounded-2xl p-8 text-center text-xs text-[#a1a1aa]">
                  No SMM categories found matching your filter or search query.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {paginatedSmmCategories.map((c) => {
                    const isVisible = Boolean(c.enabled);
                    const plat = c.platform || 'Other';
                    return (
                      <div
                        key={c.id}
                        className="bg-[#181820] border border-[#262630] hover:border-[#383848] rounded-xl p-3 flex items-center justify-between gap-2 transition-all shadow-sm"
                      >
                        <div className="min-w-0 pr-2 space-y-1">
                          <span
                            className="font-bold text-xs text-white block truncate"
                            title={c.name || c.display_name || ''}
                          >
                            {c.name || c.display_name || 'Category'}
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#262635] text-[#a78bfa] font-medium border border-[#383848]">
                              {plat}
                            </span>
                            {c.provider_name && (
                              <span className="text-[10px] text-[#71717a] font-medium truncate max-w-[100px]">
                                {c.provider_name}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {(() => {
                            const catName = c.name || c.display_name || 'SMM Service';
                            const pinned = isServicePinned(5, String(c.id));
                            return (
                              <button
                                type="button"
                                onClick={() =>
                                  setQuickPinModal({
                                    isOpen: true,
                                    service: {
                                      server_no: 5,
                                      service_id: String(c.id),
                                      service_name: catName,
                                      category_name: c.platform || 'Social Media',
                                      badge: 'Hot',
                                    },
                                  })
                                }
                                className={`p-1.5 rounded-lg border text-xs transition-all ${
                                  pinned
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                    : 'bg-[#121217] text-[#a1a1aa] border-[#262630] hover:text-amber-400 hover:border-amber-500/30'
                                }`}
                                title={pinned ? 'Category Pinned (Click to manage)' : 'Pin this Category to Storefront'}
                              >
                                <Pin className={`w-3.5 h-3.5 ${pinned ? 'fill-amber-400 text-amber-400' : ''}`} />
                              </button>
                            );
                          })()}
                          <button
                            onClick={() => handleToggleSmmCategory(c.id)}
                            className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-all shrink-0 cursor-pointer ${
                              isVisible
                                ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30 hover:bg-[#22c55e]/25'
                                : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30 hover:bg-[#ef4444]/25'
                            }`}
                          >
                            {isVisible ? 'Visible' : 'Hidden'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination controls */}
              {smmTotalPages > 1 && (
                <div className="flex items-center justify-between gap-2 pt-2 px-1">
                  <span className="text-xs text-[#a1a1aa]">
                    Showing {(smmCatPage - 1) * SMM_CATS_PER_PAGE + 1} -{' '}
                    {Math.min(smmCatPage * SMM_CATS_PER_PAGE, filteredSmmCategories.length)} of{' '}
                    {filteredSmmCategories.length} categories
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSmmCatPage((p) => Math.max(1, p - 1))}
                      disabled={smmCatPage <= 1}
                      className="px-3 py-1 rounded-lg text-xs bg-[#181820] border border-[#262630] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#222230]"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-[#a1a1aa] px-2">
                      {smmCatPage} / {smmTotalPages}
                    </span>
                    <button
                      onClick={() => setSmmCatPage((p) => Math.min(smmTotalPages, p + 1))}
                      disabled={smmCatPage >= smmTotalPages}
                      className="px-3 py-1 rounded-lg text-xs bg-[#181820] border border-[#262630] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#222230]"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SMM Orders Section */}
          {smmSubSection === 'orders' && (
            <div className="bg-[#181820] border border-[#262630] rounded-2xl p-5 shadow-sm">
              {/* SMM Orders: Mobile Card List */}
              <div className="md:hidden space-y-2.5">
                {smmOrders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-[#121217] border border-[#262630] rounded-xl p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-white">#{o.id}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                          o.status === 'completed'
                            ? 'bg-[#22c55e]/15 text-[#22c55e]'
                            : 'bg-[#f59e0b]/15 text-[#f59e0b]'
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-white truncate">
                      {o.service_name || `Service #${o.service_id}`}
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-[#262630]">
                      <div>
                        <span className="text-[10px] text-[#71717a] block">User ID</span>
                        <span className="font-mono text-[#a1a1aa]">{o.user_id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#71717a] block">Qty</span>
                        <span className="text-white font-medium">{o.quantity}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[#71717a] block">Charge</span>
                        <span className="font-bold text-[#22c55e]">₹{o.charge}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {smmOrders.length === 0 && (
                  <div className="text-center py-6 text-xs text-[#71717a] border border-[#262630] rounded-xl bg-[#121217]">
                    No SMM orders recorded yet.
                  </div>
                )}
              </div>

              {/* SMM Orders Table (Desktop) */}
              <div className="hidden md:block overflow-x-auto no-scrollbar">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#121217] text-[#a1a1aa] border-b border-[#262630]">
                    <tr>
                      <th className="py-2.5 px-3">Order ID</th>
                      <th className="py-2.5 px-3">User ID</th>
                      <th className="py-2.5 px-3">Service</th>
                      <th className="py-2.5 px-3">Quantity</th>
                      <th className="py-2.5 px-3">Charge</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262630]">
                    {smmOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#121217]/50">
                        <td className="py-2 px-3 font-mono text-white">#{o.id}</td>
                        <td className="py-2 px-3 font-mono text-[#a1a1aa]">{o.user_id}</td>
                        <td className="py-2 px-3 text-white truncate max-w-[150px]">
                          {o.service_name || `Service #${o.service_id}`}
                        </td>
                        <td className="py-2 px-3">{o.quantity}</td>
                        <td className="py-2 px-3 font-bold text-[#22c55e]">₹{o.charge}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              o.status === 'completed'
                                ? 'bg-[#22c55e]/15 text-[#22c55e]'
                                : 'bg-[#f59e0b]/15 text-[#f59e0b]'
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {smmOrders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-[#71717a]">
                          No SMM orders recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUBTAB 5: PINNED & FEATURED SERVICES */}
      {/* ===================================================================== */}
      {subTab === 'pinned' && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <React.Suspense fallback={<div className="h-48 rounded-2xl bg-[#181820] border border-[#262630] animate-pulse" />}>
            <PinnedServicesTab />
          </React.Suspense>
        </div>
      )}

      {/* 1-Click Quick Pinning Modal (Feature B) */}
      {quickPinModal.isOpen && (
        <PinServiceModal
          isOpen={quickPinModal.isOpen}
          onClose={() => setQuickPinModal({ isOpen: false, service: null, defaultServer: 1 })}
          onPinnedSuccessfully={() => {
            loadPinnedList();
          }}
          initialService={quickPinModal.service}
          defaultServer={quickPinModal.defaultServer || (subTab === 'server2' ? 2 : subTab === 'server3_4' ? 3 : subTab === 'server5' ? 5 : 1)}
          pinnedList={pinnedList}
        />
      )}

      {confirmDialog}
    </div>
  );
};
