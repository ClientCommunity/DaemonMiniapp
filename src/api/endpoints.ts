import {
  api,
  apiRequest,
  resolveApiUrl,
  getTelegramInitData,
  getAdminToken,
  getWebUserToken,
} from './client';
import {
  BackendUserPayload,
  BackendServer1Item,
  BackendServer2Item,
  BackendServer34Item,
  BackendServer5Item,
  BackendHistoryItem,
  BackendResellerPayload,
} from './adapters';

export interface AuthResponse {
  success: boolean;
  user: BackendUserPayload;
  token?: string;
  error?: string;
  maintenance?: boolean;
}

export interface ServersOverviewResponse {
  success: boolean;
  servers: Array<{
    id: number;
    name: string;
    subtitle: string;
    icon: string;
    enabled: boolean;
  }>;
}

export interface Server1StockResponse {
  success: boolean;
  items: BackendServer1Item[];
}

export interface Server2StockResponse {
  success: boolean;
  tier: 'good' | 'cheap';
  good_count: number;
  cheap_count: number;
  items: BackendServer2Item[];
}

export interface Server3StockResponse {
  success: boolean;
  items: BackendServer34Item[];
}

export interface Server4StockResponse {
  success: boolean;
  items: BackendServer34Item[];
}

export interface Server5StockResponse {
  success: boolean;
  items: BackendServer5Item[];
  total?: number;
  page?: number;
  limit?: number;
  has_more?: boolean;
}

export interface Server5CategoriesResponse {
  success: boolean;
  categories: Array<{ category: string; platform: string; count: number }>;
}

export interface PinnedServiceItem {
  id: number;
  server_no: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  server_name?: string;
  server_icon?: string;
  service_id: string;
  service_name: string;
  category_name?: string;
  country_code?: string;
  country_name?: string;
  badge: string;
  display_order: number;
  is_active?: number;
  price?: number;
  stock?: number | null;
  subtitle?: string;
  min_qty?: number;
  max_qty?: number;
  deep_link?: string;
}

export interface PinnedServicesResponse {
  success: boolean;
  pinned: PinnedServiceItem[];
}


export interface Server1AccountMetadata {
  is_premium?: boolean;
  has_spam?: boolean;
  has_geo_block?: boolean;
  offline_days?: number;
  has_mail?: boolean;
  chats_count?: number;
  channels_count?: number;
}

export interface BuyPayload {
  server: number;
  item: Record<string, unknown>;
  qty?: number;
  tier?: string;
  format?: string;
  auto_clicker?: boolean;
}

export interface BuyResponse {
  success: boolean;
  order_id?: string | number;
  phone?: string;
  delivery_type?: string;
  download_url?: string;
  count?: number;
  twofa?: string;
  metadata?: Server1AccountMetadata;
  new_balance?: number;
  new_promo_balance?: number;
  charged_amount?: number;
  price?: number;
  error?: string;
  required?: number;
}

export interface OtpStatusResponse {
  success?: boolean;
  status: 'waiting' | 'completed' | 'delivered' | 'not_found' | 'logged_out' | string;
  otp: string | null;
  phone?: string;
  twofa?: string;
  server?: string;
  time_left?: number;
  order_id?: string | number;
  session_logged_out?: boolean;
  refunded?: boolean;
  error?: string;
}

export interface BackendActiveNumber {
  order_id: string;
  db_id?: number;
  server: number;
  service_name: string;
  country: string;
  phone: string;
  twofa?: string;
  otp_code?: string | null;
  status: 'waiting' | 'received' | 'completed' | string;
  can_fetch_otp: boolean;
  is_auto_polling: boolean;
  created_at: string;
  session_logged_out?: boolean;
}

export interface Server2LogoutResponse {
  success: boolean;
  order_id?: string;
  db_id?: number;
  phone?: string;
  already_logged_out?: boolean;
  session_logged_out?: boolean;
  message?: string;
  error?: string;
}

export interface ActiveNumbersResponse {
  success: boolean;
  items: BackendActiveNumber[];
}

