import { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getPaymentLink, PaymentLink } from '../api/client';
import {
  AuthStartResponse,
  CheckoutSession,
  confirmPayment,
  createCheckoutSession,
  getCheckoutSession,
  IntegrationOption,
  listIntegrations,
  pollAuth,
  selectIntegration,
  startAuth,
} from '../api/checkout';

type Step = 'amount' | 'integration' | 'auth' | 'confirm' | 'done';

const INTEGRATION_ICONS: Record<string, string> = {
  binance: '🟡',
  coinbase: '🔵',
  metamask: '🦊',
  kraken: '🐙',
  fireblocks: '🔥',
  walletconnect: '📱',
};

export function Checkout() {
  const { linkId } = useParams<{ linkId: string }>();
  const [searchParams] = useSearchParams();
  const [link, setLink] = useState<PaymentLink | null>(null);
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationOption[]>([]);
  const [step, setStep] = useState<Step>('amount');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [authInfo, setAuthInfo] = useState<AuthStartResponse | null>(null);
  const [authMessage, setAuthMessage] = useState('');
  const [confirmResult, setConfirmResult] = useState<{ transferId?: string; message?: string } | null>(null);

  const sessionIdFromUrl = searchParams.get('session');

  useEffect(() => {
    if (!linkId) return;
    getPaymentLink(linkId)
      .then((l) => {
        setLink(l);
        setAmount(l.amount);
      })
      .catch((e) => setError(e.message));
  }, [linkId]);

  useEffect(() => {
    const sid = sessionIdFromUrl;
    if (!sid) return;
    getCheckoutSession(sid)
      .then((s) => {
        setSession(s);
        if (s.status === 'confirmed') setStep('done');
        else if (s.status === 'auth_complete' || s.status === 'auth_in_progress') setStep('auth');
        else if (s.status === 'integration_selected') setStep('auth');
        else if (s.status === 'amount_selected') setStep('integration');
      })
      .catch(() => {});
  }, [sessionIdFromUrl]);

  const onContinueAmount = async () => {
    if (!linkId || !link) return;
    setBusy(true);
    setError('');
    try {
      const s = await createCheckoutSession(linkId, amount, link.currency);
      setSession(s);
      setIntegrations(await listIntegrations(link.currency));
      setStep('integration');
      window.history.replaceState(null, '', `/checkout/${linkId}?session=${s.sessionId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to start checkout');
    } finally {
      setBusy(false);
    }
  };

  const onSelectIntegration = async (id: string) => {
    if (!session?.sessionId) return;
    setBusy(true);
    setError('');
    try {
      const s = await selectIntegration(session.sessionId, id);
      setSession(s);
      setStep('auth');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not select integration');
    } finally {
      setBusy(false);
    }
  };

  const runAuthFlow = useCallback(async () => {
    if (!session?.sessionId) return;
    setBusy(true);
    setAuthMessage('');
    try {
      const start = await startAuth(session.sessionId);
      setAuthInfo(start);
      if (start.redirectUrl) {
        setAuthMessage(`OAuth redirect (mock): ${start.redirectUrl}`);
      }
      const maxSteps = session.authStepCount ?? 3;
      for (let i = 0; i < maxSteps; i++) {
        await new Promise((r) => setTimeout(r, 1200));
        const p = await pollAuth(session.sessionId);
        setAuthMessage(p.message ?? p.status);
        if (p.done) break;
      }
      setStep('confirm');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Auth failed');
    } finally {
      setBusy(false);
    }
  }, [session?.sessionId, session?.authStepCount]);

  const onConfirm = async () => {
    if (!session?.sessionId) return;
    setBusy(true);
    setError('');
    try {
      const r = await confirmPayment(session.sessionId);
      setConfirmResult(r);
      setStep('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment failed');
    } finally {
      setBusy(false);
    }
  };

  if (error && !link) return <p className="error">{error}</p>;
  if (!link) return <p className="checkout-loading">Loading checkout…</p>;

  return (
    <div className="checkout-wrap">
      <div className="checkout card checkout-card">
        <header className="checkout-header">
          <p className="checkout-eyebrow">Pay with MixPay</p>
          <h1>
            {link.amount} {link.currency}
          </h1>
          <p className="checkout-sub">Secure checkout · expires {new Date(link.expiresAt).toLocaleString()}</p>
        </header>

        <ol className="checkout-steps">
          <li className={step === 'amount' ? 'active' : step !== 'amount' ? 'done' : ''}>Amount</li>
          <li className={['integration', 'auth', 'confirm', 'done'].includes(step) ? 'done' : step === 'integration' ? 'active' : ''}>
            Pay with
          </li>
          <li className={step === 'auth' ? 'active' : ['confirm', 'done'].includes(step) ? 'done' : ''}>Authorize</li>
          <li className={step === 'confirm' ? 'active' : step === 'done' ? 'done' : ''}>Confirm</li>
        </ol>

        {error && <p className="error">{error}</p>}

        {step === 'amount' && (
          <section className="checkout-panel">
            <label className="field-label">Amount to pay</label>
            <div className="amount-row">
              <input className="input" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <span className="currency-tag">{link.currency}</span>
            </div>
            <button className="btn btn-wide" type="button" disabled={busy} onClick={onContinueAmount}>
              {busy ? 'Starting…' : 'Continue'}
            </button>
          </section>
        )}

        {step === 'integration' && (
          <section className="checkout-panel">
            <p className="panel-title">Choose how you want to pay</p>
            <div className="integration-grid">
              {integrations.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  className="integration-tile"
                  disabled={busy}
                  onClick={() => onSelectIntegration(i.id)}
                >
                  <span className="integration-icon">{INTEGRATION_ICONS[i.id] ?? '🔗'}</span>
                  <span className="integration-name">{i.displayName}</span>
                  <span className="integration-meta">{i.category}</span>
                  {i.requiresProxy && <span className="integration-badge">proxied</span>}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 'auth' && session && (
          <section className="checkout-panel">
            <p className="panel-title">Authorize via {session.selectedIntegration}</p>
            {authMessage && <p className="auth-status">{authMessage}</p>}
            {authInfo?.clientAction && <p className="auth-hint">Next: {authInfo.clientAction.type}</p>}
            <button className="btn btn-wide" type="button" disabled={busy} onClick={runAuthFlow}>
              {busy ? 'Authorizing…' : 'Start authorization'}
            </button>
          </section>
        )}

        {step === 'confirm' && session && (
          <section className="checkout-panel">
            <p className="panel-title">Review & confirm</p>
            <ul className="confirm-list">
              <li>
                <span>Amount</span>
                <strong>
                  {session.payerAmount} {session.payerCurrency}
                </strong>
              </li>
              <li>
                <span>Via</span>
                <strong>{session.selectedIntegration}</strong>
              </li>
            </ul>
            <button className="btn btn-wide" type="button" disabled={busy} onClick={onConfirm}>
              {busy ? 'Submitting…' : 'Confirm payment'}
            </button>
          </section>
        )}

        {step === 'done' && (
          <section className="checkout-panel checkout-success">
            <p className="success-title">Payment submitted</p>
            {confirmResult?.transferId && <p className="success-ref">Transfer {confirmResult.transferId}</p>}
            <p>{confirmResult?.message ?? 'Thank you.'}</p>
          </section>
        )}
      </div>
    </div>
  );
}
