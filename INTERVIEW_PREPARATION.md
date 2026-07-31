# Web Development Interview Preparation Guide - Aura Artisan Cafe Project

## Project Overview
**Aura Artisan Cafe** - A full-stack specialty coffee roastery web application built with modern technologies showcasing Indian family-focused cafe experience with 3D interactive elements.

**Live Demo**: http://localhost:3001 | **Repository**: https://github.com/Rupam2603/cafe

---

## Core Architecture & Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 15.0.3 | App Router, Server Components, Server Actions |
| **React** | 19 RC | UI Library with concurrent features |
| **TypeScript** | 5.x | Type safety across the stack |
| **Tailwind CSS** | 4.x | Utility-first styling |
| **Framer Motion** | 11.x | Animations & transitions |
| **GSAP** | 3.15 | Advanced animations |
| **Three.js / React Three Fiber** | 0.170 / 8.18 | 3D scene rendering |
| **@react-three/drei** | 9.122 | 3D helpers & abstractions |
| **Zustand** | 5.x | Lightweight state management |

### Backend & Database
| Technology | Version | Purpose |
|------------|---------|---------|
| **Prisma ORM** | 5.22 | Type-safe database access |
| **PostgreSQL** | 15+ | Primary relational database |
| **NextAuth.js** | 5.0 beta | Authentication (Credentials, OAuth) |
| **bcryptjs** | 3.0 | Password hashing |
| **Node.js Express** | 5.x | Custom server for Socket.io |

### Payments & Services
| Service | Purpose |
|---------|---------|
| **Razorpay** | Indian payment gateway (UPI, Cards, NetBanking, Wallets, EMI) |
| **Stripe** | International payments backup |
| **Nodemailer** | Transactional emails |
| **Socket.io** | Real-time features (orders, notifications) |

---

## Database Schema Design (Prisma)

### Core Models & Relationships

```prisma
// User & Auth
User 1----< Order
User 1----< Reservation
User 1----< LoyaltyPoint
User 1----< GiftCard
User 1----< Account (OAuth)
User 1----< Session

// Menu & Orders
MenuItem 1----< OrderItem
Order 1----< OrderItem
Order }o--1 Table (optional)
Order }o--1 User (optional)

// Reservations
Reservation }o--1 Table
Reservation }o--1 User

// Loyalty & Gift Cards
LoyaltyPoint }o--1 User
GiftCard }o--1 User

// Operations
Staff 1----< Shift
InventoryItem (standalone)
AnalyticsEvent (event sourcing)
```

### Key Design Decisions
1. **UUIDs for all IDs** - Distributed-friendly, no sequential exposure
2. **JSON fields for flexible data** - `MenuItem.options`, `Table.position`, `AnalyticsEvent.data`
3. **Soft deletes via `isActive`/`active` flags** - Preserve history
4. **Polymorphic relations avoided** - Explicit foreign keys for clarity
5. **Decimal handling** - `Float` for prices (paise in API), consider `Decimal` for financial precision

---

## Key Implementation Highlights

### 1. Next.js 15 App Router Patterns
- **Server Components by default** - Reduced client bundle
- **Server Actions** - Form mutations without API routes
- **Route Groups** - `(auth)`, `(admin)`, `(public)` for layout isolation
- **Parallel Routes** - Loading states, error boundaries
- **Middleware** - Auth protection, role-based redirects

### 2. Authentication Flow
```typescript
// Credentials + JWT strategy
// Role-based access: customer, barista, manager, admin
// Session provider wraps app for client-side access
```

### 3. 3D Scene Architecture
```
components/3d/
├── scene/           # Main scene composition
│   ├── CafeScene.tsx        # Root Three.js canvas
│   ├── CafeEnvironment.tsx  # Lighting, shadows, environment
│   ├── CameraRig.tsx        # Camera controls (orbit, zoom limits)
│   └── CafePostProcessing.tsx # Bloom, tone mapping
├── architecture/    # Building elements
├── furniture/       # Tables, counter, equipment
├── menu-items/      # Interactive 3D food models
├── ui/              # Hotspots, labels, overlays
└── shaders/         # Custom GLSL materials
```

### 4. State Management Strategy
- **Zustand** - Cart, UI state (modals, drawers)
- **React Context** - Auth, Theme, Role providers
- **TanStack Query** - Server state (menu, orders, reservations)
- **Server State** - Prisma direct in Server Components

### 5. Payment Integration (Razorpay)
```typescript
// Flow: Create Order → Frontend Checkout → Verify Webhook → DB Commit
// Supports: UPI, Cards, NetBanking, Wallets, EMI
// Demo fallback for development without valid keys
```

---

## Common Interview Topics from This Project

### System Design
1. **How would you scale the 3D scene for mobile?**
   - LOD models, texture compression, fallback 2D images
   - `webglDetect.ts` for capability detection

2. **Design a real-time order tracking system**
   - Socket.io rooms per order/user
   - Event-driven updates from kitchen/admin

3. **How to handle concurrent reservation conflicts?**
   - Database row locking / optimistic locking
   - Time-slot based availability checking