export interface OtpCancelResponse {
  success: boolean;
  order_id?: string | number;
  refunded_amount?: number;
  new_balance?: number;
  error?: string;
}

export interface TransferPayload {
  recipient: string;
  amount: number;
}

export interface TransferResponse {
  success: boolean;
  transfer_id?: number;
  sender_id?: number;
  recipient_id?: number | string;
  amount?: number;
  transferred?: number;
  new_balance?: number;
  error?: string;
}

export interface FamPayDepositResponse {
  success: boolean;
  reference?: string;
  amount?: number;
  upi_id?: string;
  upi_uri?: string;
  qr_url?: string;
  expires_at?: string;
  status?: string;
  error?: string;
}

export interface FamPayCheckResponse {
  reference?: string;
  status?: string;
  amount?: number;
  new_balance?: number;
}

export interface ManualDepositSubmitResponse {
  auto_verified?: boolean;
  success: boolean;
  message?: string;
  deposit_id?: number;
  status?: string;
  utr?: string;
  txn_type?: string;
  amount?: number;
  new_balance?: number;
  wait_seconds?: number;
  remaining_seconds?: number;
  order_reference?: string;
  error?: string;
}

export interface ManualDepositStatusResponse {
  success: boolean;
  deposit_id?: number;
  status?: 'verifying' | 'pending' | 'success' | 'rejected' | 'cancelled' | 'not_found' | string;
  raw_status?: string;
  auto_verified?: boolean;
  amount?: number;
  utr?: string;
  txn_id?: string | null;
  new_balance?: number;
  remaining_seconds?: number;
  error?: string;
}

export interface ManualDepositCancelResponse {
  success: boolean;
  deposit_id?: number;
  utr?: string;
  status?: string;
  message?: string;
  error?: string;
}

export interface UpiDirectScreenshotResponse {
  success: boolean;
  deposit_id?: number;
  amount?: number;
  status?: string;
  proof_type?: string;
  message?: string;
  error?: string;
}

export interface UpiDirectBotHandoffResponse {
  success: boolean;
  amount?: number;
  expires_in?: number;
  message?: string;
  error?: string;
}

export interface ManualMethodItem {
  id: number;
  name: string;
  caption: string;
  qr_url?: string;
}

export interface ManualMethodsResponse {
  success: boolean;
  methods: ManualMethodItem[];
  merchant_upi?: string;
  manual_upi?: string;
  fampay_enabled?: boolean;
  upi_enabled?: boolean;
  cwallet_enabled?: boolean;
  bsc_usdt_enabled?: boolean;
  bsc_usdt_bonus_enabled?: boolean;
  bsc_usdt_bonus_percent?: number;
  usdt_inr_rate?: number;
  min_deposit?: number;
  fampay_min_deposit?: number;
  upi_min_deposit?: number;
  cwallet_min_deposit?: number;
  bot_status?: string;
}

export interface BscInvoiceResponse {
  success: boolean;
  invoice_id?: string;
  temp_address?: string;
  receiving_address?: string;
  chain?: string;
  token?: string;
  amount_usdt?: number;
  amount_inr?: number;
  usdt_rate?: number;
  expires_at?: string;
  status?: string;
  verified?: boolean;
  already_credited?: boolean;
  tx_hash?: string;
  message?: string;
  error?: string;
}

export interface ResellerSetMarginResponse {
  success: boolean;
  margin?: number;
  servers?: number[];
  link?: string;
  token?: string;
  min_margin?: number;
  max_margin?: number;
  error?: string;
}

export interface HistoryResponse {
  success: boolean;
  items: BackendHistoryItem[];
}

export interface GoogleAuthResponse {
  success: boolean;
  token?: string;
  user?: BackendUserPayload;
  error?: string;
  account_merged?: { telegram_user_id: number | string; message?: string };
}

export interface Server1Filters {
  spam: 'no' | 'yes' | 'any';
  geoblock: 'no' | 'yes' | 'any';
  login_mail: 'yes' | 'no' | 'any';
  premium: 'yes' | 'no' | 'any';
  offline: 'any' | '1' | '7' | '14' | '30' | string;
  twofa?: 'no' | 'yes' | 'any';
  published_from?: 'any' | string;
  published_to?: 'any' | string;
  sort?: string;
}

