# Panel de Gastos

Free web app (PWA) to track monthly expenses in multiple currencies, with an updatable exchange rate, a monthly budget and a per-category breakdown. Live at https://panelgastos.com (Vercel).

## Language
- **Code and docs in English**: file names, components, functions, variables, hooks, CSS classes, comments and `.md` files.
- **User-facing text in Spanish**: everything the user sees (labels, buttons, messages, `aria-label`, SEO content).
- **Exception — persisted data.** `localStorage` and JSON backups use the original Spanish keys (`gastos`, `nombre`, `monto`, `moneda`, `categoria`, `fecha`, `recurrente`, `serieId`, `presupuesto`…). **Never change them.** Mapping between those keys and the English in-app names happens only in `src/utils/storage.js` (`fromStoredData` / `toStoredData`).
- Reply to the user in Spanish.

## Structure
- `panel-gastos/` — **the real app** (React 19 + Vite 8 + vite-plugin-pwa). Always work here.
  - `src/App.jsx` — root: navigation state, wires hooks to views. No business logic or large JSX.
  - `src/views/` — one view per tab: `SummaryView`, `ExpensesView`, `SuggestionsView`, `CategoriesView`, `SettingsView`.
  - `src/components/` — reusable pieces (`Header`, `BottomNav`, `ExpenseForm`, `ExpenseRow`, `BudgetTracker`, `CategoryBreakdown`, `TrendChart`, `InfoCard`, `CurrencyToggle`, `Icon`…).
  - `src/hooks/` — state and effects: `usePanelData` (persisted data), `useStats` (derived numbers), `useExpenseForm`, `useExchangeRate`, `useIpCurrencyDetection`, `usePwaInstall`, `useTheme`.
  - `src/utils/` — pure functions: `currency.js` (`formatMoney`, `convert`…), `dates.js`, `calculations.js`, `storage.js`.
  - `src/theme/` — `LIGHT_THEME` / `DARK_THEME`, `createStyles(t)` and `ThemeContext`.
  - `src/constants.js` — storage keys, currencies, palette, default categories, `VIEWS` / `NAV_ITEMS`, API URLs.
  - `src/index.css` — responsive layout, navigation, floating button and toast.
  - `index.html` — SEO (meta, Open Graph, JSON-LD), Google verification and AdSense.
  - `vite.config.js` — PWA manifest. `scripts/gen-icons.mjs` — generates the PNG icons.
  - `dist/` — build output. Do not edit.
- `panel-gastos.jsx` (repo root) — old prototype. **Do not edit.**

## Commands (from `panel-gastos/`)
- `npm run dev` · `npm run build` · `npm run lint` (oxlint) · `npm run preview`
- `node scripts/gen-icons.mjs` — regenerate PWA icons

No automated tests and no TypeScript. Before calling something done: `lint` with zero warnings + `build` passes and, for UI changes, check in the browser (light/dark, mobile/desktop).

## Project conventions
- **Separation of concerns**: calculations in `utils/` (pure) or `useStats`; persisted state in `usePanelData`; views only render and call `onX` callbacks.
- Small components, one per file, `export default`. Keep state local when only one component uses it (filters, temporary inputs).
- Styling: theme tokens (`t`) and shared styles (`s`) via `useTheme()`; no hard-coded colors that only work in one mode. Category colors via `categoryColor()`.
- Icons with `<Icon name="..." />`; amounts with `formatMoney(amount, currency)`; dates as local-time strings `YYYY-MM-DD` / `YYYY-MM` (helpers in `utils/dates.js`).
- Named constants instead of magic numbers (in `constants.js` or at the top of the module).
- Accessibility: `aria-label` on icon-only buttons and on inputs without a visible label, `role="alert"` / `"status"` on messages.
- Mobile-first. Don't add dependencies without a clear reason.
- Effects only to sync with external systems (storage, network, DOM); prefer lazy state initialization or deriving during render.

## Data and APIs
- No backend: `localStorage` under `panel-gastos-v1` (+ `panel-gastos-instalar-cerrado`).
- **Never break existing data.** New fields must be optional with a default in `fromStoredData`. Old backups must keep importing.
- `https://open.er-api.com/v6/latest/{CURRENCY}` — exchange rate. `https://ipwho.is/` — country on first visit (always fall back to the browser language).

## Agents (`.claude/agents/`)
- `code-reviewer` — reviews changes for bugs, data loss and regressions (read-only).
- `ui-ux` — design, responsive layout, accessibility, dark mode.
- `seo-pwa` — SEO, PWA, performance, AdSense/Analytics, Vercel.
- `finance-logic` — currencies, conversions, budget, categories and persistence.
