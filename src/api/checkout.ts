const CHECKOUT_BASE = import.meta.env.VITE_CHECKOUT_API_URL ?? import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5080';

function payerHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-MixPay-Request-Id': crypto.randomUUID(),
    'X-MixPay-Payer-Id': sessionStorage.getItem('mixpay_payer_id') ?? crypto.randomUUID(),
  };
}

export interface IntegrationOption {
  id: string;
  displayName: string;
  category: string;
  logoUrl?: string;
  authFlowType: string;
  requiresProxy?: boolean;
  supportedAssets?: string[];
}

export interface CheckoutSession {
  sessionId: string;
  paymentLinkId: string;
  status: string;
  payerAmount: string;
  payerCurrency: string;
  selectedIntegration?: string;
  authStepCount?: number;
  authStepIndex?: number;
  link: {
    amount: string;
    currency: string;
    expiresAt: string;
  };
}

export interface AuthStartResponse {
  sessionId: string;
  status: string;
  redirectUrl?: string;
  clientAction?: { type: string; message?: string; intervalMs?: number };
  currentStep?: { label?: string; action?: string };
}

export async function listIntegrations(asset?: string): Promise<IntegrationOption[]> {
  const q = asset ? `?asset=${encodeURIComponent(asset)}` : '';
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/integrations${q}`, { headers: payerHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return data.integrations;
}

export async function createCheckoutSession(
  paymentLinkId: string,
  payerAmount?: string,
  payerCurrency?: string
): Promise<CheckoutSession> {
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/sessions`, {
    method: 'POST',
    headers: payerHeaders(),
    body: JSON.stringify({ paymentLinkId, payerAmount, payerCurrency }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getCheckoutSession(sessionId: string): Promise<CheckoutSession> {
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/sessions/${sessionId}`, { headers: payerHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function selectIntegration(sessionId: string, integrationId: string): Promise<CheckoutSession> {
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/sessions/${sessionId}/integration`, {
    method: 'POST',
    headers: payerHeaders(),
    body: JSON.stringify({ integrationId }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function startAuth(sessionId: string): Promise<AuthStartResponse> {
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/sessions/${sessionId}/auth/start`, {
    method: 'POST',
    headers: payerHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function pollAuth(sessionId: string): Promise<{
  done: boolean;
  status: string;
  message?: string;
  currentStep?: { label?: string };
}> {
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/sessions/${sessionId}/auth/poll`, {
    headers: payerHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function confirmPayment(sessionId: string): Promise<{
  status: string;
  transferId?: string;
  message?: string;
}> {
  const res = await fetch(`${CHECKOUT_BASE}/v1/checkout/sessions/${sessionId}/confirm`, {
    method: 'POST',
    headers: payerHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
