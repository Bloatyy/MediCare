# MediCare+

MediCare+ is an online pharmacy ordering system. Customers browse medicines and
healthcare essentials, share prescriptions, and track deliveries — backed by a
TypeScript API and a MongoDB catalogue.

This repository is an **npm workspaces monorepo** containing the complete
foundation:

| Workspace         | Stack                                   | Purpose                                    |
| ----------------- | --------------------------------------- | ------------------------------------------ |
| `apps/react-app`  | React 19 + Vite 7 + TypeScript          | Storefront (primary front end)             |
| `apps/next-app`   | Next.js 16 (App Router) + TypeScript    | Alternative storefront, same design system |
| `apps/backend`    | Express 5 + Mongoose + Zod + TypeScript | JSON API                                   |
| `packages/shared` | TypeScript                              | Shared constants, types and utilities      |

> **Project Status (All Modules 1–8 Completed):**
> MediCare+ is fully implemented across the entire stack: foundation, design tokens,
> MongoDB medicine catalogue, cookie session auth with CSRF protection, private
> prescription storage with pharmacist review workflows, persistent shopping cart,
> atomic stock reservation & checkout, orders & simulated delivery tracking,
> administrative & pharmacist management dashboards, and a complete CI verification pipeline.

## Prerequisites

- Node.js **20.19+** (Node 22 LTS recommended) — the Vite and Next toolchains
  require it.
- npm **10+** (ships with Node 20/22).
- MongoDB 6+ running locally, or a MongoDB Atlas free-tier cluster.
  The API boots without a database, but `GET /api/health/db` then reports the
  database as disconnected.

## Installation

```bash
git clone <your-repo-url>
cd online-pharmacy
npm install
```

`npm install` also runs `npm run design:tokens` (syncs the design tokens into
both front ends) and builds `@medicare/shared`, so the workspace is ready to
run immediately.

## Environment setup

```bash
cp .env.example .env
```

| Variable            | Required      | Default                                                             | Description                                               |
| ------------------- | ------------- | ------------------------------------------------------------------- | --------------------------------------------------------- |
| `NODE_ENV`          | no            | `development`                                                       | `development`                                             | `test`   | `production`                              |
| `PORT`              | no            | `4000`                                                              | Port the Express API listens on                           |
| `DATABASE_URL`      | no            | _empty_                                                             | MongoDB connection string                                 |
| `CORS_ORIGINS`      | no            | `http://localhost:5173,http://localhost:3000,http://localhost:4173` | Comma separated list of allowed browser origins           |
| `SESSION_SECRET`    | in production | _empty_                                                             | Secret that signs the CSRF tokens (32+ characters)        |
| `SESSION_TTL_HOURS` | no            | `24`                                                                | Lifetime of a session in hours                            |
| `COOKIE_SECURE`     | no            | `auto`                                                              | `auto`                                                    | `true`   | `false` — Secure attribute of the cookies |
| `COOKIE_SAMESITE`   | no            | `lax`                                                               | `lax`                                                     | `strict` | `none` — SameSite policy of the cookies   |
| `COOKIE_DOMAIN`     | no            | _empty_                                                             | Optional domain of the session cookie                     |
| `ADMIN_NAME`        | no            | _empty_                                                             | Display name of the administrator (bootstrap script only) |
| `ADMIN_EMAIL`         | no            | _empty_                                                             | Address of the administrator (bootstrap script only)      |
| `ADMIN_PASSWORD`      | no            | _empty_                                                             | Password of the administrator (bootstrap script only)     |
| `RAZORPAY_KEY_ID`     | no            | _empty_                                                             | Razorpay Key ID (`rzp_test_...` in dev/test)              |
| `RAZORPAY_KEY_SECRET` | no            | _empty_                                                             | Razorpay Key Secret paired with `RAZORPAY_KEY_ID`         |

