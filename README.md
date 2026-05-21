# TMS Order Management Dashboard

A frontend prototype for a Transportation Management System (TMS) order module. Built with React, TypeScript, and a mock API backed by `localStorage` so the team can evaluate UX and align backend contracts before the real API exists.

## Live demo

Deploy to [Vercel](https://vercel.com) (recommended) or Netlify:

1. Push this repo to GitHub.
2. Import the project in Vercel → Framework Preset: **Vite** → Build: `npm run build` → Output: `dist`.
3. `vercel.json` includes SPA rewrites for React Router.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
npm run lint     # ESLint
npm run format   # Prettier
```

Requires **Node.js 20+**.

## Features

| Area | Implementation |
|------|----------------|
| **Orders table** (`/orders`) | Server-style pagination (10/25/50), sort (pickup date, rate, status), status multi-filter, debounced search, skeleton/error/empty states |
| **Inline status** | Click status badge → valid transitions only; cancel requires reason |
| **Local drafts** | Banner on orders list; auto-save every 5s + on blur; `draft:{id}` + `draft:index` keys |
| **Draft workspace** (`/orders/new`) | Up to 5 tabs, full-screen form, submit → `pending` order |
| **Order detail** (`/orders/:id`) | Route summary, stops timeline, status history |
| **Edit** (`/orders/:id/edit`) | Pending orders only |
| **Mock API** | 35 seeded orders, 15 carriers, 300–800ms delay, ~5% random errors |

## Architecture

```
src/
├── api/mock/          # Mock API + localStorage persistence
├── components/        # UI (Radix-based) + feature components
├── hooks/             # React Query hooks
├── pages/             # Route-level views
├── schemas/           # Zod validation (shared with backend contract)
├── stores/            # Zustand — draft tab workspace only
├── types/             # Domain types (mirror PM spec)
└── lib/               # Status machine, formatting, draft helpers
```

### State management (why TanStack Query + Zustand)

- **TanStack Query** — Server state: orders list, detail, carriers, mutations. Gives caching, deduplication, loading/error states, and invalidation after create/update/delete without manual sync logic.
- **Zustand** — Client-only draft workspace: active tab, in-memory draft list synced to `localStorage`. Small surface area; avoids prop drilling across tab UI.

Forms use **React Hook Form + Zod** for performant inputs and a single validation schema the backend can adopt later.

### Mock API persistence

- Key: `tms:mock-data` — orders + carriers + reference sequence.
- Reseed: clear `localStorage` key or use DevTools → Application → Local Storage.

### Status machine

```
pending → in_transit → delivered (final)
        ↘ cancelled (final) ↗
```

Implemented in `src/lib/status-machine.ts` and enforced in the mock API.

## Validation rules (Zod)

- Client name, reference #, carrier required
- 2–5 stops; at least one pick-up and one drop-off
- US ZIP (`#####` or `#####-####`), 2-letter state
- Positive rate and weight
- Appointment date optional per stop

## What's missing (given more time)

- Unit/integration tests (React Testing Library, MSW)
- Virtualized table for very large datasets
- Accessible combobox (cmdk / Ariakit) for carrier search
- Optimistic updates on status change
- E2E tests (Playwright)
- i18n and dark mode
- Real auth and role-based actions
- Window appointment type UI (time range fields)
- Export orders (CSV)

## Tech stack

React 18+, TypeScript (strict), Vite 6, React Router 7, Tailwind CSS 4, Radix UI primitives, TanStack Query, Zustand, React Hook Form, Zod, ESLint, Prettier, date-fns, Sonner toasts.

## License

MIT — test assignment prototype.