### Database & ORM
1. **Prisma vs raw SQL tradeoffs?**
   - Type safety vs flexibility
   - Migration management
   - Connection pooling (PgBouncer)

2. **How to handle financial data precision?**
   - Store as integer paise/cents
   - Use `Prisma.Decimal` for calculations
   - Audit trails for payments

3. **Migration strategy for production?**
   - `prisma migrate deploy` in CI/CD
   - Backward-compatible changes
   - Blue-green deployment

### Authentication & Security
1. **NextAuth.js v5 architecture changes**
   - Edge runtime compatibility
   - Credentials provider implementation
   - Role-based authorization patterns

2. **Payment security**
   - Signature verification (HMAC-SHA256)
   - Idempotency keys
   - PCI compliance scope reduction

### Performance Optimization
1. **3D asset optimization**
   - GLTF/GLB with Draco compression
   - Texture atlasing
   - Progressive loading

2. **Next.js optimizations used**
   - `next/image` with remote patterns
   - Font optimization (`next/font`)
   - Bundle analysis
   - Static generation where possible

---

## Project-Specific Challenges & Solutions

| Challenge | Solution |
|-----------|----------|
| **3D performance on low-end devices** | Capability detection, quality presets, 2D fallback |
| **Real-time sync across tabs** | Socket.io + Zustand persistence |
| **Complex form handling (checkout)** | React Hook Form + Zod validation |
| **Admin dashboard data density** | TanStack Query + virtualized tables |
| **Indian payment methods variety** | Razorpay unified checkout SDK |
| **Type safety across stack** | Prisma-generated types + tRPC-style APIs |
| **SEO for dynamic menu pages** | `generateMetadata`, `sitemap.ts`, structured data |

---

## Code Quality & Tooling

```json
// Key configs
{
  "typescript": "strict mode, path aliases (@/*)",
  "eslint": "next/core-web-vitals, prettier",
  "prettier": "single quotes, trailing commas",
  "husky": "pre-commit lint + format",
  "lint-staged": "only changed files"
}
```

---

## Deployment Considerations

### Environment Variables Required
```env
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
EMAIL_SERVER_*=
```

### Vercel Deployment
- Automatic Next.js optimization
- Edge functions for middleware
- Environment variable management
- Preview deployments for PRs

### Database Hosting Options
- **Vercel Postgres** / **Neon** / **Supabase** (serverless)
- **Railway** / **Render** (managed)
- **AWS RDS** / **Google Cloud SQL** (enterprise)

---

## Testing Strategy (To Implement)

| Layer | Tools | Coverage Target |
|-------|-------|-----------------|
| **Unit** | Vitest + React Testing Library | 80% utils, hooks |
| **Integration** | Vitest + MSW (API mocking) | API routes, actions |
| **E2E** | Playwright | Critical paths: checkout, auth, admin |
| **Visual** | Chromatic / Percy | 3D scene, UI components |

---

## Behavioral Interview Prep (STAR Method)

### Project Discussion Points
1. **"Tell me about a complex feature you built"**
   - 3D interactive cafe scene with real-time updates

2. **"Describe a technical challenge you overcame"**
   - Cross-device 3D performance, payment integration

3. **"How do you handle conflicting requirements?"**
   - Admin density vs mobile usability
   - Feature scope vs performance budget

4. **"Explain a time you improved system performance"**
   - Bundle splitting, image optimization, query optimization

---

## Questions to Ask Interviewers

### Technical
- "What's your current tech stack and migration plans?"
- "How do you handle database migrations in production?"
- "What's your testing pyramid look like?"
- "How do you monitor 3D/Canvas performance in production?"

### Team & Culture
- "How do design and engineering collaborate on 3D/interactive features?"
- "What's the code review process?"
- "How is technical debt prioritized?"

---

## Resources for Deep Dives

### Project-Specific
- [Next.js 15 App Router Docs](https://nextjs.org/docs/app)
- [Prisma PostgreSQL Guide](https://www.prisma.io/docs/orm/overview/databases/postgresql)
- [React Three Fiber Tutorial](https://docs.pmnd.rs/react-three-fiber/getting-started/introduction)
- [Razorpay Integration Guide](https://razorpay.com/docs/payments/payment-gateway/integration/standard/)
- [NextAuth.js v5 Migration](https://next-auth.js.org/getting-started/migrating-from-v4)

### Advanced Topics
- **System Design**: "Designing Data-Intensive Applications" - Martin Kleppmann
- **Performance**: "High Performance Browser Networking" - Ilya Grigorik
- **React Patterns**: "React Patterns" - Carlos Caballero
- **TypeScript**: "Effective TypeScript" - Dan Vanderkam

---

## Next Steps for This Project

1. **Add comprehensive test suite**
2. **Implement CI/CD pipeline** (GitHub Actions)
3. **Add monitoring** (Sentry, Vercel Analytics)
4. **Optimize 3D assets** (Draco, texture compression)
5. **Implement i18n** (Hindi/English)
6. **Add PWA support** (offline menu browsing)
7. **Micro-frontend exploration** (admin dashboard separation)

---

*Last Updated: July 2024 | Project: Aura Artisan Cafe | Stack: Next.js 15, Prisma, PostgreSQL, Three.js, Razorpay*