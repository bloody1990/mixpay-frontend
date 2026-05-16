import { useEffect, useState } from 'react';
import { createTransfer, listConnections, Connection } from '../api/client';

export function Transfers() {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [sourceId, setSourceId] = useState('');
  const [sourceType, setSourceType] = useState('exchange');
  const [address, setAddress] = useState('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0');
  const [amount, setAmount] = useState('50.00');
  const [asset, setAsset] = useState('USDT');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    listConnections().then((c) => {
      setConnections(c);
      if (c.length) {
        setSourceId(c[0].id);
        setSourceType(c[0].type);
      }
    }).catch((e) => setError(e.message));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setResult('');
    try {
      const res = await createTransfer(sourceType, sourceId, address, amount, asset);
      setResult(`Transfer ${res.id}: ${res.status}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  }

  return (
    <>
      <h1>Transfers</h1>
      <div className="card">
        <h2>Initiate payout</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Source
              <select
                value={sourceId}
                onChange={(e) => {
                  const c = connections.find((x) => x.id === e.target.value);
                  setSourceId(e.target.value);
                  if (c) setSourceType(c.type);
                }}
              >
                {connections.map((c) => (
                  <option key={c.id} value={c.id}>{c.label} ({c.provider})</option>
                ))}
              </select>
            </label>
            <label>
              Destination address
              <input value={address} onChange={(e) => setAddress(e.target.value)} required />
            </label>
          </div>
          <div className="form-row">
            <label>
              Amount
              <input value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </label>
            <label>
              Asset
              <input value={asset} onChange={(e) => setAsset(e.target.value)} required />
            </label>
          </div>
          <button className="btn" type="submit">Submit transfer</button>
          {result && <p style={{ color: '#34d399', marginTop: '1rem' }}>{result}</p>}
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    </>
  );
}
