import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './auth/RequireAuth';
import { clearSession, getStoredToken } from './api/client';
import { Dashboard } from './pages/Dashboard';
import { PaymentLinks } from './pages/PaymentLinks';
import { Transfers } from './pages/Transfers';
import { Checkout } from './pages/Checkout';
import { Conversion } from './pages/Conversion';
import { Login } from './pages/Login';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <div className="logo">mix<span>pay</span></div>
          <nav className="nav">
            {getStoredToken() && (
              <>
                <NavLink to="/" end>Dashboard</NavLink>
                <NavLink to="/payment-links">Payment Links</NavLink>
                <NavLink to="/transfers">Transfers</NavLink>
                <NavLink to="/conversion">Conversion</NavLink>
                <button className="btn" style={{ marginLeft: '1rem' }} onClick={() => { clearSession(); window.location.href = '/login'; }}>
                  Log out
                </button>
              </>
            )}
          </nav>
        </header>
        <main className="main">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/checkout/:linkId" element={<Checkout />} />
            <Route element={<RequireAuth />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/payment-links" element={<PaymentLinks />} />
              <Route path="/transfers" element={<Transfers />} />
              <Route path="/conversion" element={<Conversion />} />
            </Route>
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
