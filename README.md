<div align="center">
  <img src="docs/icon.svg" width="96" alt="">
  <h1>StockMaker</h1>
  <p><strong>Know what you have, what it costs and what you can make.</strong><br>
  Materials and production planning for small makers who sell on Shopify.</p>
  <p><a href="https://shopify-stock-integration.vercel.app"><strong>Try the live demo</strong></a> · sample data, no account needed</p>
  <p><a href="https://github.com/icarboni/material-stock/actions/workflows/material-stock-ci.yml"><img src="https://github.com/icarboni/material-stock/actions/workflows/material-stock-ci.yml/badge.svg" alt="CI"></a></p>
</div>

![Home page with sales, best sellers and materials running out](docs/screenshots/dashboard.png)

Shopify tells a small maker what they sold. It does not tell them what it cost to make, how many more they can build, or what to buy first. StockMaker adds that missing layer: raw materials, a bill of materials for each variant, and a production planner on top.

## What it does

- **Production planner.** Choose variants and quantities, or fill the plan from the last 30 days of sales, to see shortages, suggested purchases, cost and margin. The plan lives in the URL, so it can be shared, and it works without JavaScript.
- **Run-out forecast.** How many days each material will last at the current rate of sales, and the last day to reorder it, given the supplier's lead time.
- **Analytics.** Best sellers, most profitable products, share of sales, revenue against the previous period, and slow movers.
- **Purchasing.** What to buy, spend by supplier, and how the price of each material has changed.
- **A page for every product**, with its sales, cost, margin and materials.
- **Build capacity**: how many units today's stock allows, and which material runs out first.
- **Shopify sync** for products and orders through the GraphQL Admin API.
- **Everyday tools**: quick search with Cmd+K, stock editing, order search and filters, and CSV export.

| Analytics | Production planner |
| --- | --- |
| ![Analytics with best sellers and revenue over time](docs/screenshots/analytics.png) | ![Planner showing materials that are short, in the dark theme](docs/screenshots/planner-dark.png) |

| Purchasing | Bill of materials |
| --- | --- |
| ![Purchasing with the reorder list and spend by supplier](docs/screenshots/purchasing.png) | ![Bill of materials with the limiting material marked](docs/screenshots/bill-of-materials.png) |

<p>
  <img src="docs/screenshots/mobile-dashboard.png" width="260" alt="Home page on a phone">
  <img src="docs/screenshots/mobile-planner.png" width="260" alt="Planner on a phone">
</p>

## Architecture

The server code in `app/.server/material-stock` is hexagonal. The domain is plain TypeScript and knows nothing about React Router, Prisma or Shopify.

```mermaid
flowchart LR
  Routes["Routes<br>loaders and actions"] --> App["Application<br>use cases"]
  App --> Domain["Domain<br>costing, planning, sales, forecasts<br>and repository ports"]
  Prisma["Prisma repositories"] -.implements.-> Domain
  Memory["In-memory repositories"] -.implements.-> Domain
  Shopify["Shopify gateways"] -.implements.-> Domain
  Prisma --> PG[(PostgreSQL)]
  Shopify --> API["Shopify Admin API"]
```

[`inversify.config.ts`](app/.server/inversify.config.ts) is the only place that picks implementations. [`architecture.spec.ts`](app/.server/architecture.spec.ts) fails the tests if an inner layer imports an outer one.

### Design decisions

**The demo needs no database.** Swapping PostgreSQL for the in-memory repositories is one decision in the composition root. The public demo, with a year of sample orders, therefore costs nothing to run, and visitors cannot damage its data. The same repositories back the unit tests.

**Demo rules are enforced where dependencies are wired, not in each page.** In demo mode the container binds repositories that refuse writes and a Shopify gateway that refuses to connect, so a new page cannot forget the rule.

**Every loader and action authenticates itself.** React Router lets a client request one loader on its own, so a check in the root loader protects nothing else. A test checks that each handler starts with `authenticate(request)`.

**Configuration fails closed.** Outside demo mode, a production server refuses to start without a database and a private session secret.

**Plans share stock.** Two variants can each be buildable alone and impossible together. The planner adds up needs across the whole plan before it compares them with stock.

**Unknown is not zero.** A variant without a bill of materials shows an unknown cost, not a 100% margin, and a plan that contains one is never reported as buildable.

**A sale is defined once.** Best sellers, product pages, the forecast and the planner all count sold items with the same domain function, which leaves out cancelled orders. The rule cannot drift between pages.

**The forecast is simple enough to explain.** Daily use is the last 60 days of sales multiplied by each bill of materials. A shop with less history is averaged over the days it has, with a minimum of 14, so a few early sales don't cause a false alarm.

**Purchases cover the delivery time.** The suggestion lasts until the delivery arrives and 30 days beyond, or refills stock to twice the reorder point, whichever is more.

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
- Selling or building something does not reduce material stock. Stock is updated by counting it.
- Profit is the price paid minus today's material cost, before labour, fees and shipping. Shopify prices may include tax.
- The forecast assumes that recent sales continue, so it does not know about seasons.
- Orders saved before order lines were added need a new sync to appear in product sales.
- Prices use floating point columns, rounded to cents by the domain. Decimal columns would be the next step for accounting.
- The Shopify access token is kept in a signed, HTTP-only cookie. Storing it encrypted on the server would be better for more than one user.
- The Shopify sync is tested with sample API responses. This version has not yet run against a live store.

## Built with

React Router 7, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Recharts, TanStack Table, Prisma, PostgreSQL, InversifyJS, Zod, Vitest.

[MIT licence](LICENSE)
