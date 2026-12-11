# PizzaHub — Architecture

Two separate projects, one contract:

| Project | Role | Tech |
|---|---|---|
| `pizzahub-client` | UI (this repo) | Next.js 16 (App Router), React 19, Tailwind 4, shadcn/ui, Better Auth |
| `pizzahub-server` | API (sibling repo) | Express 5, MongoDB driver 7, CORS, JWT (planned) |

They communicate only over HTTP/JSON — no shared code, no shared `node_modules`.

## API communication strategy

```
Browser ──▶ Next.js (BFF for auth: /api/auth/*)
        └─▶ Express API (NEXT_PUBLIC_API_URL, default http://localhost:5000)
```

1. **All** backend calls go through `src/lib/api.ts` (`api.get/post/…` or `apiFetch`).
   It owns the base URL, `credentials: "include"`, `cache: "no-store"` and envelope parsing.
2. Base URL comes from `NEXT_PUBLIC_API_URL` (never hardcoded beyond the localhost fallback).
3. Every response uses one envelope:

```json
{ "success": true,  "data": { } }
{ "success": false, "message": "…", "errors": { } }
```

4. On failure `apiFetch` throws `ApiClientError` (`message`, `status`, `errors`)
   — components catch one error type everywhere.
5. Types for the envelope live in `src/types/api.ts`.

## Frontend structure

```
src/
├── app/                  # routes only (layouts, pages, API routes)
├── components/
│   ├── ui/               # shadcn-generated — never hand-edit, never import outside features directly
│   ├── layout/           # app shell, navbar, footer, sidebar
│   └── shared/           # reusable, domain-agnostic components
├── features/             # one folder per domain (menu, cart, orders, auth, admin…)
│   └── <feature>/        #   components/ + hooks/ + actions.ts (colocated)
├── lib/                  # api.ts (HTTP), auth.ts (Better Auth server), auth-client.ts, utils.ts
├── hooks/                # generic hooks (use-mobile, …)
├── providers/            # client providers (session, theme, toasts) — wired in layout later
├── types/                # shared TS types (api.ts envelope, domain types later)
└── app/api/auth/[...all] # Better Auth handler (do not touch)
```

**Rules**

- Pages stay thin: they compose `features/*` + `components/*`.
- Feature code never reaches into another feature's folder — export through the feature's `index.ts`.
- Server-only code (`lib/auth.ts`, DB access) must never be imported by client components.
- `components/ui/*` is registry code: regenerate with `npx shadcn add …` instead of editing.

## Backend structure (see `pizzahub-server/README.md`)

```
index.js  →  env validation → MongoDB connect → app.listen → graceful shutdown
src/
├── app.js          # middleware order: json → cors → routes → 404 → errorHandler
├── config/         # env.js (validation), db.js (client singleton, getDb())
├── routes/         # central registry — new feature routers mount here
├── controllers/    # handlers use asyncHandler + sendSuccess/sendError
├── middleware/      # cors (allowlist), notFound, errorHandler
└── utils/          # apiResponse (envelope), redact (log scrubbing)
```

## Environment variables

Templates: `.env.example` in each project (real `.env` files are gitignored).

| Project | Key | Purpose |
|---|---|---|
| client | `BETTER_AUTH_SECRET` | Better Auth secret (server only, never `NEXT_PUBLIC_`) |
| client | `BETTER_AUTH_URL` | Better Auth base URL |
| client | `MONGODB_URL` | Better Auth MongoDB adapter |
| client | `NEXT_PUBLIC_BASE_URL` | This app's public URL |
| client | `NEXT_PUBLIC_API_URL` | Express API base URL |
| server | `MONGODB_URL` | API database |
| server | `CLIENT_URL` | CORS allowlist (comma-separated) |
| server | `PORT`, `NODE_ENV` | listeners/runtime |

## Running both projects

```bash
# terminal 1 — API (http://localhost:5000)
cd pizzahub-server && npm run dev

# terminal 2 — UI (http://localhost:3000)
cd pizzahub-client && npm run dev
```

## Roadmap (not yet implemented)

- **Phase 2** — auth: Google OAuth + roles (customer/vendor/admin), `src/middleware.ts` guards, providers
- **Phase 3** — backend feature routes (menu, orders, vendors, admin) + JWT middleware
- **Phase 4** — feature folders (menu, cart, dashboards), responsive layouts, motion
- **Phase 5** — Stripe Checkout + webhook (raw-body signature verification)
- **Phase 6** — hardening, polish, docs
