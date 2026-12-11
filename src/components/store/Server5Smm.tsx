import React, { useState, useEffect, useCallback } from 'react';
import { storeApi } from '../../api/endpoints';
import { adaptServer5Item } from '../../api/adapters';
import { useApp } from '../../context/AppContext';
import { SmmPlatform, SmmServiceItem } from '../../types';
import { PlatformIcon } from '../common/PlatformIcon';
import { PriceSortFilter, PriceSortOrder } from '../common/PriceSortFilter';
import { PriceRangeFilter, parsePriceRangeInr } from '../common/PriceRangeFilter';
import { Modal } from '../common/Modal';
import { Server5SkeletonList } from '../common/GlassSkeleton';
import { hapticFeedback } from '../../utils/haptics';
import {
  Rocket,
  Search,
  X,
  Link as LinkIcon,
  Clipboard,
  ShieldCheck,
  Clock,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Info,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export const Server5Smm: React.FC = () => {
  const { currency, formatPrice, submitSmmOrder, user, theme, setActiveTab, addToast } = useApp();
  const isIvory = theme === 'ivory';
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');

  const [activePlatform, setActivePlatform] = useState<SmmPlatform | 'all'>(() => {
    try {
      return (localStorage.getItem('krish_smm_platform') as SmmPlatform | 'all') || 'all';
    } catch {
      return 'all';
    }
  });
  const [search, setSearch] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_smm_search') || '';
    } catch {
      return '';
    }
  });
  const [priceSort, setPriceSort] = useState<PriceSortOrder>(() => {
    try {
      return (localStorage.getItem('krish_smm_sort') as PriceSortOrder) || 'default';
    } catch {
      return 'default';
    }
  });
  const [modalService, setModalService] = useState<SmmServiceItem | null>(() => {
    try {
      const saved = localStorage.getItem('krish_smm_modal_service');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [modalTargetLink, setModalTargetLink] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_smm_modal_link') || '';
    } catch {
      return '';
    }
  });
  const [modalQuantity, setModalQuantity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('krish_smm_modal_qty');
      return saved && Number(saved) > 0 ? Number(saved) : 1000;
    } catch {
      return 1000;
    }
  });

  // Persist filter and modal inputs across app reloads / tab switches
  useEffect(() => {
    try {
      localStorage.setItem('krish_smm_platform', activePlatform);
      localStorage.setItem('krish_smm_search', search);
      localStorage.setItem('krish_smm_sort', priceSort);
      if (modalService) {
        localStorage.setItem('krish_smm_modal_service', JSON.stringify(modalService));
        localStorage.setItem('krish_smm_modal_link', modalTargetLink);
        localStorage.setItem('krish_smm_modal_qty', String(modalQuantity));
      } else {
        localStorage.removeItem('krish_smm_modal_service');
        localStorage.removeItem('krish_smm_modal_link');
        localStorage.removeItem('krish_smm_modal_qty');
      }
    } catch {}
  }, [activePlatform, search, priceSort, modalService, modalTargetLink, modalQuantity]);

  // Post-purchase confirmation modal state
  const [placedOrder, setPlacedOrder] = useState<{
    orderId: string;
    serviceName: string;
    platform: SmmPlatform;
    link: string;
    quantity: number;
    cost: number;
  } | null>(null);

  const [expandedDescIds, setExpandedDescIds] = useState<Set<string>>(new Set());

  const toggleExpandDesc = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    hapticFeedback.selection();
    setExpandedDescIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const platforms: {
    id: SmmPlatform | 'all';
    label: string;
    badge?: string;
  }[] = [
    { id: 'all', label: 'All Services', badge: 'All' },
    { id: 'telegram', label: 'Telegram', badge: 'Hot' },
    { id: 'instagram', label: 'Instagram', badge: 'Popular' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'tiktok', label: 'TikTok' },
    { id: 'twitter', label: 'Twitter (X)' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'snapchat', label: 'Snapchat' },
  ];

  const subCategoriesMap: Record<string, { id: string; label: string; keyword: string }[]> = {
    telegram: [
      { id: 'all', label: 'All Telegram', keyword: '' },
      { id: 'member', label: 'Members', keyword: 'member' },
      { id: 'view', label: 'Post Views', keyword: 'view' },
      { id: 'reaction', label: 'Reactions', keyword: 'reaction' },
      { id: 'bot', label: 'Bot Start', keyword: 'bot' },
      { id: 'boost', label: 'Story / Boost', keyword: 'boost' },
    ],
    instagram: [
      { id: 'all', label: 'All Instagram', keyword: '' },
      { id: 'follower', label: 'Followers', keyword: 'follower' },
      { id: 'like', label: 'Likes', keyword: 'like' },
      { id: 'view', label: 'Views / Reels', keyword: 'view' },
      { id: 'comment', label: 'Comments', keyword: 'comment' },
    ],
    youtube: [
      { id: 'all', label: 'All YouTube', keyword: '' },
      { id: 'view', label: 'Views', keyword: 'view' },
      { id: 'subscriber', label: 'Subscribers', keyword: 'subscriber' },
      { id: 'like', label: 'Likes', keyword: 'like' },
      { id: 'watch', label: 'Watch Time', keyword: 'watch' },
    ],
    tiktok: [
      { id: 'all', label: 'All TikTok', keyword: '' },
      { id: 'follower', label: 'Followers', keyword: 'follower' },
      { id: 'like', label: 'Likes', keyword: 'like' },
      { id: 'view', label: 'Views', keyword: 'view' },
    ],
    twitter: [
      { id: 'all', label: 'All Twitter', keyword: '' },
      { id: 'follower', label: 'Followers', keyword: 'follower' },
      { id: 'like', label: 'Likes', keyword: 'like' },
      { id: 'retweet', label: 'Retweets', keyword: 'retweet' },
      { id: 'view', label: 'Views', keyword: 'view' },
    ],
    facebook: [
      { id: 'all', label: 'All Facebook', keyword: '' },
      { id: 'follower', label: 'Followers', keyword: 'follower' },
      { id: 'page', label: 'Page Likes', keyword: 'page' },
      { id: 'like', label: 'Post Likes', keyword: 'like' },
      { id: 'view', label: 'Views', keyword: 'view' },
    ],
    whatsapp: [
      { id: 'all', label: 'All WhatsApp', keyword: '' },
      { id: 'member', label: 'Channel Members', keyword: 'member' },
      { id: 'reaction', label: 'Reactions', keyword: 'reaction' },
    ],
    snapchat: [
      { id: 'all', label: 'All Snapchat', keyword: '' },
      { id: 'follower', label: 'Followers', keyword: 'follower' },
      { id: 'view', label: 'Views', keyword: 'view' },
    ],
  };

  const [activeSubCategory, setActiveSubCategory] = useState<string>('all');
  const activeSubList = activePlatform !== 'all' ? subCategoriesMap[activePlatform] || [] : [];
  const activeSubKeyword =
    activeSubList.find((s) => s.id === activeSubCategory)?.keyword || '';

  // Paginated live inventory state (loads batch-by-batch without memory starvation)
  const [paginatedServices, setPaginatedServices] = useState<SmmServiceItem[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoadingPage, setIsLoadingPage] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [platformCounts, setPlatformCounts] = useState<Record<string, number>>({});
  const observerRef = React.useRef<HTMLDivElement | null>(null);

  // Fetch category counts once on mount for instant platform pills
  useEffect(() => {
    storeApi
      .getServer5Categories()
      .then((res) => {
        if (res?.success && Array.isArray(res.categories)) {
          const counts: Record<string, number> = { all: 0 };
          for (const cat of res.categories) {
            counts.all = (counts.all || 0) + cat.count;
            const plat = (cat.platform || 'general').toLowerCase();
            counts[plat] = (counts[plat] || 0) + cat.count;
          }
          setPlatformCounts(counts);
        }
      })
      .catch(() => {});
  }, []);

  const { minInr, maxInr } = React.useMemo(
    () => parsePriceRangeInr(minPrice, maxPrice, currency, user.exchangeRateUsdt),
    [minPrice, maxPrice, currency, user.exchangeRateUsdt]
  );

  // Ref to track latest active query and prevent race condition during fast tab switches / pagination
  const effectiveBackendSearch = search.trim() || activeSubKeyword;
  const currentQueryRef = React.useRef({
    platform: activePlatform,
    search: effectiveBackendSearch,
    sort: priceSort,
    minInr,
    maxInr,
  });
  currentQueryRef.current = {
    platform: activePlatform,
    search: effectiveBackendSearch,
    sort: priceSort,
    minInr,
    maxInr,
  };

  // Fetch page 1 whenever activePlatform, search, sub-category, priceSort, or price range changes
  useEffect(() => {
    let cancelled = false;
    setIsLoadingPage(true);
    setPage(1);

    const sortParam = priceSort === 'asc' ? 'price_asc' : priceSort === 'desc' ? 'price_desc' : undefined;
    const hasPriceFilter = minInr !== null || maxInr !== null;

    const debounceTimer = setTimeout(async () => {
      try {
        const res = await storeApi.getServer5({
          page: 1,
          limit: 40,
          platform: activePlatform === 'all' ? undefined : activePlatform,
          search: effectiveBackendSearch || undefined,
          sort: sortParam,
          min_price: minInr ?? undefined,
          max_price: maxInr ?? undefined,
        });

        if (!cancelled && res?.success && Array.isArray(res.items)) {
          const adapted = res.items.map(adaptServer5Item);
          setPaginatedServices(adapted);
          setHasMore(!!res.has_more);
          setTotalCount(res.total ?? adapted.length);
        }
      } catch {
        // failover
      } finally {
        if (!cancelled) {
          setIsLoadingPage(false);
        }
      }
    }, search || hasPriceFilter ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(debounceTimer);
    };
  }, [activePlatform, effectiveBackendSearch, priceSort, search, minInr, maxInr]);

  // Load next batch on scroll with query ref guard against race conditions
  const handleLoadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || isLoadingPage) return;
    setIsLoadingMore(true);
    const nextPage = page + 1;
    const querySnapshot = { ...currentQueryRef.current };
    const sortParam = querySnapshot.sort === 'asc' ? 'price_asc' : querySnapshot.sort === 'desc' ? 'price_desc' : undefined;

    try {
      const res = await storeApi.getServer5({
        page: nextPage,
        limit: 40,
        platform: querySnapshot.platform === 'all' ? undefined : querySnapshot.platform,
        search: querySnapshot.search.trim() || undefined,
        sort: sortParam,
        min_price: querySnapshot.minInr ?? undefined,
        max_price: querySnapshot.maxInr ?? undefined,
      });

      // Discard stale in-flight response if query changed while loading
      if (
        currentQueryRef.current.platform !== querySnapshot.platform ||
        currentQueryRef.current.search !== querySnapshot.search ||
        currentQueryRef.current.sort !== querySnapshot.sort ||
        currentQueryRef.current.minInr !== querySnapshot.minInr ||
        currentQueryRef.current.maxInr !== querySnapshot.maxInr
      ) {
        return;
      }

      if (res?.success && Array.isArray(res.items)) {
        const adapted = res.items.map(adaptServer5Item);
        setPaginatedServices((prev) => {
          const existingIds = new Set(prev.map((x) => x.id));
          const fresh = adapted.filter((x) => !existingIds.has(x.id));
          return [...prev, ...fresh];
        });
        setPage(nextPage);
        setHasMore(!!res.has_more);
        if (res.total !== undefined) setTotalCount(res.total);
      }
    } catch {
      // silent
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, isLoadingPage, page]);

  // Infinite scroll intersection observer
  useEffect(() => {
    if (!hasMore || isLoadingMore) return;
    const target = observerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          handleLoadMore();
        }
      },
      { rootMargin: '400px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, handleLoadMore]);

  // Apply client-side sub-category refinement when combined with custom search
  const sortedServices = React.useMemo(() => {
    if (!activeSubKeyword) return paginatedServices;
    const kw = activeSubKeyword.toLowerCase();
    return paginatedServices.filter(
      (s) =>
        s.name.toLowerCase().includes(kw) ||
        (s.description && s.description.toLowerCase().includes(kw))
    );
  }, [paginatedServices, activeSubKeyword]);

  const presetIncrements = [500, 1000, 2500, 5000];

  const handlePasteLink = async () => {
    hapticFeedback.light();
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        const cleaned = text.trim();
        if (cleaned) {
          setModalTargetLink(cleaned);
          addToast('Pasted link from clipboard!', 'info', 'Clipboard');
          return;
        }
      }
      addToast('Clipboard is empty or access denied', 'warning', 'Clipboard');
    } catch {
      addToast('Unable to read clipboard. Please paste manually.', 'warning', 'Clipboard');
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const handleOpenBuyModal = (service: SmmServiceItem) => {
    setModalError(null);
    setModalService(service);
    setModalTargetLink('');
    setModalQuantity(service.minQuantity || 1000);
  };

  const handleModalQuantityInput = (val: string) => {
    if (val === '') {
      setModalQuantity(0);
      return;
    }
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      setModalQuantity(Math.max(0, num));
    }
  };

  const handleModalQuantityBlur = () => {
    if (!modalService) return;
    const min = modalService.minQuantity || 100;
    const max = modalService.maxQuantity || 50000;
    if (!modalQuantity || modalQuantity < min) {
      setModalQuantity(min);
    } else if (modalQuantity > max) {
      setModalQuantity(max);
    }
  };

  const handleModalIncrement = (inc: number) => {
    if (!modalService) return;
    const min = modalService.minQuantity || 100;
    const max = modalService.maxQuantity || 50000;
    const base = modalQuantity < min ? min : modalQuantity;
    setModalQuantity(Math.min(max, base + inc));
  };

  const handleModalDecrement = (dec: number) => {
    if (!modalService) return;
    const min = modalService.minQuantity || 100;
    const max = modalService.maxQuantity || 50000;
    const base = modalQuantity > max ? max : modalQuantity;
    setModalQuantity(Math.max(min, base - dec));
  };

  const handleSelectPreset = (qty: number) => {
    if (!modalService) return;
    const min = modalService.minQuantity || 100;
    const max = modalService.maxQuantity || 50000;
    setModalQuantity(Math.min(max, Math.max(min, qty)));
  };

  const rawModalCost = modalService
    ? (modalService.ratePer1000 * modalQuantity) / 1000
    : 0;
  const modalTotalCost =
    rawModalCost >= 1
      ? Math.round(rawModalCost * 100) / 100
      : Math.round(rawModalCost * 10000) / 10000;

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalService || isSubmitting) return;

    const min = modalService.minQuantity || 100;
    const max = modalService.maxQuantity || 50000;
    if (!modalQuantity || modalQuantity < min) {
      setModalError(`Minimum order quantity for this service is ${min.toLocaleString()}.`);
      return;
    }
    if (modalQuantity > max) {
      setModalError(`Maximum order quantity for this service is ${max.toLocaleString()}.`);
      return;
    }

    setModalError(null);
    setIsSubmitting(true);
    const reqId = `smm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      const result = await submitSmmOrder(
        modalService,
        modalTargetLink,
        modalQuantity,
        reqId
      );
      if (result.success) {
        const captured = {
          orderId: result.orderId || `SMM_${Date.now().toString().slice(-6)}`,
          serviceName: modalService.name,
          platform: modalService.platform,
          link: modalTargetLink.trim(),
          quantity: modalQuantity,
          cost: result.chargedAmount ?? modalTotalCost,
        };
        setModalError(null);
        setModalService(null);
        setPlacedOrder(captured);
      } else {
        setModalError(
          result.error ||
            'Order could not be placed. Zero amount was deducted from your wallet.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUrlPlaceholder = (platform: SmmPlatform | 'all') => {
    switch (platform) {
      case 'facebook':
        return 'https://facebook.com/...';
      case 'whatsapp':
        return 'https://chat.whatsapp.com/... or channel link';
      case 'telegram':
        return 'https://t.me/channel_name or @username';
      case 'instagram':
        return 'https://instagram.com/username or @username';
      case 'youtube':
        return 'https://youtube.com/watch?v=... or channel URL';
      case 'tiktok':
        return 'https://tiktok.com/@username';
      case 'twitter':
        return 'https://x.com/username or post URL';
      default:
        return 'https://...';
    }
  };

  return (
    <div className="w-full flex flex-col pt-1">
      {isLoadingPage && paginatedServices.length === 0 ? (
        <Server5SkeletonList count={6} />
      ) : !isLoadingPage && paginatedServices.length === 0 && !search && activePlatform === 'all' ? (
        <div className={`p-10 text-center border rounded-2xl flex flex-col items-center justify-center gap-3 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
          <Rocket className={`w-8 h-8 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`} />
          <div className="flex flex-col gap-1">
            <span className={`text-sm font-semibold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No SMM Services Configured</span>
            <span className={`text-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
              The backend currently has no active SMM provider packages loaded. Check back soon.
            </span>
          </div>
        </div>
      ) : (
        <>
          {/* Search Bar & Price Sort Filter */}
          <div className="flex items-center gap-2 mb-3">
            <div className="relative flex-1">
              <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all SMM services (Followers, Likes, Views, Members, Subscribers...)"
                className={
                  isIvory
                    ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D] transition-all'
                    : 'w-full bg-[#181820] rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all shadow-sm'
                }
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isIvory
                      ? 'bg-[#E8E6E0] hover:bg-[#D6D3CB] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#262632] hover:bg-[#323244] text-[#a1a1aa] hover:text-white'
                  }`}
                  title="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <PriceSortFilter value={priceSort} onChange={setPriceSort} />
          </div>

          {/* Price Range Filter (From - Up To) */}
          <PriceRangeFilter
            minPrice={minPrice}
            maxPrice={maxPrice}
            onMinChange={setMinPrice}
            onMaxChange={setMaxPrice}
            className="mb-3"
          />

          {/* Social Media Platform Selector Tabs */}
          <div className="mb-3">
            <div className={`text-[11px] font-bold mb-2 px-0.5 uppercase tracking-wider ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
              1. Select Platform
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
              {platforms.map((p) => {
                const isActive = activePlatform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      hapticFeedback.selection();
                      setActivePlatform(p.id);
                      setActiveSubCategory('all');
                    }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-all duration-150 cursor-pointer ${
                      isActive
                        ? isIvory
                          ? 'bg-[#14532D] text-white border border-[#14532D]'
                          : 'btn-25d-primary'
                        : isIvory
                        ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                        : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center shrink-0">
                      <PlatformIcon platform={p.id} className="w-5 h-5" />
                    </div>
                    <span>{p.label} {platformCounts[p.id] !== undefined ? `(${platformCounts[p.id].toLocaleString()})` : ''}</span>
                    {!isIvory && p.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold uppercase ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-[#262630] text-[#a1a1aa]'
                        }`}
                      >
                        {p.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Dynamic Sub-Category Tabs (e.g. Telegram -> Members, Post Views, Reactions, Bot Start) */}
          {activeSubList.length > 0 && (
            <div className="mb-3.5 animate-in fade-in duration-150">
              <div className={`text-[11px] font-bold mb-1.5 px-0.5 uppercase tracking-wider ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                2. Choose {activePlatform.charAt(0).toUpperCase() + activePlatform.slice(1)} Category
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
                {activeSubList.map((sub) => {
                  const isSubActive = activeSubCategory === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        hapticFeedback.selection();
                        setActiveSubCategory(sub.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                        isSubActive
                          ? isIvory
                            ? 'bg-[#14532D] text-white border border-[#14532D]'
                            : 'btn-25d-primary'
                          : isIvory
                          ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                          : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Service Packages List */}
          <div className="mb-3">
            <div className={`text-[11px] font-bold mb-2 px-0.5 uppercase tracking-wider flex items-center justify-between ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
              <span>Choose Package</span>
              <span className={`text-[10px] font-normal ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`}>
                {totalCount > 0 ? `${totalCount.toLocaleString()} options available` : `${sortedServices.length} options`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
              {sortedServices.length === 0 ? (
                <div className={`p-8 text-center rounded-2xl flex flex-col items-center justify-center gap-2 shadow-sm col-span-full ${isIvory ? 'bg-[#FFFFFF] border border-[#E8E6E0]' : 'bg-[#181820]'}`}>
                  <Rocket className={`w-6 h-6 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`} />
                  <span className={`text-xs font-semibold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No services found</span>
                  <span className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    No packages matching &quot;{search || activeSubKeyword}&quot;
                    {activePlatform !== 'all' ? ` in ${activePlatform.toUpperCase()}` : ''}.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setActivePlatform('all');
                      setActiveSubCategory('all');
                    }}
                    className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      isIvory
                        ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
                        : 'btn-25d-secondary'
                    }`}
                  >
                    Reset Filters &amp; View All
                  </button>
                </div>
              ) : (
                sortedServices.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleOpenBuyModal(service)}
                  className={`p-3.5 rounded-2xl cursor-pointer transition-all active:scale-[0.99] shadow-sm flex flex-col justify-between gap-2.5 ${
                    isIvory
                      ? 'bg-[#FFFFFF] border border-[#E8E6E0] hover:border-[#14532D]/40'
                      : 'bg-[#181820] hover:bg-[#1f1f2a]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className={`mt-0.5 p-1.5 rounded-xl shrink-0 ${isIvory ? 'bg-[#F7F6F2] border border-[#E8E6E0]' : 'bg-[#101016]'}`}>
                        <PlatformIcon platform={service.platform} className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-xs font-bold leading-tight ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                            {service.name}
                          </span>
                          {service.refillDays > 0 && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 ${isIvory ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]' : 'bg-emerald-500/15 text-[#22c55e]'}`}>
                              <ShieldCheck className="w-2.5 h-2.5" />
                              Auto-Refill
                            </span>
                          )}
                        </div>
                        {service.description && (
                          <div className="mt-0.5">
                            {expandedDescIds.has(service.id) ? (
                              <div
                                onClick={(e) => toggleExpandDesc(service.id, e)}
                                className={`p-2.5 rounded-xl border text-[11px] leading-relaxed cursor-pointer transition-all flex flex-col gap-1 mt-1 ${
                                  isIvory
                                    ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:border-[#14532D]/40'
                                    : 'bg-[#121217] border-[#262630] text-[#d4d4d8] hover:border-[#8b5cf6]/50 shadow-inner'
                                }`}
                              >
                                <div className={`flex items-center justify-between text-[10px] font-bold ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`}>
                                  <span className="flex items-center gap-1">
                                    <Info className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                                    Full Description
                                  </span>
                                  <span className={`hover:underline text-[9px] px-1.5 py-0.5 rounded ${isIvory ? 'bg-[#FFFFFF] border border-[#E8E6E0]' : 'bg-[#8b5cf6]/10'}`}>
                                    Collapse ▴
                                  </span>
                                </div>
                                <p className={`whitespace-pre-wrap break-words text-[11px] leading-relaxed ${isIvory ? 'text-[#111827]' : 'text-white/95'}`}>
                                  {service.description}
                                </p>
                              </div>
                            ) : (
                              <div
                                onClick={(e) => toggleExpandDesc(service.id, e)}
                                className={`flex items-center gap-1.5 text-[10px] cursor-pointer group/desc ${isIvory ? 'text-[#6B7280] hover:text-[#111827]' : 'text-[#a1a1aa] hover:text-white'}`}
                                title="Click to read full description"
                              >
                                <span className="line-clamp-1 truncate flex-1 min-w-0">
                                  {service.description}
                                </span>
                                <span className={`shrink-0 font-bold border px-1.5 py-0.2 rounded-md flex items-center gap-0.5 transition-colors ${
                                  isIvory
                                    ? 'text-[#14532D] bg-[#ECFDF5] border-[#BBF7D0]'
                                    : 'text-[#8b5cf6] group-hover/desc:text-[#a78bfa] bg-[#8b5cf6]/15 group-hover/desc:bg-[#8b5cf6]/25 border-[#8b5cf6]/30'
                                }`}>
                                  <span>...</span>
                                  <span className="text-[9px]">more</span>
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Rate & Buy Button */}
                    <div className="flex flex-col items-end shrink-0 pl-1 gap-1">
                      <span className={`text-sm font-extrabold font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                        {formatPrice(service.ratePer1000)}
                      </span>
                      <span className={`text-[9px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>per 1,000</span>
                    </div>
                  </div>

                  {/* Sub-info bar + Direct Action Button */}
                  <div className={`flex items-center justify-between pt-2 border-t text-[10px] ${isIvory ? 'border-[#E8E6E0] text-[#6B7280]' : 'border-[#262630]/60 text-[#a1a1aa]'}`}>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Clock className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                        {service.avgSpeed}
                      </span>
                      <span>•</span>
                      <span>Min: {service.minQuantity.toLocaleString()}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenBuyModal(service);
                      }}
                      className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl cursor-pointer transition-all active:scale-95 ${
                        isIvory
                          ? 'bg-[#14532D] hover:bg-[#166534] text-white'
                          : 'btn-25d-primary'
                      }`}
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Order</span>
                    </button>
                  </div>
                </div>
              ))
              )}
            </div>

            {/* Infinite Scroll Sentinel & Dynamic Status */}
            {hasMore ? (
              <div ref={observerRef} className={`py-5 flex items-center justify-center gap-2 text-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${isIvory ? 'border-[#14532D]' : 'border-[#7c3aed]'}`} />
                <span>Loading more services ({paginatedServices.length} of {totalCount.toLocaleString()})...</span>
              </div>
            ) : paginatedServices.length > 0 ? (
              <div className={`py-5 text-center text-[11px] flex items-center justify-center gap-1.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
                <Sparkles className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <span>All {totalCount.toLocaleString()} services directly displayed</span>
              </div>
            ) : null}
          </div>
        </>
      )}

      {/* Configure & Buy SMM Modal */}
      <Modal
        isOpen={!!modalService}
        onClose={() => {
          if (!isSubmitting) {
            setModalError(null);
            setModalService(null);
          }
        }}
        title="Configure SMM Order"
        subtitle={modalService?.name}
      >
        {modalService && (
          <form onSubmit={handleModalSubmit} noValidate className="flex flex-col gap-3.5 pt-1">
            {/* Service Summary Header Card */}
            <div className={`p-3 rounded-xl border flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl border ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
                  <PlatformIcon platform={modalService.platform} className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{modalService.name}</span>
                  <div className={`flex items-center gap-2 text-[10px] mt-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    <span className={`font-medium ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`}>{modalService.avgSpeed}</span>
                    {modalService.refillDays > 0 && (
                      <>
                        <span>•</span>
                        <span className={isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}>{modalService.refillDays}d Warranty</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className={`text-xs font-extrabold font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                  {formatPrice(modalService.ratePer1000)}
                </span>
                <span className={`text-[9px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>per 1,000</span>
              </div>
            </div>

            {/* Full Service Description in Modal */}
            {modalService.description && (
              <div className={`p-2.5 rounded-xl border text-xs flex flex-col gap-1 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`}>
                  <Info className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  Service Details & Description
                </span>
                <p className={`text-[11px] leading-relaxed whitespace-pre-wrap ${isIvory ? 'text-[#374151]' : 'text-[#d4d4d8]'}`}>
                  {modalService.description}
                </p>
              </div>
            )}

            {/* Target Link Input */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-xs font-bold flex items-center justify-between ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                <span className="flex items-center gap-1.5">
                  <LinkIcon className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  Target URL or Public Username
                </span>
                <span className={`text-[10px] font-normal ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Must be public</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={modalTargetLink}
                  onChange={(e) => setModalTargetLink(e.target.value)}
                  placeholder={getUrlPlaceholder(modalService.platform)}
                  className={
                    isIvory
                      ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl pl-3.5 pr-20 py-2.5 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] transition-colors'
                      : 'w-full bg-[#0b0b0e] border border-[#262630] rounded-xl pl-3.5 pr-20 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:border-[#7c3aed] transition-colors'
                  }
                  required
                />
                <button
                  type="button"
                  onClick={handlePasteLink}
                  className={`absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 ${
                    isIvory
                      ? 'bg-[#FFFFFF] hover:bg-[#EFECE4] border-[#E8E6E0] text-[#374151] hover:text-[#111827]'
                      : 'bg-[#1f1f2a] hover:bg-[#2a2a3a] border-[#262630] text-zinc-300 hover:text-white'
                  }`}
                  title="Paste from clipboard"
                >
                  <Clipboard className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  <span>Paste</span>
                </button>
              </div>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                Ensure your channel, page, or account is public with zero privacy restrictions.
              </span>
            </div>

            {/* Quantity Stepper & Chips */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className={`font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Order Quantity</span>
                <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  Min: {modalService.minQuantity.toLocaleString()} | Max: {modalService.maxQuantity.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleModalDecrement(500)}
                  className={`p-2.5 rounded-xl border active:scale-95 transition-all ${
                    isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:text-[#111827] hover:bg-[#EFECE4]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={modalQuantity === 0 ? '' : modalQuantity}
                  onChange={(e) => handleModalQuantityInput(e.target.value)}
                  onBlur={handleModalQuantityBlur}
                  min={modalService.minQuantity}
                  max={modalService.maxQuantity}
                  step={1}
                  placeholder={String(modalService.minQuantity || 100)}
                  className={
                    isIvory
                      ? 'flex-1 bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl px-3 py-2 text-xs text-center font-mono font-bold text-[#111827] focus:outline-none focus:border-[#14532D]'
                      : 'flex-1 bg-[#0b0b0e] border border-[#262630] rounded-xl px-3 py-2 text-xs text-center font-mono font-bold text-white focus:outline-none focus:border-[#7c3aed]'
                  }
                />
                <button
                  type="button"
                  onClick={() => handleModalIncrement(500)}
                  className={`p-2.5 rounded-xl border active:scale-95 transition-all ${
                    isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:text-[#111827] hover:bg-[#EFECE4]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Range helper note */}
              {modalQuantity > 0 && modalQuantity < modalService.minQuantity && (
                <span className={`text-[10px] font-medium ${isIvory ? 'text-amber-700' : 'text-amber-400'}`}>
                  Minimum quantity for this service is {modalService.minQuantity.toLocaleString()}
                </span>
              )}
              {modalQuantity > modalService.maxQuantity && (
                <span className={`text-[10px] font-medium ${isIvory ? 'text-amber-700' : 'text-amber-400'}`}>
                  Maximum quantity for this service is {modalService.maxQuantity.toLocaleString()}
                </span>
              )}

              {/* Quick preset chips */}
              <div className="grid grid-cols-4 gap-1.5 mt-1">
                {presetIncrements.map((inc) => (
                  <button
                    type="button"
                    key={inc}
                    onClick={() => handleSelectPreset(inc)}
                    className={`py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                      modalQuantity === inc
                        ? isIvory
                          ? 'bg-[#14532D] border-[#14532D] text-white'
                          : 'bg-[#7c3aed]/30 border-[#7c3aed] text-white'
                        : isIvory
                        ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                        : 'bg-[#0b0b0e] border-[#262630] text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    +{inc.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Total Cost & Wallet Verification Card */}
            <div className={`p-3 rounded-xl border flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex flex-col">
                <span className={`text-[10px] uppercase font-bold tracking-wider ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  Total Order Amount
                </span>
                <span className={`text-[11px] mt-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  Wallet Balance: <span className={`font-mono ${isIvory ? 'text-[#111827] font-semibold' : 'text-white'}`}>{formatPrice(user.balance)}</span>
                </span>
              </div>
              <div className={`text-xl font-extrabold font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                {formatPrice(modalTotalCost)}
              </div>
            </div>

            {user.balance < modalTotalCost && (
              <div className={`p-2.5 border rounded-xl text-[11px] flex items-center justify-between ${isIvory ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'}`}>
                <span>Insufficient balance for this order.</span>
                <button
                  type="button"
                  onClick={() => {
                    setModalService(null);
                    setActiveTab('deposit');
                  }}
                  className={`font-bold underline ${isIvory ? 'text-[#14532D]' : 'text-white'}`}
                >
                  Top Up
                </button>
              </div>
            )}

            {modalError && (
              <div className={`p-2.5 border rounded-xl text-[11px] flex items-start gap-2 ${isIvory ? 'bg-red-50 border-red-200 text-red-700' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${isIvory ? 'text-red-600' : 'text-red-400'}`} />
                <span>{modalError}</span>
              </div>
            )}

            {/* Submit & Cancel Buttons */}
            <div className={`sticky bottom-0 pt-3 pb-1 border-t -mx-4 px-4 mt-2 grid grid-cols-2 gap-2 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#15151c] border-[#262630]/80'}`}>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setModalError(null);
                  setModalService(null);
                }}
                className={`py-3 rounded-xl border text-xs font-semibold disabled:opacity-50 ${
                  isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                    : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa] hover:text-white'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  !modalQuantity ||
                  modalQuantity < modalService.minQuantity ||
                  modalQuantity > modalService.maxQuantity ||
                  modalTotalCost <= 0 ||
                  user.balance < modalTotalCost
                }
                className={`py-3 rounded-xl text-xs font-bold text-white active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 ${
                  isIvory
                    ? 'bg-[#14532D] hover:bg-[#166534] shadow-sm'
                    : 'bg-[#7c3aed] hover:bg-[#6d28d9] shadow-violet-glow-sm'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-3.5 h-3.5" />
                    <span>Confirm & Pay</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Post-Purchase SMM Confirmation Modal */}
      <Modal
        isOpen={!!placedOrder}
        onClose={() => setPlacedOrder(null)}
        title="SMM Order Dispatched!"
        subtitle={placedOrder?.orderId}
        footer={
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPlacedOrder(null)}
              className={`py-3 rounded-xl border text-xs font-semibold ${
                isIvory
                  ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                  : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa] hover:text-white'
              }`}
            >
              Continue
            </button>
            <button
              type="button"
              onClick={() => {
                setPlacedOrder(null);
                setActiveTab('history');
              }}
              className={`py-3 rounded-xl text-xs font-bold text-white active:scale-95 transition-all flex items-center justify-center gap-1.5 ${
                isIvory
                  ? 'bg-[#14532D] hover:bg-[#166534] shadow-sm'
                  : 'bg-[#7c3aed] hover:bg-[#6d28d9] shadow-violet-glow-sm'
              }`}
            >
              <span>View History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      >
        {placedOrder && (
          <div className="flex flex-col gap-3.5 pt-1">
            <div className={`p-3 border rounded-xl flex items-center gap-2.5 text-xs font-semibold ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]' : 'bg-[#22c55e]/10 border-[#22c55e]/30 text-[#22c55e]'}`}>
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Order has been queued and sent to high-speed delivery node!</span>
            </div>

            <div className={`p-3 border rounded-xl flex flex-col gap-2 text-xs ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className={`flex items-center justify-between pb-1.5 border-b ${isIvory ? 'border-[#E8E6E0]' : 'border-[#262630]'}`}>
                <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Package</span>
                <span className={`font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{placedOrder.serviceName}</span>
              </div>
              <div className={`flex items-center justify-between pb-1.5 border-b ${isIvory ? 'border-[#E8E6E0]' : 'border-[#262630]'}`}>
                <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Target Destination</span>
                <span className={`font-mono truncate max-w-[180px] ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{placedOrder.link}</span>
              </div>
              <div className={`flex items-center justify-between pb-1.5 border-b ${isIvory ? 'border-[#E8E6E0]' : 'border-[#262630]'}`}>
                <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Quantity</span>
                <span className={`font-mono font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{placedOrder.quantity.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Amount Deducted</span>
                <span className={`font-mono font-bold ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>{formatPrice(placedOrder.cost)}</span>
              </div>
            </div>

            <div className={`p-3 border rounded-xl text-[11px] flex items-center gap-2 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
              <Clock className={`w-4 h-4 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
              <span>Status: <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>In Progress</strong> · Live tracking available in Order History.</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
