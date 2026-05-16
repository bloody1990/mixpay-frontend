import { useEffect, useState } from 'react';
import {
  ConversionQuote,
  createConversionQuote,
  listPayerTokens,
  listSupportedTokens,
  PayerToken,
  SupportedToken,
} from '../api/conversion';

export function Conversion() {
  const [supported, setSupported] = useState<SupportedToken[]>([]);
  const [payer, setPayer] = useState<PayerToken[]>([]);
  const [fromTokenId, setFromTokenId] = useState('');
  const [toTokenId, setToTokenId] = useState('');
  const [amount, setAmount] = useState('100');
  const [quote, setQuote] = useState<ConversionQuote | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([listSupportedTokens(), listPayerTokens()])
      .then(([s, p]) => {
        setSupported(s);
        setPayer(p);
        if (p.length) setFromTokenId(p[0].tokenId);
        if (s.length) setToTokenId(s[0].tokenId);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function handleQuote(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const q = await createConversionQuote(fromTokenId, toTokenId, amount);
      setQuote(q);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quote failed');
    }
  }

  return (
    <>
      <h1>Token conversion</h1>
      <p style={{ color: '#94a3b8' }}>
        End payers may hold different assets than your settlement tokens. MixPay quotes conversion with fees before checkout.
      </p>

      <div className="card">
        <h2>Settlement vs payer tokens</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '0.95rem', color: '#94a3b8' }}>You accept (settlement)</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {supported.map((t) => (
                <li key={t.tokenId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {t.token.primaryLogoUrl && <img src={t.token.primaryLogoUrl} alt="" width={24} height={24} />}
                  {t.token.symbol} <span style={{ color: '#64748b' }}>({t.settlementMode})</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 style={{ fontSize: '0.95rem', color: '#94a3b8' }}>Payers may send</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {payer.map((t) => (
                <li key={t.tokenId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {t.token.primaryLogoUrl && <img src={t.token.primaryLogoUrl} alt="" width={24} height={24} />}
                  {t.token.symbol} <span style={{ color: '#64748b' }}>{t.sourceType}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Request quote</h2>
        <form onSubmit={handleQuote}>
          <div className="form-row">
            <label>
              Payer token
              <select value={fromTokenId} onChange={(e) => setFromTokenId(e.target.value)}>
                {payer.map((t) => (
                  <option key={t.tokenId} value={t.tokenId}>{t.token.symbol}</option>
                ))}
              </select>
            </label>
            <label>
              Settlement token
              <select value={toTokenId} onChange={(e) => setToTokenId(e.target.value)}>
                {supported.map((t) => (
                  <option key={t.tokenId} value={t.tokenId}>{t.token.symbol}</option>
                ))}
              </select>
            </label>
            <label>
              Amount
              <input value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
          </div>
          <button className="btn" type="submit">Get quote</button>
        </form>
        {error && <p className="error">{error}</p>}
      </div>

      {quote && (
        <div className="card">
          <h2>Quote {quote.id.slice(0, 8)}…</h2>
          <p className="amount">{quote.fromAmount} {quote.fromToken.symbol} → {quote.toAmount} {quote.toToken.symbol}</p>
          <p>Rate: {quote.exchangeRate} · Slippage: {quote.slippageBps} bps</p>
          <table>
            <thead><tr><th>Fee</th><th>Amount (USD)</th></tr></thead>
            <tbody>
              <tr><td>Platform</td><td>{quote.fees.platformFee}</td></tr>
              <tr><td>Conversion</td><td>{quote.fees.conversionFee}</td></tr>
              <tr><td>FX spread</td><td>{quote.fees.fxSpread}</td></tr>
              <tr><td>Network est.</td><td>{quote.fees.networkFeeEstimate}</td></tr>
              <tr><td><strong>Total</strong></td><td><strong>{quote.fees.totalFeeUsd}</strong></td></tr>
            </tbody>
          </table>
          {quote.route && (
            <p style={{ color: '#94a3b8', marginTop: '1rem' }}>
              Route: {quote.route.provider} ({quote.route.routeType}) · ~{quote.route.estimatedDurationSec}s
            </p>
          )}
        </div>
      )}
    </>
  );
}