The API validates these variables with Zod on boot. Invalid values stop the
process with a readable error; `.env` files are git-ignored and must never be
committed.

### MongoDB

Local installation:

```bash
mongod --dbpath ./data/db
```

Then set `DATABASE_URL=mongodb://127.0.0.1:27017/medicare-plus`.

MongoDB Atlas: create a free cluster, add a database user, allow your IP and
use the connection string Atlas provides:

```
mongodb+srv://<user>:<password>@<cluster>.mongodb.net/medicare-plus?retryWrites=true&w=majority
```

### Authentication

The Express API is the single authentication authority for both front ends.
It uses a server-managed session in an HTTP-only cookie:

- `POST /api/auth/register` creates a customer account and signs it in.
- `POST /api/auth/login` verifies the credentials and starts a session.
- `POST /api/auth/logout` invalidates the session on the server.
- `GET /api/auth/me` returns the current account (401 without a session).
- `GET /api/users/me` returns the profile of the current account.
- `PATCH /api/users/me` updates the name and the phone number only.
- `GET /api/admin/users` lists the accounts (administrators only).

Only the SHA-256 hash of the session token is stored in MongoDB; the raw token
exists solely in the `mc_session` cookie, which is HTTP-only and never
exposed to JavaScript. Passwords are hashed with bcrypt (cost 12) and are
never returned by the API.

The three roles are strictly separated. A customer uploads prescriptions and
reads their own history, a pharmacist reviews them in the review queue, and an
administrator manages the accounts and the platform. Only a pharmacist may
approve or reject a prescription; an administrator receives 403 on the review
routes and is never treated as a pharmacist.

State-changing requests additionally need a CSRF token. The front ends fetch
it from `GET /api/auth/csrf` and send it back in the `X-CSRF-Token` header;
the server compares it with the signed `mc_csrf` cookie.

To create a development administrator or pharmacist:

```bash
# PowerShell
$env:MEDICARE_USER_PASSWORD='a-strong-development-password'
npm run user:create --workspace @medicare/backend -- --email admin@example.com --role admin --name "Site Admin"
```

The password is read from the `MEDICARE_USER_PASSWORD` environment variable so
it never appears in the shell history, and the script refuses to run against a
production database unless `--allow-production` is passed explicitly.

### The first administrator

The very first administrator of an installation is created by a one-time
bootstrap. It reads three variables from your local `.env` file, hashes the
password with the same bcrypt implementation the API uses and assigns the
admin role on the server:

```bash
ADMIN_NAME="Site Administrator"
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<a password of at least 12 characters with a letter and a number>
```

Put those three values in the `.env` file of the repository root (the file is
git-ignored), then run:

```bash
npm run admin:create --workspace @medicare/backend
```

The script never prints the password or the hash, it is not reachable through
an API route and it never runs when the server starts. It refuses to create a
second administrator, and it reports an address that already exists without
creating a duplicate. Afterwards you sign in with the same address and
password on the normal login page and land on the administrator dashboard.

### Promoting an account that already exists

An account that was registered as a customer can be promoted to administrator
without creating a new one. The promotion changes the role of that one
account and nothing else - the id, the name, the address and the password stay
as they are:

```powershell
$env:CONFIRM_ADMIN_PROMOTION='true'
npm run user:promote-admin --workspace @medicare/backend -- --email krishnasharma262728@gmail.com
```

The confirmation is required: without `CONFIRM_ADMIN_PROMOTION=true` the
script refuses to write anything. It also refuses an address that does not
exist, an account that is already an administrator and an account with
another role. The script is not reachable through an API route, it never runs
when the server starts and it never touches a second account.

The role is read from MongoDB on every request, so the account has the
administrator permissions immediately - no new sign-in is needed.

### The cart and the checkout

The cart and the checkout belong to the customer account. The cart lives on
the server and is addressed through the session, so a customer can never read
or change the cart of somebody else; a pharmacist and an administrator
receive 403 on every cart and checkout route.

