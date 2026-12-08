# Dawa: medical e-commerce platform

Dawa is an online pharmacy. It sells everyday over-the-counter medicines with clear, factual product information. Prescription-only items are flagged throughout, and each customer gets a medicine history they can reorder from in one tap.

Built as an internship evaluation project: a TypeScript monorepo with a Next.js storefront, an Express REST API and PostgreSQL through Prisma.

> **Live demo:** _add your Vercel URL here_  ·  **API:** _add your Render URL here_

| Demo account | Email            | Password      |
| ------------ | ---------------- | ------------- |
| Customer     | `demo@dawa.dev`  | `Demo@12345`  |
| Admin        | `admin@dawa.dev` | `Admin@12345` |

---

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Key design decisions](#key-design-decisions)
- [AI Health Assistant (planned design)](#ai-health-assistant-planned-design)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Medical content policy](#medical-content-policy)

---

## Screenshots

> Placeholders: capture these from the running app and save them in `docs/screenshots/`.

| Home | Product page | Checkout |
| ---- | ------------ | -------- |
| ![Home](docs/screenshots/home.png) | ![Product](docs/screenshots/product.png) | ![Checkout](docs/screenshots/checkout.png) |

| Medicine history | Admin: medicines | Mobile (360 px) |
| ---------------- | ---------------- | --------------- |
| ![History](docs/screenshots/history.png) | ![Admin](docs/screenshots/admin-medicines.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## Features

**Shop**
- Home page with category picker designed as a blister strip, bestsellers (ranked by units sold), featured products and trust notes
- Listing with search as you type (debounced, matches name, brand, composition and symptom tags), category filter, sort by price, name or newest, pagination, loading skeletons and empty states
- Product page with strength, composition, a **Prescription required** badge and notice, quantity selector and related products
- Server-rendered and cached with ISR (5 minutes), refreshed instantly when an admin edits the catalogue

**Cart and checkout**
- Cart works for guests (Zustand + localStorage), opens as a drawer, and is merged into the saved server cart on login
- Checkout: pick or add a delivery address, choose Cash on delivery or demo UPI, review items. Prescription items show a notice ("upload prescription: coming soon")
- Orders are placed in one database transaction that checks and reduces stock, so the last unit can never be sold twice

**Accounts**
- Google sign-in (OAuth 2.0) and email/password; JWT kept in an `httpOnly` cookie
- Profile (name, phone, avatar), address book (add, edit, set default, delete)
- **Medicine history:** order count and spend, a *frequently bought* list computed from order items, a month-by-month order timeline, and **Reorder** for any past order

**Admin** (`/admin`, role-protected)
- Overview: revenue, orders by status, low and out-of-stock medicines
- Medicines: search, stock filter, inline stock editing, add and edit with validation
- Orders: filter by status and move them Confirmed → Shipped → Delivered, or cancel (stock is returned)

**AI Health Assistant (scaffold)**
- Floating "Ask Dawa" button and chat panel labelled *Beta — coming soon*, wired to a stub `POST /api/ai/chat`
- The stub already sends red-flag symptoms (e.g. chest pain) to emergency advice instead of products

**Design**
- Marketplace layout in the style of Indian e-pharmacies (Tata 1mg, PharmEasy): delivery pincode, a wide search bar, a category strip, an offer carousel, product rails, a filter sidebar and a 3-column product page with a sticky buy box
- Generated pack shots (`PackShot`): every product gets SVG packaging that matches its dosage form (carton and blister strip, amber bottle, tube, dropper) with its own name, strength and brand printed on it. No stock photos and no real brand imagery. An admin can still paste an `https://` photo link
- Inter throughout, brand blue `#0a6cbf`, green for savings, red only for prescription items and errors

**Quality floor**
- Mobile first and checked at 360, 768, 1024 and 1440 px: no horizontal scroll, tap targets of at least 44 px, bottom tab bar on phones
- Visible keyboard focus, `prefers-reduced-motion` respected, form errors linked to their fields for screen readers
- Toasts, skeletons, empty and error states throughout

---

## Tech stack

| Layer    | Choice |
| -------- | ------ |
| Client   | Next.js 16 (App Router, TypeScript), Tailwind CSS v4, shadcn/ui conventions + Radix, Zustand, TanStack Query, React Hook Form + Zod, lucide-react, sonner |
| Server   | Node.js 22, Express 5 (TypeScript, ESM), Zod, Helmet, CORS, express-rate-limit, morgan, Passport (Google OAuth 2.0), jsonwebtoken, bcryptjs |
| Database | PostgreSQL with Prisma 7 (`@prisma/adapter-pg`); Neon in production |
| Hosting  | Vercel (client), Render (API), Neon (database) |

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["Next.js pages<br/>React + TanStack Query"]
        Cart["Zustand cart<br/>(localStorage)"]
    end

    subgraph Vercel["Vercel: Next.js 16"]
        RSC["Server Components<br/>ISR, tag 'catalog'"]
        Proxy["proxy.ts<br/>route guard"]
        Rewrite["/api/* rewrite"]
        Reval["POST /api/revalidate"]
    end

    subgraph Render["Render: Express 5 API"]
        MW["helmet · cors · rate limit<br/>zod validate · requireAuth · requireRole"]
        Routes["routes → controllers → services"]
        Passport["Passport<br/>Google OAuth 2.0"]
    end

    DB[("Neon PostgreSQL<br/>Prisma 7")]
    Google["Google OAuth"]

    UI -- "same-origin /api (httpOnly cookie)" --> Rewrite
    UI --> Proxy
    Rewrite --> MW
    RSC -- "server fetch, cached" --> MW
    MW --> Routes
    Routes --> DB
    Passport <--> Google
    Routes -. "after admin edits / orders" .-> Reval
    Reval -. "revalidateTag('catalog')" .-> RSC
    Cart <-. "merge on login, sync" .-> Rewrite
```

**Request flow for a logged-in action:** the browser calls `/api/...` on the Vercel origin. Next.js rewrites the call to Express, so the auth cookie is first-party and works without third-party cookie settings. Express validates the input with Zod, verifies the JWT, reloads the user's role from the database, and returns `{ success, data, message }`.

**Order placement:**

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Express
    participant D as Postgres
    C->>A: POST /api/orders {addressId, items, paymentMethod}
    A->>D: BEGIN
    A->>D: address belongs to user?
    loop each item
        A->>D: UPDATE stock = stock - n WHERE id = ? AND stock >= n
        alt 0 rows updated
            A->>D: ROLLBACK
            A-->>C: 409 "Only 2 left…"
        end
    end
    A->>D: INSERT order (PENDING) + items (DB prices)
    A->>A: mock payment approves
    A->>D: UPDATE order → CONFIRMED, clear ordered items from cart
    A->>D: COMMIT
    A-->>C: 201 order
```

---

## Local setup

**Prerequisites:** Node.js 20.19 or newer, and PostgreSQL (local, or a free [Neon](https://neon.tech) project).

```bash
# 1. API
cd server
cp .env.example .env        # set DATABASE_URL and JWT_SECRET at minimum
npm install                 # also runs `prisma generate`
npx prisma migrate deploy   # creates the tables
npm run seed                # 6 categories, 25 medicines, demo user, admin, sample orders
npm run dev                 # http://localhost:5000/api/health

# 2. Web app (second terminal)
cd client
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

**Google sign-in (optional locally).** In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), create an OAuth client ID of type *Web application*:

- Authorised JavaScript origin: `http://localhost:3000`
- Authorised redirect URI: `http://localhost:3000/api/auth/google/callback`

Put the ID and secret in `server/.env`. Without them, the Google button explains that Google sign-in isn't set up, and email login keeps working.

### Scripts

| Where  | Script | What it does |
| ------ | ------ | ------------ |
| server | `npm run dev` | API with hot reload (tsx) |
| server | `npm run build` / `start` | Compile to `dist/` and run it |
| server | `npm run migrate:dev` | Create and apply a migration after schema changes |
| server | `npm run seed` | Re-run the seed (idempotent) |
| server | `npm run typecheck` | Type-check API, seed and Prisma config |
| server | `npm run studio` | Prisma Studio |
| client | `npm run dev` / `build` / `start` | Next.js |
| client | `npm run lint` / `typecheck` | ESLint (Next.js + TypeScript rules) / `tsc` |

---

## Environment variables

**`server/.env`**

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `DATABASE_URL` | yes | Postgres connection string. On Neon, use the **pooled** string (host contains `-pooler`). |
| `DIRECT_URL` | Neon only | Direct (non-pooled) string, used by Prisma migrations. Leave empty locally. |
| `JWT_SECRET` | yes | At least 32 random characters. |
| `JWT_EXPIRES_IN` | no | Session length, default `7d`. |
| `COOKIE_NAME` | no | Default `dawa_token`. Must match `AUTH_COOKIE_NAME` on the client. |
| `CLIENT_URL` | yes | Public URL of the web app (CORS and OAuth redirects). |
| `API_PUBLIC_URL` | yes | URL the browser uses to reach the API. Because of the rewrite, this is the **web app URL**. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | Enables "Continue with Google". |
| `REVALIDATE_SECRET` | no | Shared with the client. Refreshes cached shop pages immediately after admin edits and orders. |
| `PORT`, `NODE_ENV` | no | Defaults `5000`, `development`. |
| `SEED_*` | no | Demo account credentials used by the seed. |

**`client/.env.local`**

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `API_URL` | yes | Where Next.js forwards `/api/*` (server side only), e.g. `http://localhost:5000`. |
| `NEXT_PUBLIC_SITE_URL` | no | Public URL of the app, for metadata. |
| `AUTH_COOKIE_NAME` | no | Must match the server's `COOKIE_NAME`. |
| `REVALIDATE_SECRET` | no | Same value as on the server. |

All secrets live in `.env` files, which are ignored by git. Only the `.env.example` files are committed.

---

## API reference

Base path `/api`. Every response has the shape `{ success: boolean, data: T | null, message: string }`. Validation errors also include `details.fieldErrors`.

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |
| GET | `/health` | | API and database status |
| GET | `/auth/google` | | Start Google OAuth (`?next=/path`) |
| GET | `/auth/google/callback` | | OAuth callback; sets the session cookie |
| POST | `/auth/register` | | `{ name, email, password }` |
| POST | `/auth/login` | | `{ email, password }` |
| POST | `/auth/logout` | | Clears the session cookie |
| GET | `/auth/me` | user | Current user |
| GET | `/medicines` | | `q`, `category`, `sort` (`newest`, `price-asc`, `price-desc`, `name`), `page`, `limit`, `featured` |
| GET | `/medicines/bestsellers` | | Top medicines by units sold |
| GET | `/medicines/:slug` | | Detail + related items |
| GET | `/categories` | | Categories with product counts |
| GET | `/cart` | user | Saved cart at current prices |
| POST | `/cart` | user | Merge a browser cart (login) |
| PATCH | `/cart` | user | Set quantities (`qty: 0` removes) |
| DELETE | `/cart`, `/cart/:medicineId` | user | Clear the cart, or remove one item |
| POST | `/orders` | user | Place an order (transactional) |
| GET | `/orders/me` | user | Your orders, paginated |
| GET | `/orders/:id` | user | One order (yours, or any if admin) |
| POST | `/orders/:id/reorder` | user | Add a past order to the cart |
| GET, PATCH | `/users/me` | user | Read or update profile |
| GET, POST | `/users/me/addresses` | user | List or add addresses |
| PATCH, DELETE | `/users/me/addresses/:id` | user | Edit or delete an address |
| GET | `/users/me/medicine-history` | user | Stats + frequently bought |
| GET | `/admin/summary` | admin | Dashboard figures |
| GET, POST | `/admin/medicines` | admin | List (`q`, `stock`, `page`) or create |
| GET, PATCH, DELETE | `/admin/medicines/:id` | admin | Read, update or delete |
| PATCH | `/admin/medicines/:id/stock` | admin | `{ stock }` |
| GET | `/admin/orders` | admin | All orders (`status`, `page`) |
| PATCH | `/admin/orders/:id/status` | admin | `{ status }`, validated transitions |
| POST | `/ai/chat` | | Stub assistant reply |

---

## Key design decisions

- **Cookie through a rewrite instead of cross-site cookies.** `next.config.ts` rewrites `/api/*` to Express, so the browser only ever sees the Vercel origin. The JWT cookie can be `httpOnly; SameSite=Lax; Secure` with no third-party cookie problems.
- **The proxy guards routes; the API enforces access.** `client/src/proxy.ts` (Next.js 16's name for middleware) reads only the token's expiry and role to decide where to send people. It never holds the secret. The API verifies every request and re-reads the role from the database, so a demoted admin loses access immediately.
- **OAuth without sessions.** Passport runs with `session: false`. A random `state` value in a short-lived cookie blocks CSRF on the callback. A Google login is linked to an existing account only when Google has verified the email.
- **Money is never trusted from the client.** Prices are read inside the order transaction and stored per item as `priceAtPurchase`. Orders keep a copy of the delivery address (`shippingAddress`), so editing or deleting an address never changes history.
- **No overselling.** Stock is reduced with a conditional `UPDATE … WHERE stock >= n` inside the transaction. Tested by firing two orders for the last unit at the same time: exactly one succeeds.
- **History is preserved.** Medicines that appear in orders can't be deleted (`onDelete: Restrict`); admins set stock to 0 instead. Cancelling an order returns stock in the same transaction and can only happen once.
- **Caching.** Catalogue fetches are tagged `catalog` with 5-minute ISR. Product pages are pre-rendered at build. Express pings `POST /api/revalidate` (shared secret) after admin edits and orders.
- **Efficient queries.** Every Prisma query selects only the fields it needs. Lists are paginated. Indexes cover `Medicine(slug)` (unique), `Medicine(categoryId)`, `Medicine(price)` and `Order(userId, createdAt)`.
- **Security basics.** Helmet, strict CORS, a global rate limit plus tighter limits on login, orders and chat, bcrypt (cost 12), and login rejections that take the same time whether the email exists or not. Zod validates every request body, query and route parameter.

---

## AI Health Assistant (planned design)

The UI and the `POST /api/ai/chat` endpoint exist today. The endpoint returns a placeholder, apart from the safety checks described below.

**Goal:** a customer describes a common, mild symptom ("blocked nose", "acidity after meals") and the assistant suggests **over-the-counter products from this catalogue only**, with a disclaimer every time.

```mermaid
flowchart LR
    Q["User question"] --> RF{"Red-flag check<br/>(chest pain, overdose, self-harm…)"}
    RF -- yes --> EM["Emergency advice: call 112,<br/>Tele-MANAS 14416. No products."]
    RF -- no --> E["Embed question"]
    E --> V[("pgvector search over<br/>medicine embeddings<br/>WHERE requiresPrescription = false<br/>AND stock > 0")]
    V --> L["LLM (Gemini or OpenAI)<br/>system prompt: OTC only, no diagnosis,<br/>no dosing beyond the label"]
    L --> P["Post-check: drop any product id<br/>not in the retrieved OTC set"]
    P --> R["Reply + product cards + disclaimer<br/>+ 'see a doctor if…' guidance"]
```

1. **Index.** Enable `pgvector` on Neon and add an `embedding vector(768)` column (a `MedicineEmbedding` table) built from name, composition, description and tags. Re-embed when an admin edits a medicine.
2. **Retrieve.** Search for the top 5 to 8 nearest medicines, filtered in SQL to `requiresPrescription = false AND stock > 0`. Prescription drugs are never retrieved, so the model can't recommend them.
3. **Generate.** A fixed system prompt makes the model: answer only from the retrieved products, never diagnose, never give doses beyond "follow the label", never mention prescription medicines, and always advise seeing a doctor for severe, persistent, recurring symptoms or for children, pregnancy and long-term conditions.
4. **Verify.** The server checks the model's output and keeps only product ids from the retrieved OTC set, then returns them as product cards linking to the shop.
5. **Guard rails that already exist in the stub:** an emergency keyword check that runs before any model call, a disclaimer on every reply, a 500-character input limit, and rate limiting (10 per minute).
6. **Privacy.** Questions are not stored by default. Only anonymous counts would be logged.

---

## Deployment

**1. Database: Neon**
- Create a project in the Singapore or Mumbai region.
- Copy two connection strings: the **pooled** one (`…-pooler…`, used as `DATABASE_URL`) and the **direct** one (`DIRECT_URL`).

**2. API: Render**
- In Render, choose New → Blueprint and select this repo. `render.yaml` sets up the `server/` service. The build runs `npm ci --include=dev && npm run build && npx prisma migrate deploy`.
- Fill in `DATABASE_URL`, `DIRECT_URL`, `CLIENT_URL` and `API_PUBLIC_URL` (both are your Vercel URL), the Google keys and `REVALIDATE_SECRET`. `JWT_SECRET` is generated for you.
- Seed once from your machine: `DATABASE_URL=<neon direct url> npm run seed`.

**3. Web app: Vercel**
- Import the repo with **Root Directory** set to `client`.
- Set `API_URL` (your Render URL, e.g. `https://dawa-api.onrender.com`), `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET` and `AUTH_COOKIE_NAME`.
- Product pages are pre-rendered at build time, so deploy the API first. If the API is down during the build, pages render on their first visit instead.

**4. Google OAuth**
- Add the Vercel URL as an authorised origin.
- Add `https://<your-app>.vercel.app/api/auth/google/callback` as a redirect URI.

> Render's free plan sleeps after inactivity, so the first request can take around 30 seconds.

---

## Project structure

```
client/                      Next.js 16 app
  src/app/(shop)/            storefront, cart, checkout, orders, account, admin
  src/app/(auth)/            login, signup
  src/app/api/revalidate/    on-demand cache refresh (the only Next.js API route)
  src/components/            ui/ (shadcn-style), medicine/, cart/, checkout/, account/, admin/, assistant/
  src/hooks/ lib/ store/     data hooks, API client, Zustand stores
  src/proxy.ts               route guard
server/                      Express 5 API
  prisma/                    schema.prisma, migrations/, seed.ts
  src/config/                env (zod), prisma client, passport
  src/routes/ controllers/ services/ validators/ middlewares/ utils/
render.yaml                  Render blueprint for the API
```

---

## Medical content policy

- Product descriptions are generic and factual: what the medicine is commonly used for, its form, and a reminder to follow the label or a doctor's advice. Brand names are fictional.
- Prescription-only medicines are flagged on cards, product pages, the cart, checkout and orders.
- The AI assistant is designed never to suggest them.
- The site footer states that information on the site is not a substitute for advice from a doctor or pharmacist.
