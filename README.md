# Dawa: medical e-commerce platform

Dawa is an online pharmacy. It sells everyday OTC medicines with clear, factual product information, flags prescription-only items, and keeps a medicine history for each customer.

> Status: **Phase 6 of 7**. Everything except the AI assistant scaffold and the final QA pass is done.

## Tech stack

| Layer    | Choice                                                                                  |
| -------- | --------------------------------------------------------------------------------------- |
| Client   | Next.js 16 (App Router, TypeScript), Tailwind CSS v4, shadcn/ui, TanStack Query, Zustand, React Hook Form + Zod |
| Server   | Node.js, Express 5 (TypeScript), Zod, Helmet, CORS, express-rate-limit, morgan           |
| Database | PostgreSQL with Prisma 7 (`@prisma/adapter-pg`); works with Neon and Supabase           |
| Auth     | Google OAuth 2.0 (Passport) and email/password (bcrypt), with a JWT in an httpOnly cookie |
| Deploy   | Vercel (client), Render (server), Neon (database)                                       |

## Repository layout

```
client/   Next.js app: proxies /api/* to the server, so the auth cookie stays first-party
server/   Express REST API
  prisma/   schema.prisma, migrations/, seed.ts
  src/      config · routes · controllers · services · middlewares · validators · utils
```

## Local setup

Prerequisites: Node.js 20.19 or newer, and a PostgreSQL database (local, or a free Neon project).

```bash
# 1. Server
cd server
cp .env.example .env          # set DATABASE_URL and JWT_SECRET
npm install                   # also runs `prisma generate`
npx prisma migrate deploy     # creates the tables
npm run seed                  # 6 categories, 25 medicines, demo user and admin
npm run dev                   # http://localhost:5000/api/health

# 2. Client (in a second terminal)
cd client
cp .env.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

The home page shows a **setup check**. A green "API and database connected" message means the whole chain works: browser → Next.js rewrite → Express → Postgres.

### Google sign-in (optional for local development)

1. In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type *Web application*.
2. **Authorised JavaScript origins:** `http://localhost:3000`
3. **Authorised redirect URIs:** `http://localhost:3000/api/auth/google/callback`
4. Put the client ID and secret in `server/.env` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and restart the server.

Without these, the "Continue with Google" button explains that Google sign-in isn't set up, and email login still works.

### How authentication works

- The browser only talks to the Next.js origin. `/api/*` is rewritten to Express, so the `httpOnly` auth cookie is first-party in development and on Vercel.
- On login (email or Google), Express signs a JWT (HS256, issuer-checked, 7-day expiry) and sets it as an `httpOnly`, `SameSite=Lax` cookie. The cookie is `Secure` in production.
- `requireAuth` verifies the token **and** reloads the user's role from the database on every request, so a deleted user or a demoted admin loses access immediately. `requireRole("ADMIN")` guards admin routes.
- Google OAuth runs through Passport without server sessions. A random `state` value, kept in a short-lived cookie, is checked on the callback to block CSRF. A Google login whose verified email matches an existing account is linked to that account.
- `client/src/proxy.ts` (Next.js 16's name for middleware) redirects signed-out visitors away from `/account`, `/checkout`, `/orders` and `/admin`. It only reads the token's expiry and role and never holds the secret. Real enforcement always happens in the API.
- Logins are rate-limited (20 attempts per 15 minutes), passwords are hashed with bcrypt (cost 12), and an unknown email takes as long to reject as a wrong password.

### Demo accounts (created by the seed)

| Role  | Email            | Password      |
| ----- | ---------------- | ------------- |
| User  | `demo@dawa.dev`  | `Demo@12345`  |
| Admin | `admin@dawa.dev` | `Admin@12345` |

You can change both in `server/.env` before seeding.

## Useful scripts

| Where  | Script                   | What it does                                  |
| ------ | ------------------------ | --------------------------------------------- |
| server | `npm run dev`            | Starts the API with hot reload (tsx)          |
| server | `npm run migrate:dev`    | Creates and applies a new migration after schema changes |
| server | `npm run seed`           | Re-runs the seed (it is idempotent)           |
| server | `npm run studio`         | Opens Prisma Studio                           |
| server | `npm run typecheck`      | Type-checks the server, seed and config       |
| client | `npm run dev` / `build`  | Next.js dev server / production build         |
| client | `npm run lint`           | Runs ESLint (Next.js core-web-vitals and TypeScript rules) |

## How an order is placed

`POST /api/orders` runs in a single Prisma `$transaction`:

1. The delivery address must belong to the signed-in user. It is copied onto the order, so later edits or deletions don't change order history.
2. For each item, stock is reduced with a conditional update (`UPDATE … SET stock = stock - n WHERE id = … AND stock >= n`). If two people race for the last unit, one update matches no rows, that order rolls back, and its buyer is told how many are left.
3. Prices come from the database, never from the browser, and are stored per item as `priceAtPurchase`.
4. A mock payment step approves the charge, the order moves from `PENDING` to `CONFIRMED`, and the ordered items leave the saved cart.

The cart lives in the browser (Zustand + localStorage) so guests can shop. On login it is merged into the saved server cart, keeping the larger quantity for items in both. After that, changes are mirrored to the server.

## Admin panel

Log in as the seeded admin (`admin@dawa.dev`) and open **/admin** (also linked from the account menu). Every `/api/admin/*` route sits behind `requireAuth` and `requireRole("ADMIN")`; the client-side checks only decide what to show.

- **Overview:** revenue (excluding cancelled orders), order counts by status, and medicines that are low on stock or sold out.
- **Medicines:** search, a stock filter, edit stock inline (type a number and press Enter), and add or edit a medicine with validation (selling price can't be above MRP, a factual description is required). A medicine that appears in past orders can't be deleted, because that would break order history; set its stock to 0 instead.
- **Orders:** filter by status and move orders through `CONFIRMED → SHIPPED → DELIVERED`. Pending and confirmed orders can be cancelled. Cancelling returns the items to stock in the same transaction, and only valid transitions are accepted.

**Instant cache refresh.** Shop pages are cached for 5 minutes (ISR) and tagged `catalog`. When `REVALIDATE_SECRET` is set to the same value in `server/.env` and `client/.env`, Express calls the Next.js route `POST /api/revalidate` after admin edits and new orders, so price and stock changes appear immediately.

## Medical content policy

The seed copy describes each product only factually: what it is commonly used for, its form, and a reminder to follow the label or a doctor's advice. Brand names are fictional. Prescription-only items are marked `requiresPrescription` and are flagged throughout the UI.