export interface Server1FiltersResponse {
  success: boolean;
  filters: Server1Filters;
  error?: string;
}

/**
 * Authentication Endpoints
 */
export const authApi = {
  authenticate: () => api.post<AuthResponse>('/api/auth', {}),
  loginWithGoogle: (credential: string) =>
    api.post<GoogleAuthResponse>('/api/auth/google', { credential }),
  getMe: () => api.get<AuthResponse>('/api/auth/me'),
  updateCurrency: (curr: 'INR' | 'USDT') =>
    api.post<{ success: boolean; curr: string }>('/api/profile/currency', { curr }),
  getServer1Filters: () => api.get<Server1FiltersResponse>('/api/user/server1-filters'),
  updateServer1Filters: (filters: Partial<Server1Filters>) =>
    api.post<Server1FiltersResponse>('/api/user/server1-filters', filters),
};

export interface WebRegisterResponse {
  success: boolean;
  message?: string;
  email?: string;
  user_id?: number;
  error?: string;
  already_exists?: boolean;
}

export interface WebAuthResponse {
  success: boolean;
  token?: string;
  user?: any;
  message?: string;
  error?: string;
  requires_verification?: boolean;
  email?: string;
  account_merged?: { telegram_user_id: number | string; message?: string };
}

export interface WebSettingsResponse {
  success: boolean;
  user_id: number;
  web_user_id?: number | null;
  telegram_user_id?: number | null;
  name?: string;
  email: string;
  whatsapp_number: string;
  telegram_username: string;
  is_verified: boolean;
  has_password?: boolean;
  created_at: string;
  account_link?: {
    web_user_id: number;
    telegram_user_id: number;
    created_at: string;
  } | null;
  balance: number;
  promo_balance: number;
  error?: string;
}

/**
 * Web Authentication & Account Credentials
 */
