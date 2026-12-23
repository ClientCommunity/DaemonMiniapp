/**
 * Comprehensive Admin REST API Client.
 * Implements typed methods for all 7 administrative dashboard tabs and RBAC routes:
 * 1. Overview & Stats (/api/admin/stats, /api/admin/stats/providers, /api/admin/overview)
 * 2. Servers 1-7 Management (/api/admin/server1/*, /api/admin/stock/*, /api/admin/servers/*, /api/admin/server5/*)
 * 3. Payments & Gateways (/api/admin/deposits/*, /api/admin/fampay/*, /api/admin/custom-payments/*, /api/admin/settings/min-deposit)
 * 4. User & Wallet Management (/api/admin/users/search, /api/admin/users/balance, /api/admin/users/ban)
 * 5. Marketing & System Settings (/api/admin/reseller/*, /api/admin/promo-codes/*, /api/admin/system/*, /api/admin/settings)
 */
import {
  api,
  apiRequest,
  downloadFile,
  resolveApiUrl,
  getTelegramInitData,
  getAdminToken,
} from './client';

import { PinnedServiceItem } from './endpoints';

// ==============================================================================
// TYPE DEFINITIONS
// ==============================================================================

export interface DatabaseStats {
  success: boolean;
  filename: string;
  size_bytes: number;
  size_mb: number;
  estimated_zip_mb: number;
  counts: Record<string, number>;
  error?: string;
}


export interface AdminPermissions {
  p_add_stock?: number;
  p_manage_stock?: number;
  p_stats?: number;
  p_bal?: number;
  p_settings?: number;
  [key: string]: number | undefined;
}

export interface AdminLoginResponse {
  success: boolean;
  token?: string;
  expires_in?: number;
  user_id?: number;
  permissions?: AdminPermissions;
  error?: string;
}

export interface AdminMeResponse {
  success: boolean;
  user_id?: number;
  is_admin: boolean;
  permissions?: AdminPermissions;
  error?: string;
}

export interface AdminOverviewStats {
  users_count: number;
  total_balance: number;
  total_promo_balance: number;
  total_sales_balance?: number;
  total_deposited_inr: number;
  successful_deposits_count: number;
  total_orders_count: number;
  total_orders_revenue_inr: number;
  pending_deposits: number;
  stock_good_count: number;
  stock_cheap_count: number;
  stock_total_count: number;
  [key: string]: unknown;
}

export interface ProviderBalances {
  lzt_balance?: number | string;
  dgotp_balance?: number | string;
  temporasms_balance?: number | string;
  smm_balance?: number | string;
  [key: string]: unknown;
}

export interface Server1Settings {
  status: 'on' | 'off';
  has_token: boolean;
  global_markup: number;
  country_markups: Record<string, number>;
  [key: string]: unknown;
}

export interface Server2StockItemAdmin {
  phone: string;
  country_name: string;
  country_icon?: string;
  account_year: number;
  quality_tier: 'good' | 'cheap';
  price: number;
  twofa?: string;
  available?: number;
  created_at?: string;
  seller_id?: number;
}

export interface Server2UploadPayload {
  quality_tier: 'good' | 'cheap';
  country?: string;
  year?: number;
  price?: number;
  country_icon?: string;
  items: Array<{
    phone: string;
    session_data?: string;
    twofa?: string;
    [key: string]: unknown;
  }>;
}

export interface Server2SingleAddPayload {
  phone: string;
  country_name?: string;
  country_icon?: string;
  quality_tier: 'good' | 'cheap';
  account_year?: number;
  price?: number;
  session_file?: string;
  twofa?: string;
}

export interface ManagedServerConfig {
  server_no: number;
  name: string;
  enabled: boolean;
  api_url?: string;
  api_key?: string;
  has_api_key?: boolean;
  percent_markup?: number;
  fixed_markup?: number;
  minimum_price?: number;
  [key: string]: unknown;
}

export interface SmmProvider {
  id: number;
  name: string;
  api_url: string;
  api_key: string;
  percent_markup: number;
  currency: string;
  exchange_rate?: number;
  enabled: number;
}

export interface ExchangeRatesData {
  usdt_rate: number;
  rub_inr_rate: number;
  smm_providers?: SmmProvider[];
}

