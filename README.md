# Material Stock

Shopify tells a small maker what they sold. It does not tell them what it cost to make, how many more they can build, or what to buy first. Material Stock adds that missing layer: raw materials, a bill of materials for each variant, and a production planner on top.

**[Live demo](https://shopify-stock-integration.vercel.app)** with sample data, no account needed.

[![CI](https://github.com/icarboni/material-stock/actions/workflows/material-stock-ci.yml/badge.svg)](https://github.com/icarboni/material-stock/actions/workflows/material-stock-ci.yml)

![Dashboard with revenue, build capacity and materials to reorder](docs/screenshots/dashboard.png)

## What it does

- **Production planner.** Choose variants and quantities to see shortages, suggested purchases, cost and margin. The plan lives in the URL, so it can be shared, and it works without JavaScript.
- **Cost and margin** per variant, from its bill of materials.
- **Build capacity**: how many units today's stock allows, and which material runs out first.
- **Dashboard** with weekly revenue, stock value and materials to reorder.
- **Shopify sync** for products and orders through the GraphQL Admin API.
- **Shipping labels** as a print-ready 5 × 3 cm PDF.

| Planner | Bill of materials |
| --- | --- |
| ![Planner showing two materials short, in dark mode](docs/screenshots/planner-dark.png) | ![Bill of materials with the limiting material marked](docs/screenshots/bill-of-materials.png) |

<p>
  <img src="docs/screenshots/mobile-dashboard.png" width="260" alt="Dashboard on a phone">
  <img src="docs/screenshots/mobile-planner.png" width="260" alt="Planner on a phone, in dark mode">
</p>

## Architecture

The server code in `app/.server/material-stock` is hexagonal. The domain is plain TypeScript and knows nothing about React Router, Prisma or Shopify.

```mermaid
flowchart LR
  Routes["Routes<br>loaders and actions"] --> App["Application<br>use cases"]
  App --> Domain["Domain<br>costing, capacity, planning<br>and repository ports"]
  Prisma["Prisma repositories"] -.implements.-> Domain
  Memory["In-memory repositories"] -.implements.-> Domain
  Shopify["Shopify gateways"] -.implements.-> Domain
  Prisma --> PG[(PostgreSQL)]
  Shopify --> API["Shopify Admin API"]
```

[`inversify.config.ts`](app/.server/inversify.config.ts) is the only place that picks implementations. [`architecture.spec.ts`](app/.server/architecture.spec.ts) fails the build if an inner layer imports an outer one.

### Design decisions

**The demo needs no database.** Swapping PostgreSQL for the in-memory repositories is one decision in the composition root. The public demo therefore costs nothing to run, and visitors cannot damage its data. The same repositories back the unit tests.

**Demo rules are enforced where dependencies are wired, not in each page.** In demo mode the container binds repositories that refuse writes and a Shopify gateway that refuses to connect, so a new page cannot forget the rule.

**Every loader and action authenticates itself.** React Router lets a client request one loader on its own, so a check in the root loader protects nothing else. A test checks that each handler starts with `authenticate(request)`.

**Configuration fails closed.** Outside demo mode, a production server refuses to start without a database and a private session secret.

**Plans share stock.** Two variants can each be buildable alone and impossible together. The planner adds up needs across the whole plan before it compares them with stock.

**Unknown is not zero.** A variant without a bill of materials shows an unknown cost, not a 100% margin, and a plan that contains one is never reported as buildable.

**Purchases follow an order-up-to policy.** When a plan leaves a material at or below its reorder point, the suggestion covers the shortage and refills stock to twice that point.

## Run it

Requires Node 22. The demo needs nothing else:

```bash
npm install
cp .env.sample .env
npm run db:generate
npm run dev
```

Open http://localhost:5173.

<details>
<summary>With PostgreSQL</summary>

Set `DATABASE_URL` in `.env`, then:

```bash
npm run db:deploy
npm run db:seed
```

Seeding replaces all data in the database, so it only runs with `DEMO_MODE="true"`. `docker compose up --build` in `docker/` starts the app and a seeded database together on http://localhost:3000.

</details>

<details>
<summary>With a Shopify store</summary>

Set `DEMO_MODE="false"` and fill in the variables described in [`.env.sample`](.env.sample). Then sign in through Shopify and use "Sync from Shopify" on the Products and Orders pages.

</details>

## Tests

```bash
npm run test:ci
npm run typecheck
```

Unit tests cover the domain rules, use cases, configuration, authentication and Shopify response mapping, without a database or network. CI also applies the migrations to a real PostgreSQL, checks that they match the Prisma schema, and runs the seed.

## Known limits

- Bills of materials are read-only in the interface and are entered in the database.
- Margins cover materials only, not labour, fees or shipping.
- Prices use floating point columns, rounded to cents by the domain. Decimal columns would be the next step for accounting.
- The Shopify access token is kept in a signed, HTTP-only cookie. Storing it encrypted on the server would be better for more than one user.
- The Shopify sync is tested with sample API responses. This version has not yet run against a live store.
- Syncing adds new orders but does not update ones already stored.

## Built with

React Router 7, React 19, TypeScript, Tailwind CSS 4, Radix UI, TanStack Table, Prisma, PostgreSQL, InversifyJS, Zod, Vitest.

[MIT licence](LICENSE)