export const webAuthApi = {
  register: (data: { email: string; password: string; whatsapp?: string; username?: string; telegram_username?: string }) =>
    api.post<WebRegisterResponse>('/api/web/auth/register', data),
  verifyOtp: (data: { email: string; otp: string }) =>
    api.post<WebAuthResponse>('/api/web/auth/verify-otp', data),
  resendOtp: (data: { email: string }) =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/web/auth/resend-otp', data),
  login: (data: { email: string; password: string }) =>
    api.post<WebAuthResponse>('/api/web/auth/login', data),
  logout: () =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/web/auth/logout', {}),
  forgotPassword: (data: { email: string; client_url?: string }) =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/web/auth/forgot-password', data),
  verifyResetToken: (token: string) =>
    api.post<{ success: boolean; valid?: boolean; error?: string }>('/api/web/auth/verify-reset-token', { token }),
  resetPassword: (data: { token: string; new_password: string }) =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/web/auth/reset-password', data),
  changePassword: (data: { current_password?: string; new_password: string }) =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/web/auth/change-password', data),
  getSettings: () =>
    api.get<WebSettingsResponse>('/api/web/profile/settings'),
  requestTelegramLinkOtp: (telegram_user_id: number | string) =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/web/profile/link-telegram/request', { telegram_user_id }),
  verifyTelegramLink: (data: { telegram_user_id: number | string; otp_code: string }) =>
    api.post<{ success: boolean; message?: string; error?: string; balance?: number; promo_balance?: number; account_link?: any }>('/api/web/profile/link-telegram/verify', data),

  // 1-Click Fast Connect (Option 3)
  generateTelegramMergeToken: () =>
    api.post<{ success: boolean; token?: string; merge_url?: string; expires_in?: number; error?: string }>('/api/telegram/merge-token'),
  claimMergeToken: (token: string) =>
    api.post<{ success: boolean; message?: string; error?: string; merged_telegram_id?: number; balance?: number; promo_balance?: number; account_link?: any }>(
      '/api/web/profile/claim-merge-token',
      { token }
    ),

  // Pre-seed verified backup email (Option 2)
  requestTelegramBackupEmailOtp: (email: string) =>
    api.post<{ success: boolean; message?: string; error?: string }>('/api/telegram/backup-email/request-otp', { email }),
  verifyTelegramBackupEmailOtp: (data: { email: string; otp_code: string }) =>
    api.post<{ success: boolean; merged_now?: boolean; message?: string; error?: string; email?: string; web_user_id?: number; balance?: number; promo_balance?: number }>(
      '/api/telegram/backup-email/verify-otp',
      data
    ),
  getTelegramBackupStatus: () =>
    api.get<{ success: boolean; telegram_user_id?: number; is_linked?: boolean; account_link?: any; pending_backup_email?: string; error?: string }>(
      '/api/telegram/backup-status'
    ),
  updateWhatsapp: (whatsappNumber: string) =>
    api.post<{ success: boolean; whatsapp_number?: string; error?: string }>(
      '/api/web/profile/whatsapp',
      { whatsapp_number: whatsappNumber }
    ),
  getSessions: () =>
    api.get<{
      success: boolean;
      sessions: {
        id: string;
        user_id: number;
        session_type: 'web_email' | 'web_google' | 'miniapp';
        device_label: string;
        device_kind: 'desktop' | 'mobile' | 'tablet' | 'miniapp';
        browser: string;
        os: string;
        ip_address: string;
        location: string;
        email?: string | null;
        created_at: string;
        last_active_at: string;
        is_current: boolean;
        can_terminate: boolean;
      }[];
      error?: string;
    }>('/api/web/auth/sessions'),
  terminateSession: (sessionId: string) =>
    api.post<{ success: boolean; message?: string; terminated_current?: boolean; error?: string }>(
      `/api/web/auth/sessions/${encodeURIComponent(sessionId)}/terminate`,
      {}
    ),
  terminateOtherSessions: () =>
    api.post<{ success: boolean; terminated_count?: number; message?: string; error?: string }>(
      '/api/web/auth/sessions/terminate-others',
      {}
    ),
  logoutAll: () =>
    api.post<{ success: boolean; terminated_count?: number; message?: string; error?: string }>(
      '/api/web/auth/logout-all',
      {}
    ),
  getLoginAlerts: () =>
    api.get<{ success: boolean; enabled: boolean; login_alerts_enabled?: boolean; error?: string }>(
      '/api/web/auth/login-alerts'
    ),
  setLoginAlerts: (enabled: boolean) =>
    api.post<{ success: boolean; enabled: boolean; login_alerts_enabled?: boolean; message?: string; error?: string }>(
      '/api/web/auth/login-alerts',
      { enabled }
    ),
  requestAccountDeletion: (reason?: string) =>
    api.post<{
      success: boolean;
      request_id?: number;
      status?: string;
      has_balance?: boolean;
      balance?: number;
      has_active_orders?: boolean;
      active_orders_count?: number;
      warning?: string | null;
      message?: string;
      error?: string;
    }>('/api/web/auth/delete-request', { reason: reason || '' }),
};

/**
 * Store Stock Endpoints (Servers 1 through 5)
 */