export interface SmmCategory {
  id: number;
  name: string;
  platform: string;
  icon?: string;
  enabled: number | boolean;
  visible?: number;
  display_name?: string;
  provider_id?: number;
  provider_name?: string;
  services_count?: number;
}

export interface SmmServiceAdmin {
  id: number;
  category_id: number;
  provider_id: number;
  name: string;
  min_quantity: number;
  max_quantity: number;
  rate_per_1k: number;
  enabled: number;
}

export interface SmmOrder {
  id: number;
  user_id: number;
  service_id: number;
  service_name?: string;
  target_link: string;
  quantity: number;
  charge: number;
  status: string;
  created_at: string;
}

export interface PendingDeposit {
  deposit_id: number;
  id?: number;
  user_id: number;
  username?: string;
  user_name?: string | null;
  user_email?: string | null;
  amount: number;
  method: string;
  method_name?: string;
  utr: string;
  proof_type?: string;
  has_proof_image?: boolean;
  status: string;
  created_at: string;
  date?: string;
  notes?: string;
}

export interface FampayGateway {
  id: number;
  name: string;
  upi_id: string;
  payment_name: string;
  min_deposit: number;
  max_deposit: number;
  gmail?: string;
  app_password?: string;
  enabled: number;
}

export interface CustomPayment {
  id: number;
  name: string;
  caption: string;
  qr_file_id?: string;
  enabled?: number;
}

export interface AdminUsersSummary {
  total_users: number;
  telegram_users: number;
  website_users: number;
  linked_users: number;
  total_web_accessible: number;
  banned_users: number;
}

export interface AdminUserOrderRecord {
  id: number | string;
  country?: string;
  year?: number | string;
  price?: number;
  phone?: string;
  otp?: string | null;
  server?: string;
  date?: string;
  refunded?: number | boolean;
  refund_amount?: number;
  reason?: string;
  updated_at?: string;
}

export interface AdminUserDepositRecord {
  id: number | string;
  amount: number;
  method_name?: string;
  status?: string;
  date?: string;
}

export interface AdminUserServerBreakdown {
  total_orders: number;
  total_spent: number;
  server1_2?: { orders: number; spent: number };
  server3?: { orders: number; spent: number };
  server4?: { orders: number; spent: number };
  server6?: { orders: number; spent: number };
  server7?: { orders: number; spent: number };
  server5?: { orders: number; spent: number };
}

export interface AdminUserInfo {
  user_id: number;
  account_type?: 'website' | 'telegram' | 'linked';
  linked_telegram_id?: number | null;
  linked_web_id?: number | null;
  name?: string;
  username?: string;
  first_name?: string;
  email?: string;
  whatsapp_number?: string;
  auth_provider?: string;
  is_verified?: boolean;
  balance: number;
  promo_balance: number;
  transferable_balance: number;
  sales_balance: number;
  total_deposited: number;
  total_orders?: number;
  total_spent?: number;
  server_breakdown?: AdminUserServerBreakdown;
  banned: number | boolean;
  joined_date?: string;
  pref_curr?: string;
  orders?: AdminUserOrderRecord[];
  deposits?: AdminUserDepositRecord[];
}

export interface AdjustBalancePayload {
  user_id: number;
  amount: number;
  type: 'credit' | 'debit';
  is_promo?: boolean;
  reason?: string;
}

export interface ResellerSettings {
  min_margin: number;
  max_margin: number;
  status: 'on' | 'off';
}

export interface PromoCodeItem {
  code: string;
  value: number;
  max_uses: number;
  used_count: number;
  created_at?: string;
  active: number;
}

export interface PromoCodeCreatePayload {
  code: string;
  value: number;
  max_uses?: number;
}

// ==============================================================================
// ADMIN API CLIENT IMPLEMENTATION
// ==============================================================================

export interface AdminOrderTrackRecord {
  id: number | string;
  order_ref?: string;
  user_id?: number;
  email?: string | null;
  name?: string | null;
  username?: string | null;
  source?: string | null;
  server?: string | number | null;
  country?: string | null;
  service_name?: string | null;
  phone?: string | null;
  otp?: string | null;
  status?: string | null;
  price?: number | null;
  refunded?: number | boolean | null;
  refund_amount?: number | null;
  date?: string | null;
  created_at?: string | null;
  [key: string]: unknown;
}

