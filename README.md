# MixPay Frontend

React + Vite merchant dashboard. Communicates with `mixpay-payments-api` over REST.

## Pages

- **Dashboard** — overview of connections and recent payment links
- **Payment Links** — generate shareable checkout URLs
- **Transfers** — initiate payouts from connected exchanges/wallets
- **Checkout** (`/checkout/:linkId`) — public-facing payment page

## Run

```bash
npm install
npm run dev
```

Set `VITE_API_BASE_URL` (default `http://localhost:5100`).

## Docker

```bash
docker build -t mixpay-frontend .
```
