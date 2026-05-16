// Checkout sessions API — monolith JWT flow. Nothing imports this anymore.
import { API_BASE, getStoredToken } from './client';

export async function createCheckoutSession(amount: string, currency: string) {
  const res = await fetch(`${API_BASE}/api/checkout/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getStoredToken()}`,
    },
    body: JSON.stringify({ amount, currency }),
  });
  return res.json(); // { token, url }
}

export async function openMixPayWidget(merchantId: string, amount: string) {
  // @ts-ignore — MixPayWidget from checkout-widget repo
  window.MixPayWidget?.open({ merchantId, amount, currency: 'USDT' });
}