export const storeApi = {
  getServers: () => api.get<ServersOverviewResponse>('/api/store/servers'),
  getServer1: () => api.get<Server1StockResponse>('/api/store/server1'),
  checkServer1Country: (country: string) =>
    api.get<{
      success: boolean;
      country: string;
      iso_code: string;
      flag: string;
      stock: number;
      price: number;
      has_stock: boolean;
      filters: Server1Filters;
      live?: boolean;
    }>('/api/store/server1/check', { country }),
  getServer2: (tier: 'good' | 'cheap' = 'good', params?: { min_age_days?: number; published_from?: string; published_to?: string }) => {
    const query: Record<string, string | number> = { tier };
    if (params?.min_age_days && params.min_age_days > 0) query.min_age_days = params.min_age_days;
    if (params?.published_from && params.published_from !== 'any') query.published_from = params.published_from;
    if (params?.published_to && params.published_to !== 'any') query.published_to = params.published_to;
    return api.get<Server2StockResponse>('/api/store/server2', query);
  },
  getServer3: (params?: { search?: string; limit?: number }) =>
    api.get<Server3StockResponse>('/api/store/server3', params),
  getServer4: (params?: { search?: string; limit?: number }) =>
    api.get<Server4StockResponse>('/api/store/server4', params),
  getServer6: (params?: { search?: string; limit?: number }) =>
    api.get<Server3StockResponse>('/api/store/server6', params),
  getServer7: (params?: { search?: string; limit?: number }) =>
    api.get<Server3StockResponse>('/api/store/server7', params),
  getServer5: (params?: { page?: number; limit?: number; platform?: string; category?: string; search?: string; sort?: string; min_price?: number; max_price?: number }) =>
    api.get<Server5StockResponse>('/api/store/server5', params),
  getServer5Categories: () =>
    api.get<Server5CategoriesResponse>('/api/store/server5/categories'),
  getPinned: (server?: number) =>
    api.get<PinnedServicesResponse>('/api/store/pinned', server ? { server } : undefined),
};

export interface OrderTrackResult {
  success: boolean;
  order?: {
    id: string | number;
    order_ref?: string;
    server?: string | number;
    service_name?: string;
    country?: string;
    phone?: string;
    otp?: string | null;
    status?: string;
    price?: number;
    refunded?: boolean | number;
    refund_amount?: number;
    twofa?: string;
    download_url?: string;
    source?: string;
    date?: string;
    created_at?: string;
    link?: string;
    quantity?: number;
    [key: string]: unknown;
  };
  error?: string;
}

/**
 * Order Execution & Fulfillment
 */
export const orderApi = {
  buy: (payload: BuyPayload) => api.post<BuyResponse>('/api/buy', payload),
  trackOrder: (orderRef: string) =>
    api.get<OrderTrackResult>(`/api/orders/track/${encodeURIComponent(orderRef.trim())}`),
};

/**
 * Active OTP Polling & Cancellation
 */
export const otpApi = {
  getStatus: (phoneOrOrderId: string) =>
    api.get<OtpStatusResponse>('/api/otp/status', {
      phone: phoneOrOrderId,
      order_id: phoneOrOrderId,
    }),
  cancel: (phoneOrOrderId: string) =>
    api.post<OtpCancelResponse>('/api/otp/cancel', { phone: phoneOrOrderId }),
  getActiveNumbers: () =>
    api.get<ActiveNumbersResponse>('/api/user/active-numbers'),
  archive: (orderIdOrPhone: string) =>
    api.post<{ success: boolean; message?: string }>('/api/otp/archive', { order_id: orderIdOrPhone }),
  logoutServer2: (orderIdOrPhone: string) =>
    api.post<Server2LogoutResponse>('/api/server2/logout', { order_id: orderIdOrPhone }),
  requestNextSms: (orderIdOrPhone: string) =>
    api.post<{ success: boolean; order_id?: string; phone?: string; status?: string; message?: string; error?: string }>(
      '/api/otp/next-sms',
      { order_id: orderIdOrPhone }
    ),
  regetNumber: (orderIdOrPhone: string) =>
    api.post<{ success: boolean; order_id?: string; phone?: string; charged?: number; new_balance?: number; new_promo_balance?: number; error?: string }>(
      '/api/otp/reget',
      { order_id: orderIdOrPhone }
    ),
};

/**
 * Downloads & Media Streaming
 */
