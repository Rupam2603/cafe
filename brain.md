# 🧠 brain.md — Aura Cafe (quick handoff)

> A lightweight cheat sheet to get any agent (or model) up to speed **fast**.
> Read this before touching code — it captures the project's conventions,
> architecture, and gotchas so handoffs stay cheap on tokens.

---

## 1. Project at a glance

- **Project name:** `cafe-3d` — a Next.js 15.0.8 (App Router) café site with a 3D scene, ordering, auth, and admin dashboards.
- **Runtime:** Node v24 · **TypeScript** · **React 19.0.8** · TailwindCSS · Prisma 5 (PostgreSQL).
- **Live in production:** https://aura-cafe-ivory.vercel.app (see §8 Deployment).
- **Two dev servers** (run **both**):
  - `npm run dev` → Next.js on `http://localhost:3000`
  - `npm run dev:server` → Express + Socket.io on `http://localhost:5000` (real-time order/KDS events). See `server/index.js`.
- **Styles:** Tailwind + design tokens. Theme = warm **light** (`bg-[#fcf9f4]`, espresso `#4b3621`/`#33210d`, cream `#efe0cd`, text `#4e453d`).
- **Fonts:** `Playfair Display` (headings → `.aura-display`) + `Montserrat` (body).
- **Path alias:** `@/*` → `./src/*`.

## 2. Architecture / routing map

```
src/
  app/                      ← App Router pages + route handlers
    (auth)/[...nextauth]/   ← NextAuth v5 callback (Credentials provider)
    api/
      admin/analytics       ← admin-only analytics route
      auth/register         ← custom registration endpoint
      checkout/route.ts     ← Stripe checkout
      gift-cards/...        ← gift card issue/redeem
      inventory/...         ← admin inventory CRUD
      loyalty/...
      menu/...              ← menu API (MenuItem[] shape)
      orders/...            ← order CRUD
      payments/...
      reservations/...
      users/...
    admin/{analytics,inventory,kitchen,menu,orders,reservations,staff}/page.tsx
  components/
    aura/                   ← design system (aura-header, aura-footer)
    auth/                   ← LoginForm, RegisterForm
    home/                   ← Hero, HoursLocation, VisitSpace, FeaturedItems, Brewing*, SignatureBrews
    layout/                 ← cart-drawer, footer-gate, header-gate, header, footer
    providers/              ← auth/cart/role/session providers (all 'use client')
    3d/CafeExperience.tsx   ← full-screen 3D scroll experience (r3f + Rapièr)
  lib/                      ← utilities (see §4)
  middleware.ts             ← auth + role guard (admin/staff paths require login)
```

