# Working on this app

## Interface

Always build the interface from shadcn components, styled once and reused.

1. **Tokens.** Colours, radii, shadows and type live in `app/app.css`, under
   shadcn's own variable names, for the light and the dark theme.
2. **`app/components/ui`.** The shadcn components. Add a missing one with
   `npx shadcn@latest add <name>`, then style it here with the tokens. A
   different look is a typed `cva` variant, such as `<Button variant="outline">`
   or `<Badge variant="short">`.
3. **`app/components`.** What this app repeats, composed from `ui`: `Page`,
   `SectionCard`, `ChartCard`, `MetricCard`, `ForecastBadge`, `EmptyState`,
   `DataTable`, `InputField`, `TruncatedText` (product and material names in lists).
4. **`app/routes`.** Pages compose those and add layout classes only: grid,
   flex, gap, width and what to hide on small screens.

Never restyle a component on a page. If a page needs another look, add a
variant. `app/.server/architecture.spec.ts` checks this.

Light is the default theme, whatever the system uses. Check changes in both
themes, on a phone and on a desktop.

## Code

- `authenticate(request)` is the first statement of every loader and action.
- `domain` imports nothing but Zod. `application` does not know about
  `infrastructure`.
- Formulas live in tested services, not in components.
- The demo has no database, never saves and never contacts Shopify.

## Checks

```
npm run typecheck
npm test
npm run build
```