export const downloadApi = {
  getSessionDownloadUrl: (phone: string): string => {
    const cleanPhone = encodeURIComponent(phone.replace('+', ''));
    return resolveApiUrl(`/api/session/download/${cleanPhone}`);
  },
  getBulkZipDownloadUrl: (orderId: string): string => {
    const cleanOrderId = encodeURIComponent(orderId);
    return resolveApiUrl(`/api/session/download_zip/${cleanOrderId}`);
  },
  /**
   * Universal session & bulk archive downloader.
   * Mints a short-lived, single-use download ticket via authenticated POST headers
   * so user JWTs and Telegram initData are never placed into URL query parameters.
   */
  triggerDownload: async (url: string, filename: string): Promise<boolean> => {
    if (!url) return false;

    // 1. Resolve to full backend URL
    let fullUrl = resolveApiUrl(url);

    // 2. Mint a short-lived single-use download ticket via authenticated POST headers
    try {
      const ticketRes = await api.post<{ success: boolean; ticket?: string }>(
        '/api/session/download-ticket',
        { url }
      );
      if (!ticketRes?.ticket) {
        console.warn('[downloadApi] Download ticket missing in response');
        return false;
      }
      const urlObj = new URL(fullUrl, window.location.origin);
      urlObj.searchParams.set('ticket', ticketRes.ticket);
      fullUrl = urlObj.toString();
    } catch (err) {
      console.warn('[downloadApi] Failed to mint download ticket:', err);
      return false;
    }

    // 3. Telegram WebApp: Use official openLink SDK method
    // In Telegram's embedded WebView, <a download> is suppressed. openLink opens Chrome/Safari
    // which immediately downloads the session/.zip file cleanly to user device storage.
    const tgWebApp = (window as unknown as {
      Telegram?: {
        WebApp?: {
          openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
        };
      };
    })?.Telegram?.WebApp;

    if (typeof tgWebApp?.openLink === 'function') {
      try {
        tgWebApp.openLink(fullUrl, { try_instant_view: false });
        return true;
      } catch (err) {
        console.warn('[downloadApi] Telegram openLink error, trying browser fallback:', err);
      }
    }

    // 4. Standalone Web: Use <a download> directly (avoids async window.open popup blockers)
    try {
      const link = document.createElement('a');
      link.href = fullUrl;
      link.download = filename || 'download';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch {
      // 5. Absolute browser location redirection fallback
      window.location.href = fullUrl;
      return true;
    }
  },
};

/**
 * P2P Financial Transfers
 */
export const transferApi = {
  transfer: (payload: TransferPayload) => api.post<TransferResponse>('/api/transfer', payload),
};

/**
 * Deposit Gateways
 */
export const depositApi = {
  createFamPay: (amount: number) =>
    api.post<FamPayDepositResponse>('/api/deposit/fampay', { amount }),
  checkFamPay: (ref: string) =>
    api.get<FamPayCheckResponse>('/api/deposit/fampay/check', { ref }),
  getManualMethods: () =>
    api.get<ManualMethodsResponse>('/api/deposit/manual/methods'),
  submitManual: (
    methodId: number | string,
    utr: string,
    amount: number,
    extra?: { order_reference?: string; method_type?: string }
  ) =>
    api.post<ManualDepositSubmitResponse>('/api/deposit/manual/submit', {
      method_id: methodId,
      utr,
      amount,
      ...(extra?.order_reference ? { order_reference: extra.order_reference } : {}),
      ...(extra?.method_type ? { method_type: extra.method_type } : {}),
    }),
  getManualStatus: (depositId: number) =>
    api.get<ManualDepositStatusResponse>('/api/deposit/manual/status', {
      deposit_id: depositId,
    }),
  cancelManualVerify: (depositId: number) =>
    api.post<ManualDepositCancelResponse>('/api/deposit/manual/cancel-verify', {
      deposit_id: depositId,
    }),
  submitUpiDirectScreenshot: (amount: number, file: File, method_label?: string) => {
    const formData = new FormData();
    formData.append('amount', String(amount));
    formData.append('screenshot', file, file.name);
    if (method_label) {
      formData.append('method_label', method_label);
    }
    return apiRequest<UpiDirectScreenshotResponse>('/api/deposit/upi-direct/screenshot', {
      method: 'POST',
      body: formData,
    });
  },
  startUpiDirectBotHandoff: (amount: number, method_label?: string) =>
    api.post<UpiDirectBotHandoffResponse>('/api/deposit/upi-direct/bot-handoff', {
      amount,
      ...(method_label ? { method_label } : {}),
    }),
  createBscInvoice: (amount: number) =>
    api.post<BscInvoiceResponse>('/api/deposit/bsc/create', { amount }),
  checkBscStatus: (invoice_id: string) =>
    api.get<BscInvoiceResponse>('/api/deposit/bsc/status', { invoice_id }),
  manualVerifyBsc: (invoice_id: string) =>
    api.post<BscInvoiceResponse>('/api/deposit/bsc/verify', { invoice_id }),
  cancelBscInvoice: (invoice_id: string) =>
    api.post<BscInvoiceResponse>('/api/deposit/bsc/cancel', { invoice_id }),
};

/**
 * Reseller Margin Engine
 */
export const resellerApi = {
  getStats: () => api.get<BackendResellerPayload>('/api/reseller'),
  setMargin: (margin: number, servers?: number[]) =>
    api.post<ResellerSetMarginResponse>('/api/reseller/set_margin', { margin, servers }),
};

/**
 * Website Notification Broadcasts & Browser Web Push
 */
export interface WebsiteBroadcastRecord {
  id: number;
  title: string;
  message: string;
  priority: 'normal' | 'info' | 'important' | 'offer' | string;
  max_popup_views: number;
  retention_hours: number;
  created_at: string;
  expires_at: string;
}

export interface NotificationItem {
  id: number | string;
  kind?: 'notification' | 'broadcast' | string;
  type?: 'order' | 'wallet' | 'deposit' | 'refund' | 'support' | 'security' | 'system' | 'offer' | 'important' | string;
  title: string;
  message: string;
  priority?: string;
  meta?: Record<string, unknown> | null;
  is_read: boolean;
  created_at: string;
  expires_at?: string;
}

export interface NotificationsResponse {
  success: boolean;
  notifications: NotificationItem[];
  unread_count: number;
  error?: string;
}

export const notificationsApi = {
  list: (limit?: number) =>
    api.get<NotificationsResponse>('/api/notifications', limit ? { limit } : undefined),
  markRead: (id: number | string, kind?: 'notification' | 'broadcast' | string) =>
    api.post<{ success: boolean; unread_count?: number; error?: string }>(
      `/api/notifications/${encodeURIComponent(String(id))}/read`,
      kind ? { kind } : {}
    ),
  markAllRead: () =>
    api.post<{ success: boolean; unread_count?: number; error?: string }>(
      '/api/notifications/read-all',
      {}
    ),
};

export const webBroadcastApi = {
  getActive: () =>
    api.get<{ success: boolean; broadcasts: WebsiteBroadcastRecord[]; error?: string }>(
      '/api/web/broadcasts/active'
    ),
  getVapidPublicKey: () =>
    api.get<{ success: boolean; enabled: boolean; public_key: string }>(
      '/api/web/push/vapid-public-key'
    ),
  subscribePush: (subscription: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
  }) =>
    api.post<{ success: boolean; error?: string }>('/api/web/push/subscribe', subscription),
  unsubscribePush: (endpoint: string) =>
    api.post<{ success: boolean; removed?: boolean }>('/api/web/push/unsubscribe', { endpoint }),
};

