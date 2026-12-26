# PixelMart — Digital Products Marketplace (Client)

Next.js (App Router) frontend for **PixelMart**, a multi-vendor digital product marketplace supporting UI Kits, Templates, Source Code, Graphics, Icons, and E-Books with Better Auth session handling, role-based dashboard routing, and AI-assisted catalog discovery.

## Live Deployment

- **Frontend:** `https://pixelmart-client-olive.vercel.app`
- **Backend API:** `https://pixelmart-sarver.vercel.app`

## Key Features & Updates

- **Authentication Client (`src/lib/auth-client.js`):** Configured with `better-auth/react`, normalized `baseURL` (stripping trailing slashes and `/api`), and `fetchOptions: { credentials: "include" }`.
- **Shared API Helper (`src/lib/api.js`):** `apiFetch` wrapper with normalized paths, JSON error parsing, and `credentials: "include"`.
- **Role-Based Dashboard Entry (`src/app/dashboard/page.jsx`):** Resolves Better Auth session (`authClient.getSession()`) and redirects users to `/dashboard/admin`, `/dashboard/seller`, or `/dashboard/buyer` (or `/login?next=/dashboard` when unauthenticated).
- **Categories Page (`src/app/categories/page.jsx`):** Displays the 6 core marketplace categories (**UI Kits**, **Templates**, **Source Code**, **Graphics**, **Icons**, **E-Books**), dynamically merges live product counts from `/api/products` (and `/api/categories` when available), supports search/featured filtering/sorting, and includes a sticky header and home-matched footer.
- **Catalog Page (`src/app/catalog/page.jsx`):** Filterable and paginated approved asset catalog with wishlist toggling, AI recommendations (`/api/ai/recommendations`), and unified footer.
- **Creator Landing Page (`src/app/sell/page.jsx`):** Dedicated creator onboarding page with revenue/licensing highlights, workflow steps, category links, FAQ, session-aware CTA routing, and unified footer.
- **Assignment Scope Note:** Forgot-password and email-verification flows are intentionally excluded per assignment requirements.

## Project Structure (Key Files)

```text
src/
├── app/
│   ├── catalog/page.jsx
│   ├── categories/page.jsx
│   ├── dashboard/page.jsx
│   ├── login/page.jsx
│   └── sell/page.jsx
└── lib/
    ├── api.js
    └── auth-client.js
```

## Environment Variables

Create `.env.local` for local development and configure the same variables in Vercel (**Settings -> Environment Variables**):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For production on Vercel:

```env
NEXT_PUBLIC_API_URL=https://pixelmart-sarver.vercel.app
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deployment & Cookie Notes

- Always **Redeploy** on Vercel after updating `NEXT_PUBLIC_API_URL`.
- Because frontend (`*.vercel.app`) and backend (`*.vercel.app`) are cross-origin domains, strict browser privacy modes or Incognito windows may block third-party cookies unless a same-origin `/api/auth` proxy/rewrite or custom domain is used.
