# Кабинет — демонстрационный frontend

Framework-free SPA (vanilla HTML/CSS/JS) of a retail-management personal cabinet.
All data is mock data stored in `localStorage`; there is no backend and no real
integrations, fiscalization or payments.

## Run

From the project folder:

```bash
python -m http.server 8123
```

Open <http://localhost:8123> in a browser. No npm install or network access is
required.

> If JavaScript/CSS looks stale after an update, hard-reload the page
> (Ctrl+F5) or open `index.html?nocache=1`.

## Demo routes

The app uses hash routing, so every screen is deep-linkable:

| Route | Screen |
|---|---|
| `#/login` | Sign in |
| `#/verify-email`, `#/verify-phone` | Code confirmation screens |
| `#/reports/dashboard` | Dashboard (screenshot 65) |
| `#/reports/sales` | Sales report (screenshot 73) |
| `#/reports/profit` | Profit report (always available) |
| `#/reports/totals` | Totals + virtual terminal |
| `#/shops/points` | Retail points (screenshot 66) |
| `#/shops/devices` | Cash registers: binding, close/reopen (screenshot 67) |
| `#/shops/legal-persons` | Organizations (screenshot 68) |
| `#/documents` | Documents journal (screenshot 69) |
| `#/price-tags` | Price tag constructor (restored) |
| `#/receipts` | Intake documents with product search |
| `#/products` | Categories (screenshot 70) |
| `#/products/all` | All products |
| `#/products/new`, `#/products/edit/p2` | Product form (screenshot 72) |
| `#/products/category/cat-toys` | Nested category detail |
| `#/stock` | Warehouse / hall stock |
| `#/loyalty/clients` | Clients and loyalty cards |
| `#/loyalty/program` | Three loyalty program types |
| `#/loyalty/promotions` | Promotions with margin analytics |
| `#/loyalty/customer` | Customer portal (separate layout) |
| `#/staff/cashiers`, `#/staff/shifts` | Cashiers and remote shift control |
| `#/integrations`, `#/profile` | Secondary pages |

Removed by request: **Подписки** and **Новости** are not present in navigation or
routes. The profit report is available without a subscription. The price tag
constructor has been restored, including draggable template fields.

## What is interactive

- CRUD flows for organizations, stores, registers, categories, products,
  documents, intakes, clients and cashiers.
- Cash-register binding flow: enter a code → receive a lifetime token →
  activation toast. The token can be copied.
- **Close/reopen a cash register** from its kebab menu. A closed register is
  marked «Закрыта», its «ОТКРЫТЬ КАССУ» button is disabled, and attempts to use
  it are rejected. Reopening restores normal work.
- INN lookup mock, FIAS address suggestions, nested categories (5 levels).
- Price-tag constructor: templates with draggable fields and print preview;
  product cards can print standard or template-based tags linked to scales.
- Working product photo upload (preview + saved to the product). Products
  without an uploaded photo use `default_image.png` (named `default_image`).
  Product thumbnails currently display emojis as before.
- New product VAT defaults to 0; any custom value can be typed.
- Document filters are always visible; document-type labels are left aligned.
- Intake positions: searchable product picker with category filter, step +1 for
  piece goods and +0.1 for weighted goods, purchase price step 1.
- Register binding code can be generated automatically.
- Stock filter by category (including nested subcategories).
- Stock transfers, low-stock filter, document/receipt positions with totals.
- Loyalty settings for all three program types, promotions and customer portal.
- Remote shift open/close, virtual terminal with mixed payments and change.
- Toasts, modals, confirmation dialogs, kebab menus, search/filter/sort.

## Resetting demo data

Open **Профиль → СБРОСИТЬ** in the «Демо-данные» card and confirm. This clears
`localStorage` and restores the original seed data.

## Structure

```
index.html            entry point
css/base.css          tokens, shell, layout
css/components.css    buttons, forms, cards, tables, modals, toasts
css/pages.css         screen-specific styles
css/pages-extra.css   loyalty, staff, auth, profile
css/responsive.css    responsive breakpoints
js/data.js            seed data + localStorage persistence
js/icons.js           inline SVG icons
js/ui.js              shared UI helpers and shell
js/pages-*.js         screen renderers
js/actions*.js        event handlers, filters, forms
js/app.js             hash router and global listeners
frontend-tz.md        detailed specification used for implementation
```