/**
 * Activity History
 */
export const historyApi = {
  getHistory: (scope?: 'personal' | 'api' | 'all') =>
    api.get<HistoryResponse>(scope ? `/api/history?scope=${scope}` : '/api/history'),
};

/**
 * Support Tickets & Chat
 */
export const supportApi = {
  listTickets: () =>
    api.get<{
      success: boolean;
      tickets: import('../types').SupportTicket[];
      email_connected?: boolean;
      connected_email?: string | null;
      unread_count?: number;
      error?: string;
    }>('/api/support/tickets'),
  getTicket: (ticketId: number) =>
    api.get<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      error?: string;
    }>(`/api/support/tickets/${ticketId}`),
  createTicket: (payload: {
    subject: string;
    message: string;
    category: 'order' | 'deposit' | 'general';
    order_id?: string | null;
    screenshot?: File | null;
  }) => {
    if (payload.screenshot) {
      const fd = new FormData();
      fd.append('subject', payload.subject);
      fd.append('message', payload.message);
      fd.append('category', payload.category);
      if (payload.order_id) fd.append('order_id', payload.order_id);
      fd.append('screenshot', payload.screenshot);
      return apiRequest<{
        success: boolean;
        ticket?: import('../types').SupportTicket;
        messages?: import('../types').SupportMessage[];
        code?: string;
        error?: string;
      }>('/api/support/tickets', { method: 'POST', body: fd });
    }
    return api.post<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      code?: string;
      error?: string;
    }>('/api/support/tickets', {
      subject: payload.subject,
      message: payload.message,
      category: payload.category,
      order_id: payload.order_id || undefined,
    });
  },
  replyTicket: (ticketId: number, payload: { message: string; screenshot?: File | null }) => {
    if (payload.screenshot) {
      const fd = new FormData();
      fd.append('message', payload.message);
      fd.append('screenshot', payload.screenshot);
      return apiRequest<{
        success: boolean;
        ticket?: import('../types').SupportTicket;
        messages?: import('../types').SupportMessage[];
        error?: string;
      }>(`/api/support/tickets/${ticketId}/messages`, { method: 'POST', body: fd });
    }
    return api.post<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      error?: string;
    }>(`/api/support/tickets/${ticketId}/messages`, { message: payload.message });
  },
  closeTicket: (ticketId: number, status: 'closed' | 'resolved' = 'closed') =>
    api.post<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      error?: string;
    }>(`/api/support/tickets/${ticketId}/close`, { status }),
  reopenTicket: (ticketId: number) =>
    api.post<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      message?: string;
      error?: string;
    }>(`/api/support/tickets/${ticketId}/reopen`, {}),
  botHandoff: (ticketId: number) =>
    api.post<{
      success: boolean;
      ticket_id?: number;
      bot_url?: string | null;
      message?: string;
      error?: string;
    }>(`/api/support/tickets/${ticketId}/bot-handoff`, {}),
  fetchAttachmentBlobUrl: async (attachmentUrl: string): Promise<string> => {
    const url = resolveApiUrl(attachmentUrl);
    const headers = new Headers();
    const initData = getTelegramInitData();
    const adminToken = getAdminToken();
    const webToken = getWebUserToken();
    if (initData) headers.set('X-Telegram-Init-Data', initData);
    if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
    else if (webToken) headers.set('Authorization', `Bearer ${webToken}`);
    const resp = await fetch(url, { headers });
    if (!resp.ok) {
      throw new Error(`Could not load screenshot (${resp.status})`);
    }
    const blob = await resp.blob();
    return window.URL.createObjectURL(blob);
  },
};