- The price, the name, the stock, the totals and the prescription readiness
  are always calculated by the API from the current catalogue. The browser
  sends the medicine id, the quantity, the delivery address and the payment
  method - nothing else.
- A medicine that needs a prescription can only be ordered when the customer
  has an approved prescription. A pending or a rejected prescription does not
  qualify. The prescription of the Module 4 model has no medicine link yet,
  so an approved prescription is counted per prescription-required cart line
  instead of being matched to one specific medicine.
- The stock is reserved with a conditional update, so the inventory can never
  go negative and two customers cannot oversell the last unit.
- `POST /api/checkout` accepts an optional `Idempotency-Key` header. A
  repeated submission answers with the order that already exists instead of
  creating a second one.
- Payment methods include Cash on Delivery (`cod`, starting as `pending`) and
  **Razorpay Test Mode** (`razorpay`) in the Next.js storefront (`/checkout`),
  which creates a Razorpay order via `POST /api/checkout/razorpay/order` and
  verifies the HMAC-SHA256 payment signature on the backend before marking the
  order `paid`. The delivery charge is 0, because no delivery tariff is defined yet.

The React storefront uses the hash routes `#/cart`, `#/checkout` and
`#/order/<orderNumber>`, the Next.js storefront the routes `/cart`,
`/checkout` and `/order/<orderNumber>`. Both use the same API, the same
cookie and the same CSRF token.

## Scripts

Run from the repository root:

| Command                                                                       | Description                                             |
| ----------------------------------------------------------------------------- | ------------------------------------------------------- |
| `npm run dev:react`                                                           | Vite dev server for the storefront (port 5173)          |
| `npm run dev:next`                                                            | Next.js dev server (port 3000)                          |
| `npm run dev:backend`                                                         | Express API with hot reload (port 4000)                 |
| `npm run dev`                                                                 | All three dev servers in parallel                       |
| `npm run admin:create --workspace @medicare/backend`                          | Create the first administrator from the environment     |
| `npm run user:promote-admin --workspace @medicare/backend -- --email <email>` | Promote one existing customer account to administrator  |
| `npm run build`                                                               | Sync tokens, then build shared, React, Next and backend |
| `npm run lint`                                                                | ESLint across every workspace                           |
| `npm run typecheck`                                                           | `tsc --noEmit` for every workspace                      |
| `npm run test`                                                                | Vitest suites for shared, React and backend             |
| `npm run format`                                                              | Prettier write                                          |
| `npm run format:check`                                                        | Prettier check (CI friendly)                            |
| `npm run design:tokens`                                                       | Copy the canonical design tokens into both front ends   |

Workspace specific commands use the same pattern, for example:

```bash
npm run dev --workspace @medicare/backend
npm test --workspace @medicare/react-app
```

### The browser origin of a front end

The API answers only the origins that are listed in `CORS_ORIGINS`, so every
front end has to be part of that list. The default covers all three local
servers:

| Front end                  | Origin                  |
| -------------------------- | ----------------------- |
| React storefront (dev)     | `http://localhost:5173` |
| Next.js storefront (dev)   | `http://localhost:3000` |
| React storefront (preview) | `http://localhost:4173` |

When an origin is missing, the browser blocks the API calls and the storefront
shows "The MediCare+ API could not be reached. Make sure the backend is
running." even though the API is running fine. Add the missing origin to
`CORS_ORIGINS` and restart the API.

The React storefront is also served from a production build, which listens on
port 4173:

```bash
npm run build
npm run preview --workspace @medicare/react-app
```

## API