**Auth & roles:**
- NextAuth v5 (beta) + Prisma Adapter + Credentials provider (`/src/auth.ts`).
- `middleware.ts` guards `/admin` (role `admin`) and `/staff` (role `staff|admin`). Unauthenticated → `/login`.
- Role toggle is client-side via `useRole()` — **dev convenience only** (don't ship to prod).

**Demo accounts (seeded by `npm run db:seed`)** — all password `password123`:
| Email | Role |
|---|---|
| `customer@aura.cafe` | customer |
| `admin@aura.cafe` | admin |
| `staff@aura.cafe` | staff |

**Realtime:**
- Socket.io v4 on the Express server (port 5000). Frontend connects via `getSocket()` (`src/lib/socket-client.ts`), URL from `NEXT_PUBLIC_SOCKET_URL`.
- Rooms: `order:<id>` (customer tracker), `admin` (dashboards/KDS). Events: `order:new`, `order:updated`.
- Next.js API routes call the socket server via loopback POST `/api/emit` (see `server/index.js`).

## 3. Key conventions & patterns

- **`'use client'` is required** for any component importing React hooks (`useState`/`useEffect`) / browser APIs / external libs. The App Router defaults to server components — omitting the directive crashes with a confusing error. (Contact page was a victim of this.)
- **React 19 RC**: some APIs differ from stable. Check `node_modules/next/dist/docs/` if unsure.
- **Components are NOT auto-clients.** Most interactive leaf components start with `'use client'` themselves; only import them from a server component when the boundary is intentional.
- **3D uses `@react-three/fiber` + `@react-three/drei` + `@react-three/rapier` (physics) + `@react-three/postprocessing`.** `CafeExperience.tsx` scrolls through "chapters" that drive a 3D camera rig — see `sceneStore.ts` (`SceneSection` type).
- **Prisma:** `prisma` client is in `src/lib/prisma.ts`. Schema at `prisma/schema.prisma`. Commands: `npm run db:generate`, `db:push`, `db:migrate`, `db:seed` (`tsx prisma/seed.ts`), `db:studio`.
- **Database:** PostgreSQL at `postgresql://postgres:***@localhost:2603/orders_db` (custom port **2603**, not 5432). `DATABASE_URL` lives in `.env`; all other secrets in `.env.local`. There is **no `prisma/migrations/` dir** — schema is kept in sync with `npx prisma db push` (currently already in sync). Seed creates 35 menu items + demo users + inventory + reservations + orders.
- **Payments:** Stripe (`src/lib/stripe.ts`) + UPI (`src/lib/upi.ts`) + Razorpay (`src/lib/razorpay.ts`).

## 4. Important `src/lib/` utilities (quick reference)

| File | Purpose |
|------|---------|
| `cafe-constants.ts` | ⭐ **Single source of truth** for the cafe address/coords/phone/email + Google Maps URL helpers. Changed site-wide here → updates everywhere. |
| `location.ts` | Browser geolocation + reverse-geocode (Nominatim, no API key). Used by the contact "Find My Location" button. |
| `api.ts` | `fetchMenuItems()` (returns `[]` on failure), + types (`MenuItem`). |
| `socket-client.ts` | `getSocket()` singleton; join rooms, listen for order events. |
| `socket.ts` | Server-side `emitToRoom()` — loopback POST `/api/emit` bridge. |
| `utils.ts` | `cn()` (clsx), `formatPrice()`, etc. |
| `webglDetect.ts` | `detectWebGL()` tier + `prefersReducedMotion()`. |
| `stripe.ts` / `upi.ts` / `razorpay.ts` | Payment primitives. |
| `sceneStore.ts` | 3D scene section state (r3f/zustand). |

## 5. Where addresses live (updated to real location)

The whole site now uses **one** real address, centralized in `src/lib/cafe-constants.ts`:
- **Address:** `Garden Reach Road, Serampore, Hooghly, West Bengal 712250, India`
- **Coords:** `22.7331, 88.3275`
- **Phone:** `+91 98765 43210` · **Email:** `hello@auraartisancafe.com`

Files that reference it (all import from `cafe-constants.ts`):
- `src/app/contact/page.tsx` — location cards + "Find Your Space" box (embedded Google Map iframe + "Find My Location" geo button + Get Directions link)
- `src/components/home/hours-location.tsx` — Address/Contact/Get Directions
- `src/components/home/visit-space.tsx` — "Get Directions" link
- `src/components/layout/footer.tsx` — "Visit Us" address/phone/email + Get Directions
- `src/components/3d/CafeExperience.tsx` — hours strip locality + phone

**To move the cafe location:** edit `cafe-constants.ts` only → `CAFE_ADDRESS`, `CAFE_COORDS`, `CAFE_PHONE`, `CAFE_EMAIL`. Everything else follows.

## 6. Commands

```bash
npm run dev            # Next.js (port 3000)
npm run dev:server     # Socket server (port 5000)
npm run build          # production build
npm start              # then serve
npm run lint           # eslint .
npm run db:generate    # prisma generate
npm run db:push        # push schema to DB
npm run db:seed        # seed demo data (tsx)
npm run db:studio      # Prisma Studio GUI
```

## 7. Gotchas / common pitfalls

- ❗ Adding hooks to a page/component → must add `'use client'` or the dev server throws a compile error.
- ❗ Duplicate `const` declarations (e.g. pasting a block twice) → webpack "Identifier already declared". Grep your symbol name to confirm uniqueness.
- ❗ Socket server must be running for real-time features (order tracking, admin KDS). It's a **separate** process from Next.js.
- ❗ `next dev` is slow to first compile (~18s) — be patient.
- ❗ `.env.local` holds all secrets (DB, Stripe, NextAuth, Razorpay). Never commit. Verify exists with `Test-Path .env.local`.
- ❗ The "Get Directions" everywhere now points to `https://www.google.com/maps/dir/?api=1&destination=22.7331,88.3275`.
- ❗ On first load, the browser may log `GET /api/menu → net::ERR_ABORTED` even though the server returns 200 — a **known dev-mode quirk**. The menu page has a built-in 3-attempt retry that rides it out; not a real failure.
- ❗ Running `npx prisma db push` while the dev server is up may print an `EPERM` error renaming `query_engine-windows.dll.node` (file locked by Next.js). **Harmless** — the schema push still succeeds.

## 8. Deployment (Vercel — live 2026-08-03)

- **Production URL:** https://aura-cafe-ivory.vercel.app (project `aura-cafe`, org `rupam2603s-projects`, GitHub `Rupam2603/cafe`).
- **Security upgrade already done:** next `15.0.3 → 15.0.8` + react `19.0.0-rc.0 → 19.0.8` + react-dom `19.0.8` (React2Shell CVE-2025-66478, CVSS 10.0 + CVE-2025-55182). Vercel blocks older versions — keep ≥15.0.8. If blocked again on other advisories → `npm i next@15.5.22`.
- **Deploy:** `vercel --prod --yes` (CLI 58.4.4, authed). Build = 34 routes, ~1 min, cached. **Env vars are baked at build time** → after changing any Vercel env var you MUST redeploy.
- **Production DB = Neon** (Postgres). `DATABASE_URL` in Vercel points to Neon (see repo memory for full URL). Schema pushed with `prisma db push`; **seed via env override** (won't touch local `.env`): `$env:DATABASE_URL="<neon-url>"; npm run db:seed; $env:DATABASE_URL=$null`.
- **Realtime (Socket.io :5000) is NOT on Vercel** — socket-client falls back to polling in production (approved trade-off). The little alert/toast at page bottom = realtime notice, benign.
- **Verify:** `GET /api/menu` returns seeded items; `/menu` shows items after ~2.5s (async fetch); `/sitemap.xml` shows prod URLs; legal pages 200.
- **⚠️ Security note:** the app previously ran on unpatched next (15.0.3) — Vercel advisory recommends **rotating secrets** (NEXTAUTH_SECRET, Stripe, Razorpay, Twilio, email keys).
- **Env var commands (PowerShell, overwrites with --force):** `"value" | vercel env add KEY production -y --force`. Long outputs may truncate — results land in `$env:TEMP` files.