export const adminApi = {
  // --- Authentication & Gatekeeping ---

  /**
   * Challenge the admin secret passphrase and acquire a signed session JWT.
   */
  login: async (secret: string): Promise<AdminLoginResponse> => {
    return api.post<AdminLoginResponse>('/api/admin/login', {
      secret,
      passphrase: secret,
    });
  },

  /**
   * Verify session token and retrieve current admin profile and permissions.
   */
  getAdminMe: async (): Promise<AdminMeResponse> => {
    return api.get<AdminMeResponse>('/api/admin/me');
  },

  // --- Tab 1: Overview & Analytics ---

  /**
   * Retrieve high-level system analytics, revenue, and inventory stats.
   */
  getOverview: async (): Promise<{ success: boolean; stats: AdminOverviewStats }> => {
    return api.get<{ success: boolean; stats: AdminOverviewStats }>('/api/admin/overview');
  },

  /**
   * Alias for getOverview.
   */
  getStats: async (): Promise<{ success: boolean; stats: AdminOverviewStats }> => {
    return api.get<{ success: boolean; stats: AdminOverviewStats }>('/api/admin/stats');
  },

  /**
   * Retrieve upstream provider API balances (LZT, DGOTP, TemporaSMS, SMM).
   */
  getProviderBalances: async (): Promise<{ success: boolean; provider_balances: ProviderBalances }> => {
    return api.get<{ success: boolean; provider_balances: ProviderBalances }>('/api/admin/stats/providers');
  },

  // --- Tab 2: Server 1 Management (LZT Accounts) ---

  getServer1Settings: async (): Promise<{ success: boolean; settings: Server1Settings }> => {
    return api.get<{ success: boolean; settings: Server1Settings }>('/api/admin/server1/config');
  },

  updateServer1Markup: async (
    country: string,
    markup: number
  ): Promise<{ success: boolean; country?: string; markup?: number }> => {
    return api.post('/api/admin/server1/markup', {
      country,
      markup_percent: markup,
    });
  },

  updateServer1GlobalMarkup: async (
    globalMarkup: number
  ): Promise<{ success: boolean; global_markup: number }> => {
    return api.post('/api/admin/server1/markup', {
      global_markup: globalMarkup,
    });
  },

  toggleServer1: async (
    status?: 'on' | 'off'
  ): Promise<{ success: boolean; status: string }> => {
    return api.post('/api/admin/server1/toggle', { status });
  },

  setServer1Token: async (
    token: string
  ): Promise<{ success: boolean; has_token: boolean }> => {
    return api.post('/api/admin/server1/token', { token });
  },

  // --- Tab 2: Server 2 Management (Fresh Sessions) ---

  getServer2Stock: async (params?: {
    tier?: 'good' | 'cheap';
    limit?: number;
  }): Promise<{ success: boolean; items: Server2StockItemAdmin[] }> => {
    return api.get<{ success: boolean; items: Server2StockItemAdmin[] }>(
      '/api/admin/stock/manage',
      params
    );
  },

  uploadServer2Stock: async (
    payload: Server2UploadPayload
  ): Promise<{ success: boolean; added?: number; total?: number; error?: string }> => {
    return api.post('/api/admin/stock/bulk-upload', payload);
  },

  addServer2StockSingle: async (
    payload: Server2SingleAddPayload
  ): Promise<{ success: boolean; phone?: string; error?: string }> => {
    return api.post('/api/admin/stock/add', payload);
  },

  deleteServer2Stock: async (
    phone: string
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    return api.delete('/api/admin/stock/manage', { phone }, { phone });
  },

  updateStockPrice: async (
    payload: { phone?: string; country?: string; year?: string | number; price: number; update_existing?: boolean }
  ): Promise<{ success: boolean; error?: string }> => {
    return api.post('/api/admin/stock/price', payload);
  },

  moveServer2StockTier: async (payload: {
    from_tier: 'cheap' | 'good';
    to_tier: 'good' | 'cheap';
    new_price?: number | null;
  }): Promise<{ success: boolean; moved_count?: number; error?: string }> => {
    return api.post('/api/admin/stock/move-tier', payload);
  },

  // --- Tab 2: Servers 3 & 4 Management (Virtual OTP Numbers) ---

  getServersConfig: async (): Promise<{ success: boolean; servers: ManagedServerConfig[] }> => {
    return api.get<{ success: boolean; servers: ManagedServerConfig[] }>('/api/admin/servers/managed');
  },

  getServerConfig: async (
    serverNo: number
  ): Promise<{ success: boolean; config: ManagedServerConfig }> => {
    return api.get<{ success: boolean; config: ManagedServerConfig }>(`/api/admin/servers/${serverNo}/config`);
  },

  updateServerConfig: async (
    serverNo: number,
    config: Record<string, unknown>
  ): Promise<{ success: boolean; message?: string }> => {
    return api.post(`/api/admin/servers/${serverNo}/config`, config);
  },

  toggleServer: async (
    serverNo: number,
    enabled: boolean
  ): Promise<{ success: boolean; server_no: number; enabled: boolean }> => {
    return api.post(`/api/admin/servers/${serverNo}/toggle`, { enabled });
  },

  syncServer: async (
    serverNo: number
  ): Promise<{ success: boolean; server_no: number; message: string }> => {
    return api.post(`/api/admin/servers/${serverNo}/sync`);
  },

  getServer3Services: async (
    limit: number = 100
  ): Promise<{ success: boolean; services: unknown[] }> => {
    return api.get('/api/admin/server3/services', { limit });
  },

  toggleServer3Service: async (
    serviceCode: string,
    serverCode?: string
  ): Promise<{ success: boolean; service_code: string; enabled: boolean }> => {
    return api.post('/api/admin/server3/services/toggle', {
      service_code: serviceCode,
      server_code: serverCode,
    });
  },

  getServer4Services: async (
    limit: number = 100
  ): Promise<{ success: boolean; services: unknown[] }> => {
    return api.get('/api/admin/server4/services', { limit });
  },

  toggleServer4Service: async (
    operatorCode: string,
    serviceCode: string
  ): Promise<{ success: boolean; operator_code: string; service_code: string; enabled: boolean }> => {
    return api.post('/api/admin/server4/services/toggle', {
      operator_code: operatorCode,
      service_code: serviceCode,
    });
  },

  getServer6Services: async (
    limit: number = 100
  ): Promise<{ success: boolean; services: unknown[] }> => {
    return api.get('/api/admin/server6/services', { limit });
  },

  toggleServer6Service: async (
    serviceCode: string,
    serverCode?: string
  ): Promise<{ success: boolean; service_code: string; enabled: boolean }> => {
    return api.post('/api/admin/server6/services/toggle', {
      service_code: serviceCode,
      server_code: serverCode,
    });
  },

  getServer7Services: async (
    limit: number = 100
  ): Promise<{ success: boolean; services: unknown[] }> => {
    return api.get('/api/admin/server7/services', { limit });
  },

  toggleServer7Service: async (
    serviceCode: string,
    serverCode?: string
  ): Promise<{ success: boolean; service_code: string; enabled: boolean }> => {
    return api.post('/api/admin/server7/services/toggle', {
      service_code: serviceCode,
      server_code: serverCode,
    });
  },

  getExchangeRates: async (): Promise<{ success: boolean; rates: ExchangeRatesData }> => {
    return api.get<{ success: boolean; rates: ExchangeRatesData }>('/api/admin/exchange-rates');
  },

  updateExchangeRates: async (payload: {
    usdt_rate?: number;
    rub_inr_rate?: number;
    smm_provider_id?: number;
    smm_exchange_rate?: number;
  }): Promise<{ success: boolean; message?: string }> => {
    return api.post('/api/admin/exchange-rates', payload);
  },

  // --- Tab 2: Server 5 Management (SMM Services) ---

  getSmmOverview: async (): Promise<{ success: boolean; overview: unknown }> => {
    return api.get('/api/admin/server5/overview');
  },

  toggleSmmMaster: async (
    enabled: boolean
  ): Promise<{ success: boolean; enabled: boolean }> => {
    return api.post('/api/admin/server5/toggle', { enabled });
  },

  getSmmProviders: async (): Promise<{ success: boolean; providers: SmmProvider[] }> => {
    return api.get<{ success: boolean; providers: SmmProvider[] }>('/api/admin/server5/providers');
  },

  addSmmProvider: async (provider: {
    name: string;
    api_url: string;
    api_key: string;
    percent_markup?: number;
    currency?: string;
  }): Promise<{ success: boolean; provider_id?: number }> => {
    return api.post('/api/admin/server5/providers', provider);
  },

  toggleSmmProvider: async (
    providerId: number
  ): Promise<{ success: boolean; provider_id: number; enabled: boolean }> => {
    return api.post(`/api/admin/server5/providers/${providerId}/toggle`);
  },

  updateSmmProvider: async (
    providerId: number,
    data: { percent_markup?: number; exchange_rate?: number; name?: string; api_url?: string; api_key?: string }
  ): Promise<{ success: boolean; message?: string }> => {
    return api.post(`/api/admin/server5/providers/${providerId}`, data);
  },

  deleteSmmProvider: async (
    providerId: number
  ): Promise<{ success: boolean; message?: string }> => {
    return api.delete(`/api/admin/server5/providers/${providerId}`);
  },

  getSmmCategories: async (): Promise<{ success: boolean; categories: SmmCategory[] }> => {
    return api.get<{ success: boolean; categories: SmmCategory[] }>('/api/admin/server5/categories');
  },

  toggleSmmCategory: async (
    categoryId: number
  ): Promise<{ success: boolean; category_id: number; enabled: boolean }> => {
    return api.post(`/api/admin/server5/categories/${categoryId}/toggle`);
  },

  getSmmServices: async (params?: {
    category_id?: number;
    limit?: number;
  }): Promise<{ success: boolean; services: SmmServiceAdmin[] }> => {
    return api.get<{ success: boolean; services: SmmServiceAdmin[] }>('/api/admin/server5/services', params);
  },

  toggleSmmService: async (
    serviceId: number
  ): Promise<{ success: boolean; service_id: number; enabled: boolean }> => {
    return api.post(`/api/admin/server5/services/${serviceId}/toggle`);
  },

  getSmmOrders: async (
    limit: number = 50
  ): Promise<{ success: boolean; orders: SmmOrder[] }> => {
    return api.get<{ success: boolean; orders: SmmOrder[] }>('/api/admin/server5/orders', { limit });
  },

  // --- Tab 3: Payments & Deposit Hub ---

  getPendingDeposits: async (): Promise<{ success: boolean; deposits: PendingDeposit[] }> => {
    return api.get<{ success: boolean; deposits: PendingDeposit[] }>('/api/admin/deposits/pending');
  },

  depositAction: async (
    depositId: number,
    action: 'approve' | 'reject',
    rejectionReason?: string
  ): Promise<{ success: boolean; message?: string; deposit_id?: number }> => {
    if (action === 'approve') {
      return api.post('/api/admin/deposits/approve', { deposit_id: depositId });
    }
    return api.post('/api/admin/deposits/reject', {
      deposit_id: depositId,
      rejection_reason: rejectionReason,
    });
  },

  approveDeposit: async (
    depositId: number,
    amount?: number
  ): Promise<{ success: boolean; message?: string; deposit_id?: number }> => {
    return api.post('/api/admin/deposits/approve', { deposit_id: depositId, amount });
  },

  rejectDeposit: async (
    depositId: number,
    rejectionReason?: string
  ): Promise<{ success: boolean; message?: string; deposit_id?: number }> => {
    return api.post('/api/admin/deposits/reject', {
      deposit_id: depositId,
      rejection_reason: rejectionReason,
    });
  },

  fetchDepositProofBlobUrl: async (depositId: number): Promise<string> => {
    const url = resolveApiUrl(`/api/admin/deposits/${depositId}/proof`);
    const headers = new Headers();
    const initData = getTelegramInitData();
    const adminToken = getAdminToken();
    if (initData) {
      headers.set('X-Telegram-Init-Data', initData);
    }
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
    const resp = await fetch(url, { headers });
    if (!resp.ok) {
      throw new Error(`Could not load proof image (${resp.status})`);
    }
    const blob = await resp.blob();
    return window.URL.createObjectURL(blob);
  },

  getFampayGateways: async (): Promise<{ success: boolean; gateways: FampayGateway[] }> => {
    return api.get<{ success: boolean; gateways: FampayGateway[] }>('/api/admin/fampay/gateways');
  },

  createFampayGateway: async (
    data: Partial<FampayGateway>
  ): Promise<{ success: boolean; gateway?: FampayGateway }> => {
    return api.post('/api/admin/fampay/gateways', data);
  },

  updateFampayGateway: async (
    id: number,
    data: Partial<FampayGateway>
  ): Promise<{ success: boolean; gateway?: FampayGateway }> => {
    return api.put(`/api/admin/fampay/gateways/${id}`, data);
  },

  toggleFampayGateway: async (
    id: number
  ): Promise<{ success: boolean; gateway_id: number; enabled: boolean }> => {
    return api.post(`/api/admin/fampay/gateways/${id}/toggle`);
  },

  deleteFampayGateway: async (
    id: number
  ): Promise<{ success: boolean; message?: string }> => {
    return api.delete(`/api/admin/fampay/gateways/${id}`);
  },

  getCustomPayments: async (): Promise<{ success: boolean; payments: CustomPayment[] }> => {
    return api.get<{ success: boolean; payments: CustomPayment[] }>('/api/admin/custom-payments');
  },

  createCustomPayment: async (data: {
    name: string;
    caption?: string;
    qr_file_id?: string;
  }): Promise<{ success: boolean; payment?: CustomPayment }> => {
    return api.post('/api/admin/custom-payments', data);
  },

  updateCustomPayment: async (
    id: number,
    data: Partial<CustomPayment>
  ): Promise<{ success: boolean; payment?: CustomPayment }> => {
    return api.put(`/api/admin/custom-payments/${id}`, data);
  },

  toggleCustomPayment: async (
    id: number
  ): Promise<{ success: boolean; message?: string }> => {
    return api.put(`/api/admin/custom-payments/${id}`, { toggle: true });
  },

  deleteCustomPayment: async (
    id: number
  ): Promise<{ success: boolean; message?: string }> => {
    return api.delete(`/api/admin/custom-payments/${id}`);
  },

  getMinDepositSettings: async (): Promise<{
    success: boolean;
    min_deposit: number;
    min_upi_dep: number;
    min_cw_dep: number;
    fampay_min_dep: number;
    usdt_inr_rate?: number;
    bsc_usdt_status?: string;
    bsc_usdt_bonus_status?: string;
    bsc_usdt_bonus_percent?: number;
  }> => {
    return api.get('/api/admin/settings/min-deposit');
  },

  updateMinDepositSettings: async (
    data: Record<string, number | string>
  ): Promise<{ success: boolean; min_deposit?: number }> => {
    return api.post('/api/admin/settings/min-deposit', data);
  },

  getBscWallet: async (): Promise<{
    success: boolean;
    address?: string;
    index?: number;
    balances?: {
      bnb?: { bnb?: string | number; wei?: string };
      usdt?: { amount?: string | number; raw?: string };
      usdc?: { amount?: string | number; raw?: string };
    };
    error?: string;
  }> => {
    return api.get('/api/admin/bsc/wallet');
  },

  withdrawBscUsdt: async (
    toAddress: string,
    amount: number
  ): Promise<{
    success: boolean;
    tx_hash?: string;
    chain?: string;
    token?: string;
    amount?: number;
    to_address?: string;
    error?: string;
  }> => {
    return api.post('/api/admin/bsc/withdraw', { to_address: toAddress, amount });
  },

  // --- Tab 4: User & Wallet Management ---

  getUsersSummary: async (): Promise<{
    success: boolean;
    summary?: AdminUsersSummary;
    error?: string;
  }> => {
    return api.get<{
      success: boolean;
      summary?: AdminUsersSummary;
      error?: string;
    }>('/api/admin/users/summary');
  },

  searchUser: async (
    query: string
  ): Promise<{
    success: boolean;
    user?: AdminUserInfo;
    orders?: AdminUserOrderRecord[];
    deposits?: AdminUserDepositRecord[];
    error?: string;
  }> => {
    return api.get<{
      success: boolean;
      user?: AdminUserInfo;
      orders?: AdminUserOrderRecord[];
      deposits?: AdminUserDepositRecord[];
      error?: string;
    }>('/api/admin/users/search', { query });
  },

  trackOrder: async (
    orderRef: string
  ): Promise<{
    success: boolean;
    order?: AdminOrderTrackRecord;
    error?: string;
  }> => {
    return api.get<{
      success: boolean;
      order?: AdminOrderTrackRecord;
      error?: string;
    }>(`/api/admin/orders/track/${encodeURIComponent(orderRef.trim())}`);
  },

  adjustUserBalance: async (
    payload: AdjustBalancePayload
  ): Promise<{
    success: boolean;
    user_id?: number;
    balance?: number;
    promo_balance?: number;
    transferable_balance?: number;
    sales_balance?: number;
    new_balance?: number;
    new_promo_balance?: number;
    deducted?: number;
    notified_channel?: 'telegram' | 'in_app';
    error?: string;
  }> => {
    return api.post('/api/admin/users/balance', payload);
  },

  banUser: async (
    userId: number,
    banned: boolean
  ): Promise<{ success: boolean; user_id: number; banned: boolean }> => {
    return api.post('/api/admin/users/ban', {
      user_id: userId,
      banned,
    });
  },

  // --- Tab 5: Marketing & Reseller Settings ---

  getResellerSettings: async (): Promise<{ success: boolean; settings: ResellerSettings }> => {
    return api.get<{ success: boolean; settings: ResellerSettings }>('/api/admin/reseller/settings');
  },

  updateResellerSettings: async (
    payload: Partial<ResellerSettings>
  ): Promise<{ success: boolean; settings?: ResellerSettings }> => {
    return api.post('/api/admin/reseller/settings', payload);
  },

  getPromoCodes: async (): Promise<{ success: boolean; promo_codes: PromoCodeItem[] }> => {
    return api.get<{ success: boolean; promo_codes: PromoCodeItem[] }>('/api/admin/promo-codes');
  },

  createPromoCode: async (
    payload: PromoCodeCreatePayload
  ): Promise<{ success: boolean; promo_code?: PromoCodeItem; error?: string }> => {
    return api.post('/api/admin/promo-codes', payload);
  },

  deactivatePromoCode: async (
    code: string
  ): Promise<{ success: boolean; message?: string }> => {
    return api.delete(`/api/admin/promo-codes/${encodeURIComponent(code)}`);
  },

  getForceJoinSettings: async (): Promise<{
    success: boolean;
    status: string;
    channels: string;
  }> => {
    return api.get('/api/admin/system/force-join');
  },

  updateForceJoinSettings: async (data: {
    status?: 'on' | 'off';
    channels?: string[];
  }): Promise<{ success: boolean; force_join_status: string }> => {
    return api.post('/api/admin/system/force-join', data);
  },

  getBotStatus: async (): Promise<{ success: boolean; bot_status: string }> => {
    return api.get<{ success: boolean; bot_status: string }>('/api/admin/system/bot-status');
  },

  toggleBotStatus: async (
    status?: string
  ): Promise<{ success: boolean; bot_status: string }> => {
    return api.post('/api/admin/system/bot-status', { status });
  },

  getSettings: async (): Promise<{ success: boolean; settings: Record<string, string | null> }> => {
    return api.get('/api/admin/settings');
  },

  updateSetting: async (
    key: string,
    value: string
  ): Promise<{ success: boolean; key: string; value: string }> => {
    return api.post('/api/admin/settings', { key, value });
  },

  getChannelsSettings: async (): Promise<{
    success: boolean;
    admin_log_channel_id: string;
    public_log_channel_id: string;
  }> => {
    return api.get('/api/admin/settings/channels');
  },

  updateChannelsSettings: async (data: {
    admin_log_channel_id?: string;
    public_log_channel_id?: string;
  }): Promise<{
    success: boolean;
    admin_log_channel_id: string;
    public_log_channel_id: string;
    message?: string;
  }> => {
    return api.post('/api/admin/settings/channels', data);
  },

  // --- Tab 6: Database Backup & System Snapshot ---

  getDatabaseStats: async (): Promise<DatabaseStats> => {
    return api.get<DatabaseStats>('/api/admin/database/stats');
  },

  downloadDatabaseBackup: async (): Promise<void> => {
    const filename = `otp_bot_backup_${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}.zip`;
    return downloadFile('/api/admin/database/backup', filename);
  },
  // --- Tab: Pinned Services Management & Broadcast ---

  getPinnedServices: async (serverNo?: number): Promise<{ success: boolean; pinned: PinnedServiceItem[] }> => {
    return api.get('/api/admin/pinned', serverNo ? { server: serverNo } : undefined);
  },

  addPinnedService: async (data: {
    server_no: number;
    service_id: string;
    service_name: string;
    category_name?: string;
    country_code?: string;
    country_name?: string;
    badge?: string;
    display_order?: number;
  }): Promise<{ success: boolean; item: PinnedServiceItem }> => {
    return api.post('/api/admin/pinned', data);
  },

  updatePinnedService: async (
    id: number,
    data: Partial<PinnedServiceItem>
  ): Promise<{ success: boolean }> => {
    return api.patch(`/api/admin/pinned/${id}`, data);
  },

  deletePinnedService: async (id: number): Promise<{ success: boolean }> => {
    return api.delete(`/api/admin/pinned/${id}`);
  },

  broadcastPinnedService: async (
    pinnedId: number,
    message?: string,
    buttonLabel?: string
  ): Promise<{ success: boolean; sent: number; failed: number; total_users: number }> => {
    return api.post('/api/admin/pinned/broadcast', {
      pinned_id: pinnedId,
      message,
      button_label: buttonLabel,
    });
  },

  // --- Tab 6: Dedicated Website Notification Broadcasts ---

  getWebsiteBroadcasts: async (): Promise<{
    success: boolean;
    broadcasts: AdminWebsiteBroadcastItem[];
    push_subscriber_count: number;
    push_ready: boolean;
    default_retention_hours: number;
    error?: string;
  }> => {
    return api.get('/api/admin/broadcasts');
  },

  publishWebsiteBroadcast: async (
    payload: PublishWebsiteBroadcastPayload
  ): Promise<{
    success: boolean;
    broadcast?: AdminWebsiteBroadcastItem;
    push_dispatched?: boolean;
    push_subscriber_count?: number;
    error?: string;
  }> => {
    return api.post('/api/admin/broadcasts', payload);
  },

  deleteWebsiteBroadcast: async (
    id: number
  ): Promise<{ success: boolean; deleted_id?: number; error?: string }> => {
    return api.delete(`/api/admin/broadcasts/${id}`);
  },

  updateBroadcastSettings: async (
    defaultRetentionHours: number
  ): Promise<{ success: boolean; default_retention_hours?: number; error?: string }> => {
    return api.post('/api/admin/broadcasts/settings', {
      default_retention_hours: defaultRetentionHours,
    });
  },
};

