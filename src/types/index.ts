export type CurrencyPreference = 'INR' | 'USDT';

export interface UserProfile {
  id: number;
  telegramId: string;
  username: string;
  firstName: string;
  avatarUrl?: string;
  joinedDate: string;
  prefCurrency: CurrencyPreference;
  exchangeRateUsdt: number; // e.g. 94.0
  balance: number;          // Total wallet balance in INR (transferableBalance + promoBalance)
  promoBalance: number;     // Locked Promo balance in INR (for store purchases only, strictly NO P2P transfer, NO withdrawal)
  salesBalance: number;     // Earned reseller margin / affiliate profit in INR
  totalDeposited: number;   // Cumulative lifetime deposits
  totalSaved: number;       // Lifetime promo discounts
  email?: string;
  authProvider?: 'telegram' | 'google';
}

export type ServerId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

// Server 1: Global 2FA Telegram Accounts
export interface Server1AccountItem {
  id: string;
  country: string;
  countryCode: string;
  icon: string;
  priceInr: number;
  priceUsdt: number;
  stockCount: number;
  platform: 'Telegram';
  format: 'Account' | '2FA Account' | 'Session + 2FA' | 'TData';
  subtitle: string;
  credentialsSample?: {
    phone: string;
    twoFa: string;
    sessionFile: string;
    loginInstruction: string;
  };
}

// Server 2: Aged Session Vault (Segmented Good vs Cheap Quality)
export type Server2QualityTier = 'good' | 'cheap';
export type Server2DeliveryFormat = 'account' | 'session';

export interface Server2StockItem {
  id: string;
  country: string;
  countryCode: string;
  icon: string;
  qualityTier: Server2QualityTier; // 'good' | 'cheap'
  accountYear: number;            // 2021-2025
  priceInr: number;
  stockCount: number;
  deliveryFormat: Server2DeliveryFormat; // 'account' (OTP assisted) | 'session' (.session/ZIP)
  subtitle: string;
  twoFaRequired: boolean;
  sampleSessionUrl?: string;
}

// Server 3 & 4: Virtual OTP Numbers (Instant OTP & Fresh Carrier Numbers)
export type OtpAppCode = 'all' | 'wa' | 'tg' | 'ig' | 'snap' | 'spam' | 'go' | 'fb' | 'tiktok' | 'twitter' | 'discord' | 'openai' | (string & {});

export interface VirtualOtpServiceItem {
  id: string;
  server: 3 | 4 | 6 | 7; // 3 = Instant Virtual OTP, 4 = Fresh Carrier Numbers, 6 = Global Multi-Server, 7 = India Direct OTP
  serviceCode: string;
  serviceName: string;
  country: string;
  countryCode: string;
  operatorCode?: string;
  callingCode?: string;
  flag?: string;
  rawName?: string;
  icon: string;
  priceInr: number;
  availableCount: number;
  category: OtpAppCode;
  speed: string;
  successRate?: number;
}

export type OtpStatus = 'waiting' | 'received' | 'cancelled' | 'expired' | 'refunded';

export interface ActiveOtpSession {
  orderId: string;
  server: 3 | 4 | 6 | 7;
  serviceName: string;
  country: string;
  phone: string;
  priceInr: number;
  promoUsed: number;
  mainUsed: number;
  status: OtpStatus;
  otpCode: string | null;
  startTime: number;
  totalDurationSeconds: number;
  remainingSeconds: number;
}

export interface ActiveNumberItem {
  orderId: string;
  dbId?: number;
  server: 1 | 2 | 3 | 4 | 6 | 7;
  country: string;
  serviceName: string;
  phone: string;
  twoFa?: string;
  otpCode?: string | null;
  status: 'waiting' | 'received' | 'completed' | 'expired';
  createdAt: number;
  totalDurationSeconds?: number;
  remainingSeconds?: number;
  canFetchOtp: boolean; // true for Server 1 / 2 (presents live 'Get OTP' button)
  isAutoPolling?: boolean; // true for Server 3 / 4
  downloadUrl?: string;
  sessionLoggedOut?: boolean;
}

