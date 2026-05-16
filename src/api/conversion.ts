import { getStoredToken } from './client';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5100';

function headers(): HeadersInit {
  const token = getStoredToken();
  if (!token) throw new Error('Not authenticated');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    'X-MixPay-Request-Id': crypto.randomUUID(),
  };
}

export interface TokenInfo {
  id: string;
  symbol: string;
  name: string;
  primaryLogoUrl?: string;
  blockchain: { id: number; name: string; shortName: string; logoUrl?: string };
}

export interface SupportedToken {
  tokenId: string;
  symbol: string;
  settlementMode: string;
  token: TokenInfo;
}

export interface PayerToken {
  tokenId: string;
  symbol: string;
  sourceType: string;
  token: TokenInfo;
}

export interface ConversionQuote {
  id: string;
  fromToken: TokenInfo;
  toToken: TokenInfo;
  fromAmount: string;
  toAmount: string;
  exchangeRate: string;
  slippageBps: number;
  fees: {
    platformFee: string;
    conversionFee: string;
    fxSpread: string;
    networkFeeEstimate: string;
    totalFeeUsd: string;
  };
  route?: { routeType: string; provider: string; estimatedDurationSec: number };
  expiresAt: string;
  status: string;
}

export async function listSupportedTokens(): Promise<SupportedToken[]> {
  const res = await fetch(`${API_BASE}/v1/clients/me/supported-tokens`, { headers: headers() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function listPayerTokens(): Promise<PayerToken[]> {
  const res = await fetch(`${API_BASE}/v1/clients/me/payer-tokens`, { headers: headers() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createConversionQuote(
  fromTokenId: string,
  toTokenId: string,
  fromAmount: string
): Promise<ConversionQuote> {
  const res = await fetch(`${API_BASE}/v1/conversion/quotes`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ fromTokenId, toTokenId, fromAmount }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function listTokenCatalog(): Promise<TokenInfo[]> {
  const res = await fetch(`${API_BASE}/v1/tokens`, { headers: headers() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