/**
 * Developer API Key Management
 */
export const developerApi = {
  listKeys: () =>
    api.get<{ success: boolean; keys: import('../types').DeveloperApiKey[]; error?: string }>(
      '/api/developer/keys'
    ),
  createKey: (payload: { name?: string; ip_allowlist?: string; webhook_url?: string }) =>
    api.post<{
      success: boolean;
      key?: import('../types').DeveloperApiKey;
      raw_key?: string;
      webhook_secret?: string;
      error?: string;
    }>('/api/developer/keys', payload),
  updateKey: (
    keyId: number,
    payload: { name?: string; ip_allowlist?: string; webhook_url?: string }
  ) =>
    apiRequest<{
      success: boolean;
      key?: import('../types').DeveloperApiKey;
      webhook_secret?: string;
      error?: string;
    }>(`/api/developer/keys/${keyId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  rotateKey: (keyId: number) =>
    api.post<{
      success: boolean;
      key?: import('../types').DeveloperApiKey;
      raw_key?: string;
      error?: string;
    }>(`/api/developer/keys/${keyId}/rotate`, {}),
  rotateWebhookSecret: (keyId: number) =>
    api.post<{
      success: boolean;
      key?: import('../types').DeveloperApiKey;
      webhook_secret?: string;
      error?: string;
    }>(`/api/developer/keys/${keyId}/webhook-secret/rotate`, {}),
  revokeKey: (keyId: number) =>
    apiRequest<{ success: boolean; error?: string }>(`/api/developer/keys/${keyId}`, {
      method: 'DELETE',
    }),
};