| Method | Path                                       | Description                                           |
| ------ | ------------------------------------------ | ----------------------------------------------------- |
| GET    | `/api/health`                              | Liveness — API status, version, uptime, environment   |
| GET    | `/api/health/db`                           | MongoDB connection state (never exposes credentials)  |
| GET    | `/api/medicines`                           | The catalogue: search, filter, sort and paginate      |
| GET    | `/api/medicines/categories`                | The categories with their live counts                 |
| GET    | `/api/medicines/slug/:slug`                | One medicine, addressed by slug                       |
| GET    | `/api/auth/csrf`                           | Issues a signed CSRF token and its cookie             |
| POST   | `/api/auth/register`                       | Creates a customer account and starts a session       |
| POST   | `/api/auth/login`                          | Verifies the credentials and starts a session         |
| POST   | `/api/auth/logout`                         | Invalidates the session on the server                 |
| GET    | `/api/auth/me`                             | Returns the account of the current session            |
| GET    | `/api/users/me`                            | Returns the profile of the current account            |
| PATCH  | `/api/users/me`                            | Updates the name and the phone number only            |
| GET    | `/api/admin/users`                         | Account directory (administrators only)               |
| POST   | `/api/prescriptions`                       | Uploads a prescription document (customers)           |
| GET    | `/api/prescriptions/me`                    | The prescription history of the customer              |
| GET    | `/api/prescriptions/:id`                   | One prescription (owner or pharmacist)                |
| GET    | `/api/prescriptions/:id/file`              | Streams the private document                          |
| GET    | `/api/pharmacist/prescriptions`            | The review queue (pharmacists only)                   |
| GET    | `/api/pharmacist/prescriptions/:id`        | One prescription for review (pharmacists only)        |
| PATCH  | `/api/pharmacist/prescriptions/:id/review` | Approves or rejects a prescription (pharmacists only) |
| GET    | `/api/cart`                                | The cart of the signed-in customer                    |
| POST   | `/api/cart/items`                          | Adds a medicine to the cart                           |
| PATCH  | `/api/cart/items/:medicineId`              | Changes the quantity of a cart line                   |
| DELETE | `/api/cart/items/:medicineId`              | Removes one medicine from the cart                    |
| DELETE | `/api/cart`                                | Empties the cart                                      |
| GET    | `/api/checkout/summary`                    | The server-calculated summary of the checkout         |
| POST   | `/api/checkout/razorpay/order`             | Creates a Razorpay Test Mode order for the cart       |
| POST   | `/api/checkout`                            | Places the order (accepts `Idempotency-Key`)          |
| GET    | `/api/orders`                              | Authenticated customer's orders (paginated)           |
| GET    | `/api/orders/:id`                          | Order details (customer-owned or staff)               |
| POST   | `/api/orders/:id/cancel`                   | Cancels customer order with inventory restoration     |
| GET    | `/api/orders/:id/invoice`                  | Streams official customer tax invoice                 |
| GET    | `/api/staff/orders`                        | Staff order directory with status & search filters    |
| GET    | `/api/staff/orders/:id`                    | Staff order details view                              |
| PATCH  | `/api/staff/orders/:id/status`             | Role-governed order status transitions                |
| GET    | `/api/admin/overview`                      | Real-time operational database counts and metrics     |
| GET    | `/api/admin/users`                         | Paginated user directory with search and role filters |
| POST   | `/api/admin/users/pharmacist`              | Secure admin-provisioned pharmacist account creation  |
| PATCH  | `/api/admin/users/:id/status`              | Toggle user account active status                     |
| GET    | `/api/admin/medicines`                     | Catalogue & stock admin list (active & inactive)      |
| POST   | `/api/admin/medicines`                     | Create catalogue medicine with price/MRP validation   |
| PATCH  | `/api/admin/medicines/:id`                 | Edit medicine metadata and prescription requirements  |
| PATCH  | `/api/admin/medicines/:id/status`          | Toggle medicine active/inactive status                |
| PATCH  | `/api/admin/medicines/:id/stock`           | Update medicine inventory stock and pricing           |
| GET    | `/api/admin/reports`                       | Sales breakdown (paid vs COD) and inventory reports   |
| GET    | `/api/pharmacist/overview`                 | Pharmacist prescription and fulfilment quick-stats    |

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/health/db
```

Every route of the API lives under the `/api` prefix. The front ends build
their URLs with the shared `API_PREFIX` constant, so a configured base URL
may point at the origin (`http://localhost:4000`) or already include the
prefix (`http://localhost:4000/api`) — both work.