// Server 5: SMM Services
export type SmmPlatform = 'instagram' | 'telegram' | 'youtube' | 'tiktok' | 'twitter' | 'facebook' | 'whatsapp' | 'snapchat' | 'other';

export interface SmmServiceItem {
  id: string;
  platform: SmmPlatform;
  categoryName: string;
  name: string;
  ratePer1000: number;
  minQuantity: number;
  maxQuantity: number;
  avgSpeed: string;
  description: string;
  refillDays: number;
}

// Payment Methods
export type PaymentMethodType = 'fampay' | 'upi_direct' | 'usdt_bep20' | 'usdt_bep20_auto';

export interface BscInvoice {
  invoice_id: string;
  temp_address: string;
  receiving_address: string;
  chain: string;
  token: string;
  amount_usdt: number;
  amount_inr: number;
  usdt_rate: number;
  expires_at: string;
  status: 'pending' | 'verified' | 'expired' | 'cancelled';
  tx_hash?: string;
}

export interface DepositCheckout {
  id: string;
  method: PaymentMethodType;
  amountInr: number;
  amountUsdt?: number;
  referenceCode: string;
  qrImageUrl?: string;
  payAddressOrUpi: string;
  status: 'pending' | 'verified' | 'credited' | 'failed';
  utrSubmitted?: string;
  createdAt: string;
}

export interface ActiveInvoice {
  reference: string;
  amount: number;
  upiId: string;
  qrUrl: string;
  upiUri?: string;
  expiresAt: number; // timestamp in ms
}

// Order & Transaction History
export type OrderCategory = 'otp_activation' | 'account_purchase' | 'smm_order' | 'deposit' | 'transfer';
export type OrderStatus = 'success' | 'waiting' | 'in_progress' | 'cancelled' | 'refunded' | 'failed' | 'rejected';

export interface SmmOrderResult {
  success: boolean;
  orderId?: string;
  chargedAmount?: number;
  error?: string;
}

export interface HistoryItem {
  id: string;
  category: OrderCategory;
  title: string;
  subtitle: string;
  amountInr: number; // Negative for expense, positive for deposit/credit
  date: string;
  status: OrderStatus;
  server?: string;
  phone?: string;
  otpCode?: string;
  twoFa?: string;
  sessionDownloadUrl?: string;
  quantity?: number;
  targetLink?: string;
  utr?: string;
  recipient?: string;
  refunded?: boolean;
  sessionLoggedOut?: boolean;
  source?: string;
}

// Reseller Margin Config
export interface ResellerConfig {
  token: string;
  marginInr: number; // ₹5 - ₹100
  minMargin: number;
  maxMargin: number;
  resellerLink: string;
  customersCount: number;
  ordersCount: number;
  totalProfitInr: number;
  selectedServers?: number[];
}

// Toast
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  durationMs?: number;
}

// Support Tickets
export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type SupportTicketCategory = 'order' | 'deposit' | 'general';

export interface SupportMessage {
  id: number;
  ticket_id: number;
  sender_role: 'user' | 'admin';
  sender_id: number;
  message: string;
  attachment_url: string | null;
  created_at: string;
}

export interface SupportTicket {
  id: number;
  user_id: number;
  order_id: string | null;
  category: SupportTicketCategory;
  subject: string;
  status: SupportTicketStatus;
  created_at: string;
  updated_at: string;
  last_message?: string;
  message_count?: number;
  username?: string | null;
  first_name?: string | null;
}

export interface DeveloperApiKey {
  id: number;
  name: string;
  key_prefix: string;
  ip_allowlist: string;
  webhook_url: string;
  has_webhook_secret: boolean;
  rate_limit_rpm: number;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
}
