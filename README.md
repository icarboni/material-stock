# Material Stock

A Shopify-integrated inventory manager for small makers. It tracks the **raw materials** that go into products, the **bill of materials** for each product variant, **supplier** purchases, **customer orders** synced from Shopify, and generates **shipping-label PDFs**.

Built with React Router 7, TypeScript, Prisma/PostgreSQL and a domain-driven (hexagonal) architecture.

[![CI](https://github.com/icarboni/material-stock/actions/workflows/material-stock-ci.yml/badge.svg)](https://github.com/icarboni/material-stock/actions/workflows/material-stock-ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Why this project

A maker selling on Shopify knows their product catalogue, but not easily: *how much raw stock each product consumes, what a unit costs to build, or what they have spent with suppliers.* Material Stock connects to Shopify for products and orders, then adds the manufacturing layer Shopify doesn't have, a bill of materials linking each variant to the raw materials it's made from.

## Features

- **Dashboard** with revenue, orders, catalogue and material KPIs at a glance.
- **Products & variants** synced from Shopify via the GraphQL Admin API.
- **Raw materials** organised by category (packaging vs. product).
- **Bill of materials**: each variant is linked to the materials and quantities it consumes.
- **Supplier orders** to track material purchases.
- **Customer orders** synced from Shopify.
- **Shipping labels**: select orders and export print-ready 5×3cm labels as a PDF.
- **Light / dark theme** with no flash on load.
- **Demo mode**: run the whole app on seeded data, no Shopify account required.

## Screenshots

<!-- Add images to docs/screenshots/ and uncomment:
![Dashboard](docs/screenshots/dashboard.png)
![Materials](docs/screenshots/materials.png)
-->

_Run the app in demo mode (below) to populate it with realistic data for screenshots._

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React Router 7 (SSR), React 19, TypeScript |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| Data | TanStack Table, Zod validation |
| Backend | Prisma ORM, PostgreSQL, InversifyJS (DI) |
| Integration | Shopify Admin GraphQL API, jsPDF |
| Tooling | Vite, Vitest, Docker, GitHub Actions |

## Architecture

The server code follows a **domain-driven, hexagonal** layout under `app/.server/material-stock`:

```
domain/          Entities, value objects and repository interfaces (no framework code)
application/     Use cases / application services that orchestrate the domain
infrastructure/  Prisma repositories, Shopify adapters, database config
```

Dependencies point inward: the domain knows nothing about Prisma or Shopify. Concrete
implementations are bound to their interfaces in `app/.server/inversify.config.ts`, so a
Prisma repository can be swapped for an in-memory one (used in tests) without touching the
use cases.

## Getting started

### Option A — Docker (everything, one command)

Boots PostgreSQL and the app, runs migrations, seeds demo data and serves on
`http://localhost:3000`:

```bash
cd docker
docker compose up --build
```

This runs in **demo mode**, so no Shopify credentials are needed.

### Option B — Local

Requires Node 20+ and a PostgreSQL database.

```bash
npm install
cp .env.sample .env          # edit DATABASE_URL to point at your database
npm run db:migrate           # apply migrations
npm run db:seed              # load demo data
npm run dev                  # http://localhost:5173
```

With `DEMO_MODE="true"` in `.env`, the app skips Shopify OAuth and runs on the seeded data.
Set it to `false` and fill in the Shopify variables to connect a real (test or live) store.

### Option C — Deployed test version

You can try the deployed app with test data here: ![Test App](shopify-stock-integration.vercel.app)

## Configuration

See [`.env.sample`](.env.sample) for all variables. The essentials:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `DEMO_MODE` | `true` to run on seeded data without Shopify |
| `SESSION_SECRET` | Secret used to sign session cookies |
| `VITE_SHOPIFY_*` | Shopify app credentials (only when `DEMO_MODE=false`) |

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Type-check the project |
| `npm test` | Run unit tests (watch) |
| `npm run test:ci` | Run tests once with coverage |
| `npm run db:migrate` | Apply Prisma migrations (dev) |
| `npm run db:seed` | Seed the database with demo data |

## Testing

Unit tests use **Vitest**. The hexagonal layout keeps the domain and use cases pure, so
they're tested against an in-memory repository with the object-mother pattern (no database
required). Run them with `npm run test:ci`.

## License

[MIT](LICENSE)
