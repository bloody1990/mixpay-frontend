export type TransferStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled"
  | "requires_action";

export type PaymentLinkStatus = "active" | "expired" | "paused" | "archived";

export interface Token {
  id: string;
  symbol: string;
  name: string;
  blockchainId: number;
  blockchainName: string;
  isStablecoin: boolean;
  decimals: number;
  logoUrl?: string;
}

export interface PaymentLink {
  id: string;
  clientId: string;
  amount: string;
  currency: string;
  description?: string;
  status: PaymentLinkStatus;
  checkoutUrl: string;
  expiresAt?: string;
  createdAt: string;
  // v1 links had a different URL scheme — payment-links/v1/{id}/checkout
  // v2 is /checkout/{id}
  // TODO: hard cutoff for v1 links — Marco (see vision-2026 open decisions)
  linkVersion?: "v1" | "v2";
}

export interface Transfer {
  id: string;
  clientId: string;
  paymentLinkId?: string;
  amount: string;
  asset: string;
  status: TransferStatus;
  integrationId?: string;
  integrationType?: "exchange" | "custody" | "wallet";
  externalRef?: string;
  conversionQuoteId?: string;
  requestId: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  failureReason?: string;
}

export interface ConversionQuote {
  id: string;
  clientId: string;
  fromAsset: string;
  toAsset: string;
  fromAmount: string;
  toAmount: string;
  exchangeRate: number;
  fee: string;
  feeAsset: string;
  expiresAt: string;
  status: "pending" | "accepted" | "expired" | "cancelled";
  createdAt: string;
}

export interface CheckoutSession {
  id: string;
  paymentLinkId: string;
  clientId: string;
  payerAmount?: string;
  payerCurrency?: string;
  status: "created" | "auth_pending" | "transfer_pending" | "completed" | "expired";
  selectedIntegration?: string;
  integrationType?: string;
  proxyRouteId?: string;
  transferId?: string;
}

export interface ConnectionInfo {
  id: string;
  clientId: string;
  exchangeId: string;
  exchangeName: string;
  status: "active" | "auth_expired" | "error";
  connectedAt: string;
  lastUsedAt?: string;
  supportedAssets: string[];
}

export interface FeeEstimate {
  tokenId: string;
  amount: string;
  feeAmount: string;
  feeAsset: string;
  feeType: string;
  effectiveRate: number;
  breakdown: FeeBreakdownItem[];
}

export interface FeeBreakdownItem {
  label: string;
  amount: string;
  asset: string;
}

export interface ApiError {
  error: string;
  detail?: string;
  statusCode?: number;
}

// Dashboard summary (assembled on frontend from multiple API calls)
export interface DashboardSummary {
  totalVolume30d: string;
  totalVolumeCurrency: string;
  activePaymentLinks: number;
  pendingTransfers: number;
  connectedExchanges: number;
}
