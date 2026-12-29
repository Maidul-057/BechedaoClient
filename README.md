# Bechedaw.com (client)

A community marketplace for buying and selling pre-owned goods in Bangladesh. Anyone can sell something they no longer use, and buyers get listings that a person has checked, from sellers an admin has approved.

- **Live site:** https://bechedaw-shop.vercel.app
- **Live API:** https://bechedaw-shop-api.onrender.com
- **API repository:** https://github.com/Maidul-057/BechedaoServer

## Test accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bechedaw.com` | `Admin123` |
| Seller | `seller@bechedaw.com` | `Seller123` |
| Buyer | `buyer@bechedaw.com` | `Buyer123` |
| Seller waiting for approval | `pending@bechedaw.com` | `Seller123` |

The API's seed script creates these accounts. To pay in Stripe test mode, use card `4242 4242 4242 4242` with any future date and any CVC.

## Features

**Everyone**
- Search, filter, sort and page through listings. Filters live in the URL, so a search can be shared.
- Listing details with a photo gallery, the seller's trust score, reviews and similar items.
- Bechedaw Assistant, a Gemini chat that searches real listings and links to them.

**Buyers**
- Stripe checkout, with the item held while you pay.
- Order timeline, delivery confirmation, reviews, refund requests and PDF receipts.
- Wishlist with a notification when a saved item's price drops.
- Apply to become a seller from the dashboard.

**Sellers**
- Selling tools unlock after an admin approves the application and identity document.
- Create, edit and delete listings with up to five photos.
- Ship orders, follow payments and see revenue charts.

**Admins**
- Approve sellers and listings, and choose featured items.
- Manage users, categories, orders, refunds, transactions and reviews.
- Platform analytics, each time-based chart with a table view.

Optional features included: wishlist with price-drop notifications, and PDF receipts.

## Run it locally

You need Node.js 22 or newer and the Bechedaw API running with a seeded database.

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | This site's URL, without a trailing slash |
| `NEXT_PUBLIC_API_URL` | The API's URL, without a trailing slash |
| `MONGODB_URI`, `MONGODB_DB` | The same database the API uses |
| `BETTER_AUTH_SECRET` | Random secret, from `openssl rand -base64 32` |
| `NEXT_PUBLIC_GOOGLE_LOGIN` | `true` shows the Google button |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth keys, only needed for that button |

## How login works

Better Auth runs inside this app and keeps the session in a first-party cookie, so refreshing a private page never sends you to login. For API calls, the browser asks for a 15-minute JWT. The API checks it against `/api/auth/jwks`, then reads the user's current role and ban status from the database.

## Deploy

1. Deploy the API first (see its README) and note its URL.
2. Import this repository in Vercel and add the variables above, using the live URLs.
3. Set `CLIENT_URL` on the API to this site's exact URL and redeploy the API. CORS and token checks depend on it.
4. For Google login, add `<site URL>/api/auth/callback/google` as a redirect URI in Google Cloud.

The Vercel project is connected to this repository, so every push to `main` updates the live site.

## npm packages

| Package | Used for |
| --- | --- |
| `next`, `react`, `react-dom` | App Router pages and UI |
| `better-auth`, `@better-auth/mongo-adapter`, `mongodb` | Login, sessions and JWTs |
| `tailwindcss`, `@tailwindcss/turbopack`, `daisyui` | Styling, with a custom theme |
| `@tanstack/react-query` | Data fetching and caching |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `motion` | Animation |
| `recharts` | Dashboard charts |
| `sonner` | Toasts |
| `lucide-react` | Icons |
| `jspdf` | PDF receipts |
| `server-only` | Keeps server code out of the browser bundle |
