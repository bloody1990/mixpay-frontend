import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithApiKey } from '../api/client';

export function Login() {
  const [apiKey, setApiKey] = useState('mpay_dev_acme_demo_key_2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await loginWithApiKey(apiKey);
      navigate('/');
    } catch {
      setError('Invalid API key');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 480, margin: '4rem auto' }}>
      <h1>Sign in</h1>
      <p style={{ color: '#94a3b8' }}>Enter your merchant API key to obtain a JWT session.</p>
      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: '1rem', fontSize: '0.85rem', color: '#94a3b8' }}>
          API key
          <input
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            style={{ display: 'block', width: '100%', marginTop: '0.35rem' }}
            required
          />
        </label>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Continue'}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}