export interface AdminWebsiteBroadcastItem {
  id: number;
  title: string;
  message: string;
  priority: 'normal' | 'info' | 'important' | 'offer' | string;
  max_popup_views: number;
  retention_hours: number;
  expires_at: string;
  send_push: number;
  push_sent_count: number;
  push_failed_count: number;
  is_active: number;
  created_by: number;
  created_at: string;
}

export interface PublishWebsiteBroadcastPayload {
  title: string;
  message: string;
  priority: 'normal' | 'info' | 'important' | 'offer';
  max_popup_views: 1 | 2;
  retention_hours: number;
  send_push: boolean;
  save_as_default_retention?: boolean;
}

export const adminSupportApi = {
  listTickets: (status?: string) =>
    api.get<{ success: boolean; tickets: import('../types').SupportTicket[] }>(
      '/api/admin/support/tickets',
      status && status !== 'all' ? { status } : undefined
    ),
  getTicket: (ticketId: number) =>
    api.get<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      error?: string;
    }>(`/api/admin/support/tickets/${ticketId}`),
  replyTicket: (ticketId: number, message: string, status?: string, screenshot?: File | null) => {
    if (screenshot) {
      const fd = new FormData();
      if (message) fd.append('message', message);
      if (status) fd.append('status', status);
      fd.append('screenshot', screenshot);
      return apiRequest<{
        success: boolean;
        ticket?: import('../types').SupportTicket;
        messages?: import('../types').SupportMessage[];
        error?: string;
      }>(`/api/admin/support/tickets/${ticketId}/reply`, { method: 'POST', body: fd });
    }
    return api.post<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      error?: string;
    }>(`/api/admin/support/tickets/${ticketId}/reply`, { message, status });
  },
  updateStatus: (ticketId: number, status: string) =>
    api.post<{
      success: boolean;
      ticket?: import('../types').SupportTicket;
      messages?: import('../types').SupportMessage[];
      error?: string;
    }>(`/api/admin/support/tickets/${ticketId}/status`, { status }),
};