Every response uses the same envelope:

```json
{
  "success": true,
  "data": {},
  "meta": { "timestamp": "2026-01-01T00:00:00.000Z" }
}
```

Errors return `{ "success": false, "error": { "code", "message" } }` with the
appropriate HTTP status (400 validation, 404 route, 500 unexpected). A body
that is not valid JSON is answered with `400 VALIDATION_ERROR`, because it is
a mistake of the client and not a failure of the server.

## Design system

The MediCare+ tokens (colour, typography, spacing, radii, shadows, motion) live
in a single canonical file:

```
packages/shared/design-tokens/tokens.css
```

`npm run design:tokens` copies it into `apps/react-app/src/styles/tokens.css`
and `apps/next-app/app/tokens.css`, so both front ends render an identical
design without any cross-framework CSS plumbing. Run
`npm run design:tokens:check` in CI to fail when a copy is stale.

See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) for the full token reference
and component conventions.

## Project structure

```
online-pharmacy/
├── apps/
│   ├── react-app/          # React + Vite storefront
│   ├── next-app/           # Next.js App Router storefront
│   └── backend/            # Express + Mongoose API
├── packages/
│   └── shared/             # Shared constants, types, utilities, design tokens
├── docs/                   # PRD, architecture, design system, module plan
├── scripts/                # Repository tooling (design token sync)
├── .env.example
├── eslint.config.js
├── package.json
├── tsconfig.base.json
└── README.md
```

## Testing

```bash
npm run test
```

- `packages/shared` — unit tests for the shared utilities.
- `apps/react-app` — React Testing Library tests for the storefront.
- `apps/backend` — Supertest tests for the health endpoints and the Zod
  environment schema.

## Deployment (Vercel + Render)

This monorepo deploys cleanly across two Vercel projects (storefronts) and one Render web service (Express API):

1. **Backend API on Render (`render.yaml`):**
   - Connect the repository as a Blueprint (`render.yaml`) or Web Service with **Root Directory** `.`.
   - Set environment variables on Render:
     - `DATABASE_URL` (MongoDB Atlas URI)
     - `CORS_ORIGINS` (comma-separated Vercel URLs for both storefronts)
     - `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none`
     - `PRESCRIPTION_STORAGE_DRIVER=s3` (plus `S3_*` variables for persistent prescription files across restarts)
     - Optional `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`

2. **Next.js Storefront on Vercel (`apps/next-app/vercel.json`):**
   - Set **Root Directory** to `apps/next-app`.
   - Vercel automatically uses `apps/next-app/vercel.json` (`framework: "nextjs"`).
   - Set Vercel Environment Variables:
     - `API_BASE_URL` = `https://<your-render-api>.onrender.com`
     - `NEXT_PUBLIC_API_BASE_URL` = `/api` (proxied through `next.config.mjs` rewrites so session cookies stay first-party for SSR routes)

3. **React Storefront on Vercel (`apps/react-app/vercel.json`):**
   - Set **Root Directory** to `apps/react-app`.
   - Vercel automatically uses `apps/react-app/vercel.json` (`framework: "vite"`, `outputDirectory: "dist"`).
   - Set Vercel Environment Variable:
     - `VITE_API_BASE_URL` = `https://<your-render-api>.onrender.com`

## Further reading

- [docs/PRD.md](docs/PRD.md) — product goals and requirements
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the monorepo fits together
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — tokens, motion and a11y rules
- [docs/MODULE_PLAN.md](docs/MODULE_PLAN.md) — the module roadmap
