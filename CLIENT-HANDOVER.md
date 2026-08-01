# Aura Artisan Cafe — Client Handover

Prepared for the site owner. Everything needed to run, edit, and launch the site.

---

## 1. What was delivered

A full cafe website with:

| Area | Details |
|---|---|
| Public pages | Home, Menu (search/filter/3D-style cards), About, Gallery, Contact (map + "find my location"), Reservations, Gift Cards, Loyalty |
| Ordering | Cart + checkout with **Razorpay** (UPI/cards/netbanking), Cash on Delivery, gift card & loyalty-point discounts |
| Order tracking | Live status updates via socket (kitchen → ready → completed) |
| Accounts | Customer registration/login; Admin & Staff dashboards |
| Admin dashboards | Menu CRUD, Orders + Kitchen Display (KDS), Reservations, Inventory, Analytics, Staff |
| Real-time | Express + Socket.io server broadcasts order events to admin/KDS and customers |

## 2. Demo accounts (change passwords before launch!)

Created by `npm run db:seed` — **all share password `password123`**:

| Role | Email |
|---|---|
| Admin | admin@aura.cafe |
| Staff | staff@aura.cafe |
| Customer | customer@aura.cafe |

## 3. Running locally

```bash
npm install
npm run db:push        # create DB schema (PostgreSQL)
npm run db:seed        # demo data + accounts
npm run dev            # website → http://localhost:3000
npm run dev:server     # realtime server → http://localhost:5000 (run in a 2nd terminal)
```

Production build: `npm run build` then `npm start`.

## 4. Environment variables (`.env.local`)

| Variable | Purpose | Required? |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection | Yes |
| `NEXTAUTH_SECRET` | Auth signing secret | Yes |
| `NEXTAUTH_URL` | Canonical URL for auth + emails | Yes |
| **`NEXT_PUBLIC_SITE_URL`** | **Your production domain** (SEO/emails) | **Set before launch** |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Live payment keys | Yes (checkout) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public key for checkout modal | Yes (checkout) |
| `NEXT_PUBLIC_SOCKET_URL` | Realtime server URL (`wss://your-socket-domain`) | Yes (tracking/KDS) |
| `SOCKET_CORS_ORIGIN` | Allowed browser origin for socket | Yes |
| `EMAIL_SERVER_HOST` / `USER` / `PASSWORD` / `FROM` | Order/reservation emails | Recommended |

## 5. Editing content (no code needed)

- **Menu items, prices, availability** → log in as admin → `/admin/menu`
- **Cafe address / phone / email / map** → edit one file: `src/lib/cafe-constants.ts` (updates everywhere automatically)
- **Hours strip, hero text** → `src/components/home/*`
- **Inventory, reservations, orders** → respective admin pages

## 6. Deploying

1. **Frontend** → Vercel (build `npm run build`). Set all env vars above, including `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SOCKET_URL`.
2. **Realtime server** → a small Node host (Railway/Render/Fly). Run `server/index.js`; expose port 5000; set `SOCKET_CORS_ORIGIN` to your domain.
3. Point `NEXT_PUBLIC_SOCKET_URL` at the realtime server (`wss://…`).
4. **Database** → managed PostgreSQL (Neon/Supabase/Railway). Run `db:push` + `db:seed`.

## 7. Security work completed in this pass

- Public registration can **no longer create admin/staff accounts** (role forced to customer).
- **All order/reservation/analytics/menu/inventory APIs are role-protected** (admin/staff only; customers see only their own orders).
- **Prices are computed server-side** from the database — tampered client totals are rejected.
- **Razorpay verification is strict**: signature + captured-amount check (paying ₹0.01 for a ₹500 order now fails).
- **Gift cards are only created after a real captured payment** — no more free cards.
- **Loyalty points can no longer be self-awarded**; points are earned/redeemed through orders.
- Fake/demo data fallbacks removed from all API routes.
- Security headers added (CSP, X-Frame-Options DENY, HSTS, nosniff, Referrer-Policy).
- Leaked API key in `ReadMe.txt` removed from the repo; dev artifacts deleted.

## 8. Before-launch checklist (do these with your client)

- [ ] **Rotate the leaked key** (was `sk-f5717…` in old `ReadMe.txt`) if it is still active anywhere
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real domain
- [ ] Replace demo accounts/passwords with real staff logins
- [ ] Switch Razorpay from test keys to live keys + test a real ₹1 payment
- [ ] Configure SMTP email sending; send a test order + reservation email
- [ ] Restart the socket server (the one on port 5000 is still the old version)

## 9. Manual test checklist (cannot be verified from code alone)

- [ ] Order flow on a phone + desktop: menu → cart → checkout → Razorpay → success page
- [ ] COD order appears on admin/KDS within ~2s (socket running)
- [ ] Status update (preparing → ready) appears live on the customer tracker
- [ ] Reservation form + confirmation email
- [ ] Gift card purchase (real payment) + redeem at checkout
- [ ] Loyalty points earned after a paid order; redeem at next checkout
- [ ] Admin: menu add/edit/delete, inventory restock, analytics charts
- [ ] Login/register/logout, profile avatar upload
- [ ] Contact "Find My Location" button on desktop + phone
- [ ] Lighthouse run (target: LCP < 2.5s)

## 10. Known limitations

- Guest (not-logged-in) orders can track via the success page + socket, but `/orders/[id]` detail requires login (privacy guard). Recommended follow-up: email-based order lookup.
- The 3D scene components (`src/components/3d`) are not yet wired into any page — available to activate later.
- `sitemap.ts`/`robots.ts` must be re-verified after setting the real domain.
