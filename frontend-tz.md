# Frontend Technical Specification — Visual Replica of a Retail Management Cabinet

> **Type:** implementation-ready frontend prompt / terms of reference (TЗ)
> **Scope:** visual frontend only — layout, design system, screens, states, interactions
> **Not in scope:** backend, real APIs, business logic, fiscalization, integrations
> **UI language:** Russian
> **Reference design:** screenshots `images/Снимок экрана (65)–(74).png`
> **Functional requirements:** `requirements.txt` (`требования.txt`)

---

## 1. Mission

You are a senior frontend engineer. Build the **frontend visual part** of a web personal account for retail management (stores, cash registers, products, documents, reports, loyalty).

The application must **reproduce the reference design** shown in the screenshots as closely as possible and **extend it to all functionality required by the product requirements**, without redesigning the reference screens. Every new screen must look like a native part of the same product.

The result is a clickable, high-fidelity frontend prototype with mock data. No backend or real integrations are implemented.

---

## 2. Execution Rules

1. **Screenshots are the single source of truth for visuals.** Match layout, proportions, colors, typography, spacing, borders, shadows, icons, states and microcopy tone.
2. **Requirements are the source of truth for scope.** Every functional area described in Section 8 must have a corresponding UI.
3. **Do not invent a new design language.** For screens missing from the screenshots, reuse existing patterns only.
4. **No backend.** All data is mocked locally; all async actions are simulated.
5. **All controls must respond.** No dead buttons, links or menu items.
6. **Desktop-first.** Reference viewport is 1920×1080; target layout 1440×900; the UI must remain usable down to 375px width.
7. **Russian UI.** Keep the reference wording style: short, businesslike, uppercase action labels.
8. **Do not use third-party brand assets.** Replace the reference logo and partner banners with neutral placeholders of the same size and visual weight.

---

## 3. Reference Sources and Priority

| Source | Used for | Priority |
|---|---|---|
| `images/Снимок экрана (65).png` | Dashboard / Reports | P0 |
| `images/Снимок экрана (66).png` | Shops — Retail points | P0 |
| `images/Снимок экрана (67).png` | Shops — Cash registers | P0 |
| `images/Снимок экрана (68).png` | Shops — Organizations | P0 |
| `images/Снимок экрана (69).png` | Documents journal | P0 |
| `images/Снимок экрана (70).png` | Products / Categories | P0 |
| `images/Снимок экрана (71).png` | Category creation modal | P0 |
| `images/Снимок экрана (72).png` | Product creation page | P0 |
| `images/Снимок экрана (73).png` | Sales report | P0 |
| `images/Снимок экрана (74).png` | Empty state / subscription gate | P0 |
| `requirements.txt` | Functional coverage | P0 |
| This document | Structure, tokens, states, acceptance | P0 |

**Conflict rule:** if a requirement contradicts a screenshot, keep the visual language and adapt the content; flag the decision in the README.

---

## 4. Recommended Tech Stack

Any modern component-driven stack is acceptable. Recommended baseline:

- **React 18 + TypeScript + Vite** (or Next.js App Router)
- **React Router** for screen routing
- **CSS Modules / Tailwind / SCSS** with centralized design tokens
- **Recharts** or **Chart.js** for donut charts
- **Lucide** icons (outline, 20/24px) or equivalent SVG set
- Optional: Storybook for the component library
- LocalStorage for prototype session state; JSON fixtures for data

Do not introduce a heavy UI kit whose default look conflicts with the reference; if used, restyle it fully.

---

## 5. Design System (extracted from the reference)

> Values below are measured approximations from the 1920×1080 screenshots. Sample the exact pixels during implementation and keep all values in one token file. Consistency matters more than the literal hex value.

### 5.1 Colors

| Token | Approx. value | Usage |
|---|---|---|
| `brand-primary` | `#00A3AD` | Top bar, primary buttons, active tab underline, links, focus |
| `brand-primary-hover` | `#008C95` | Hover / pressed states |
| `brand-primary-soft` | `#E7F6F7` | Active sidebar item, selected rows, subtle accents |
| `app-bg` | `#F2F3F5` | Content background |
| `surface` | `#FFFFFF` | Sidebar, cards, modals, header band |
| `text-primary` | `#2B2B2B` | Headings, body |
| `text-secondary` | `#7C8794` | Captions, hints, placeholders |
| `border` | `#E4E7EA` | Card borders, dividers, inputs |
| `success` | `#43A047` | Online status, success toast, positive deltas |
| `success-soft` | `#E9F5EC` | Success toast background |
| `chart-blue` | `#2F6BFF` | Cash/payment donut |
| `chart-orange` | `#F2A03D` | Card payments legend |
| `chart-green` | `#3E9B4F` | Margin donut |
| `chart-green-track` | `#DDEEDC` | Margin donut track |
| `danger` | `#D64545` | Errors, destructive actions |
| `overlay` | `rgba(0, 0, 0, 0.45)` | Modal backdrop |

### 5.2 Typography

- **Family:** `"Open Sans", "Segoe UI", Roboto, Arial, sans-serif` — match the reference letterforms.
- **H1 (page title):** 30–32px / 38px, weight 600, `text-primary`.
- **H2 (section/modal title):** 20–22px / 30px, weight 600.
- **Card title:** 15px / 22px, weight 400, `text-secondary`.
- **Metric / amount:** 26–28px / 32px, weight 600.
- **Body:** 14px / 22px, weight 400.
- **Small / caption:** 12px / 18px.
- **Sidebar item:** 14px / 20px, weight 600.
- **Button:** 12px / 16px, weight 600, **UPPERCASE**, letter-spacing 0.04em.
- **Tabs:** 13px / 16px, weight 600, **UPPERCASE**, letter-spacing 0.04em; active = 2px teal underline.
- **Table header:** 13px, weight 400, `text-secondary`; cell 14px / 20px.

### 5.3 Layout and Spacing

- **Top bar:** 56px high, teal; logo/wordmark left; user email + round avatar right.
- **Sidebar:** 232–240px wide, white, fixed; 48px nav rows; 20px icons; group divider before "Подписки"; support links pinned to the bottom.
- **Content:** light gray background; inner container max-width ≈ 1180px, centered, 24px gutters.
- **Page header band:** white; H1 + info icon, action buttons on the right; tabs row below; 1px border-bottom.
- **Cards:** white, radius 4px, 1px `border`, shadow `0 1px 2px rgba(0,0,0,.06)`, padding 24px.
- **Radius:** 2–4px for buttons, inputs, cards, modals (no large rounded corners).
- **Spacing scale:** 4 / 8 / 12 / 16 / 24 / 32 / 40px.
- **Buttons:** 40px high, horizontal padding 16–24px, uppercase label.
- **Inputs:** 40px high, label 12px, 1px border, teal focus border.
- **Tables:** 48–52px rows, 1px row dividers, sortable headers with arrows, right-aligned amounts, pagination centered at the bottom ("Страница 1").
- **Modal:** white, radius 4px, width ≈ 560px, shadow, overlay 45%, right-aligned footer with outlined "ОТМЕНА" and filled primary action.

### 5.4 Core Components

Build once, reuse everywhere:

1. **App shell:** top bar + sidebar + content + page header + tabs.
2. **Buttons:** primary filled, secondary outline, text/ghost, icon button, kebab (⋮), destructive.
3. **Tabs:** uppercase, teal underline, route-driven.
4. **Form controls:** input, search input with icon, select, textarea, checkbox, toggle switch, radio cards, file/photo upload.
5. **Data table:** sortable headers, hover row, empty state, pagination, bulk actions.
6. **Card:** basic, metric card with info tooltip, promo card with illustration, status card.
7. **Donut chart:** center value/label, legend, track color.
8. **Modal / drawer:** create/edit forms, confirmations.
9. **Toast:** success (green), error (red), with close icon.
10. **Badges/status:** green check + text ("В сети", "Актуальная версия"), warning/error variants, delta badges (+2,16).
11. **Empty state:** illustration, title, description, CTA (see screenshot 74).
12. **Info tooltip:** "i" icon next to titles.
13. **Skeleton loaders** for cards, tables, lists.
14. **Sticky form action bar** (product creation).

### 5.5 Icons and Illustrations

- Outline icons, single stroke weight, gray by default, teal when active.
- Sidebar icons: reports, shops, documents, price tag, intake, products, loyalty, integrations, subscriptions, news, support.
- Use simple flat illustrations for promo/empty-state cards (clouds, documents, clock, laptop) matching the reference mood.
- Product thumbnails may be colored placeholders or emoji-like images; they must not look broken.

---

## 6. Information Architecture

### 6.1 Navigation (sidebar order from reference)

1. Отчёты
2. Магазины
3. Документы
4. Конструктор ценников
5. Приёмка
6. Товары
7. Лояльность
8. Интеграции
9. — divider —
10. Подписки
11. Новости
12. Bottom: Техподдержка, Задать вопрос

Add **Сотрудники** (or place cashiers inside "Магазины" → "Кассы") for cashier management and remote shift control.

### 6.2 Routes and Tabs

| Route | Screen | Tabs |
|---|---|---|
| `/login` | Sign in | — |
| `/verify-email` | Email code confirmation | — |
| `/verify-phone` | Phone confirmation placeholder | — |
| `/profile` | User profile | — |
| `/reports` → `/reports/dashboard` | Reports dashboard (screenshot 65) | ОТЧЁТЫ / ПРОДАЖИ / ПРИБЫЛЬ / ИТОГИ |
| `/reports/sales` | Sales report (screenshot 73) | same |
| `/reports/profit` | Profit report / gate (screenshot 74) | same |
| `/reports/totals` | Totals | same |
| `/shops` → `/shops/points` | Retail points (screenshot 66) | ТОРГОВЫЕ ТОЧКИ / КАССЫ / ОРГАНИЗАЦИИ |
| `/shops/devices` | Cash registers (screenshot 67) | same |
| `/shops/legal-persons` | Organizations (screenshot 68) | same |
| `/documents` | Documents journal (screenshot 69) | ЖУРНАЛ ДОКУМЕНТОВ (only) |
| `/price-tags` | Price tag constructor | templates list |
| `/receipts` | Приёмка / intake | list |
| `/products` | Products & categories (screenshots 70–71) | — |
| `/products/new` | Create product (screenshot 72) | sections |
| `/products/:id` | Edit product | sections |
| `/loyalty` → `/loyalty/clients` | Clients | КЛИЕНТЫ / ПРОГРАММА / АКЦИИ |
| `/loyalty/program` | Loyalty program settings | same |
| `/loyalty/promotions` | Promotions | same |
| `/loyalty/customer` | Customer loyalty portal (separate light layout) | — |
| `/staff` | Cashiers & shifts | СОТРУДНИКИ / СМЕНЫ |
| `/integrations` | Integrations | — |
| `/subscriptions` | Subscriptions | — |
| `/news` | News | — |

Sidebar active state must follow the current section; tabs must be deep-linkable.

---

## 7. Global Shell Requirements

### 7.1 Top Bar

- Teal background, 56px.
- Left: neutral wordmark "Кабинет" with a simple geometric mark (not the reference brand logo).
- Right: round avatar + user email; click opens a small dropdown (profile, logout).
- Sticky on scroll.

### 7.2 Sidebar

- White, 232–240px, fixed below the top bar.
- Nav item: 20px outline icon + 14px semibold label, 48px height.
- Hover: light gray background.
- Active: `brand-primary-soft` background, teal text and icon; the reference active row is full-width.
- Divider between "Интеграции" and "Подписки".
- Bottom block pinned: "Техподдержка" (life-buoy icon) and "Задать вопрос" (chat icon).
- At <1024px collapse into an overlay drawer triggered by a hamburger.

### 7.3 Page Header and Tabs

- White band under the top bar, no card.
- H1 (30–32px) + small gray info icon with tooltip.
- Primary/secondary actions right-aligned; uppercase.
- Tabs below: uppercase labels, gray inactive, teal active with 2px underline; full-width bottom border.
- Content area below on `app-bg`.

### 7.4 Responsiveness

- **≥1440px:** reference layout as-is.
- **1024–1439px:** sidebar visible, content gutters shrink, 3-column card grids become 2.
- **768–1023px:** sidebar drawer; tables scroll horizontally; page actions wrap.
- **<768px:** single column; cards stack; modals become full-screen sheets; key flows usable (login, dashboard, reports, product list, client card).
- No horizontal page scroll; only inside tables.

---

## 8. Screen-by-Screen Requirements

### 8.1 Authentication and Profile

**Reference screenshots do not include auth screens.** Design them in the same visual language.

**Sign in (`/login`)**
- Centered white card on gray background (or split layout with teal brand panel).
- Fields: email, password; show/hide password; "Войти" primary button; "Забыли пароль?"; support link.
- Inline validation; loading state on submit; error toast for invalid credentials.
- Mock behavior: any non-empty credentials → `/reports/dashboard`.

**Email confirmation (`/verify-email`)**
- 6 single-digit code inputs with auto-advance and paste support.
- "Подтвердить" primary button; resend link with 60s countdown; error and success states.
- Mock behavior: any 6 digits accepted.

**Phone confirmation (`/verify-phone`)**
- Same layout as email confirmation.
- Phone input with `+7 (___) ___-__-__` mask.
- Submit button visually enabled but displays an informational state: SMS gateway is a placeholder; show a neutral "Подтверждение по телефону будет доступно позже" notice. Keep the UI ready for a future gateway.

**Profile (`/profile`)**
- User card: avatar, full name, email with "Подтверждён" badge, phone with status, role.
- Actions: edit profile, change password (modal), logout.
- Organizations membership list with links to `/shops/legal-persons`.
- Confirmation statuses for email and phone.

---

### 8.2 Dashboard / Reports — replicate screenshot 65

**Header**
- H1 = selected store name ("ITTOR" in the reference), with store switcher if multiple stores.
- Tabs: ОТЧЁТЫ (active) / ПРОДАЖИ / ПРИБЫЛЬ / ИТОГИ.
- Right: "Сегодня" date button + calendar icon (date range picker popover).

**Cards (exact composition and labels)**
1. **"Продажи за день"** — amount `14 188,30 ₽`; legend: blue square "Наличные — 14 188,30 ₽", orange square "Картой — 0 ₽"; "Денег в кассе" + amount; blue donut with "100% наличные"; buttons "В ПРОДАЖИ" (filled) and "ДЕТАЛЬНЫЙ ОТЧЁТ" (outline).
2. **"Прибыль за день"** — `2 935,35 ₽`; green donut "21 % маржа"; explanation "Валовая прибыль — это продажи минус закупочная стоимость."
3. **"Сумма возвратов"** — `0 ₽`; "Кол-во возвратов" `0`; outline button "ПЕРЕЙТИ К ВОЗВРАТАМ".
4. **Promo card** — illustration + "Создайте первую акцию за 3 минуты…" + outline button "СОЗДАТЬ АКЦИЮ".
5. **Promo card** — illustration + "Удерживайте и привлекайте постоянных клиентов…" + outline button "ДОБАВИТЬ КЛИЕНТОВ".
6. **"Средний чек"** — value + green delta badge "+2,16".
7. **"Кол-во чеков"** — value `6` + green delta badge "+6".
8. **Promo banner** — wide gradient banner (replace the partner ad with a neutral promo of the same size/weight).
- Info icons on cards with tooltips.
- Grid layout per reference: two wide cards on the first row, three cards on the second, two cards + banner on the third.

**Sales tab (screenshot 73)**
- Search "Поиск…"; filters: "от А до Я", category ("Все катер…"), operation type ("Приход"); export icon.
- List rows: product thumbnail, name, quantity with unit (`1,344 кг`, `0,5 л`, `1 шт`), price right-aligned (`672,00 ₽`).
- Extend with report summary: revenue, returns, payment split, mixed payments (cash/card/bonuses).

**Profit tab (screenshot 74)**
- Date control "Сегодня".
- If access is restricted, show a centered empty state: illustration, "Отчёт не доступен", description, primary "КУПИТЬ" button.
- If available, show profit metrics, margin chart and table.

**Totals tab**
- Summary table/cards: revenue, profit, returns, average check, receipts, taxes, payment breakdown.

**Virtual terminal / mixed payment**
- Payment modal for the sales demo: total due, payment method rows (cash, card, bonuses), add/remove row, remaining amount, validation that the sum matches the total; success and failure states; change calculation for cash.
- This is a UI demonstration only; no real terminal.

---

### 8.3 Shops — Retail Points (screenshot 66)

- H1 "Магазины" + info icon; primary outline button "НОВАЯ ТОРГОВАЯ ТОЧКА" top-right.
- Tabs: ТОРГОВЫЕ ТОЧКИ (active) / КАССЫ / ОРГАНИЗАЦИИ.
- List container ≈900px wide, centered.
- Store card: store icon, name "ITTOR", subtitle "Организация:", kebab menu; hover; click opens store detail.
- Pagination "Страница 1".
- Kebab: edit, delete (confirmation).
- **Create/edit modal:**
  - Name (required, up to 256 chars).
  - Organization select (multiple organizations supported).
  - Address field with FIAS autocomplete: suggestions dropdown, selected-address state, "Адрес подтверждён" success marker, validation error for unverified address.
  - Save/Cancel; success toast.
- Empty state with CTA.

---

### 8.4 Shops — Cash Registers (screenshot 67)

- Same header; button "НОВАЯ КАССА".
- Success toast at top of content (green, check icon, close): "Тариф активирован на кассе «TEST». Теперь вы можете пользоваться платными услугами."
- Group header = store name ("ITTOR") with horizontal divider.
- Register card: register icon, name "TEST", statuses with green check icons: "В сети", "Актуальная версия"; filled teal button "ЗАРЕГИСТРИРОВАТЬ"; kebab.
- **Bind flow (modal):**
  - Code input with format hint; "Привязать" primary button; loading and error states.
  - After binding: success state with token panel (masked token, copy button), note about lifetime token.
  - Optional informational block: token can rotate every 24 hours automatically, invisible to the client.
- Register states: online (green), offline (gray/red dot), outdated version (warning), unbound (CTA).
- Empty state with "НОВАЯ КАССА".

---

### 8.5 Shops — Organizations (screenshot 68)

- Same header; button "ДОБАВИТЬ ОРГАНИЗАЦИЮ".
- Informational block: H3 "Организации в кабинете" + explanatory paragraph (as in reference).
- Organization cards after creation: name, INN, KPP, OGRN, legal address, primary badge, kebab.
- **Add organization flow:**
  1. INN input (10 or 12 digits) with "Найти" action; loading state.
  2. Mock lookup result pre-fills: short name, full legal name, INN, KPP, OGRN, legal address, status.
  3. Fields remain editable; validation for required fields.
  4. Save → organization appears in list and in the store form.
- Multiple organizations per account; ability to set primary and delete with confirmation.
- Empty state exactly in the reference spirit.

---

### 8.6 Documents (screenshot 69)

- H1 "Все магазины" with dropdown chevron (store filter); actions "НОВЫЙ ДОКУМЕНТ" and "ЗАГРУЗИТЬ УПД" (outline).
- Tabs: only **ЖУРНАЛ ДОКУМЕНТОВ** (remove "АЛКОДЕКЛАРАЦИИ" and "МЕРКУРИЙ" per requirements).
- White filter panel: search "Поиск по номеру документа"; "ФИЛЬТРЫ РАСКРЫТЬ" toggle with chevron; expanded filter fields.
- Table columns: Принят к учёту, Дата документа, Тип документа, № документа, Контрагент, Сумма, ₽; sort arrows; row hover; right-aligned amount.
- Document types: Кассовая смена, Оприходование, Списание, Товарная накладная, etc.
- Pagination.
- **New document flow:** template type list (cards or radio list) → form with header fields (date, store, contractor) → positions table (product, qty, price, sum) → totals → save. All mock.
- **Document detail:** header, status, positions table, totals, print/export buttons (mock).
- "Товарная накладная" must be present; alcohol declarations and Mercury are absent everywhere.

---

### 8.7 Products and Categories (screenshots 70–71)

**Products list**
- H1 "Товары" + info; subtitle "35 товаров"; buttons "НОВАЯ КАТЕГОРИЯ", "НОВЫЙ ТОВАР"; "МЕНЮ" (grid icon).
- Toolbar: search input; category filter "Все товары" select.
- Category list rows: name, product count, kebab; pagination.
- Extend to a **nested category tree** (requirement):
  - Expand/collapse chevrons; indentation per level; maximum depth 5 (disable "add child" at level 5).
  - Breadcrumb in category detail; drag-and-drop optional.
  - Quick-access flag (star/eye) visible to cashier/client.
- Category create modal (screenshot 71):
  - "Создание категории" title.
  - "Название *" underline input.
  - "Налоговая ставка товаров в категории *" select.
  - "Процент наценки в категории *" numeric input (0 default).
  - Parent category select (for nesting).
  - Buttons "ОТМЕНА" (outline) / "СОЗДАТЬ" (filled).
  - Validation and success toast.

**Product creation (screenshot 72)**
- Back arrow + "Создание товара" centered header.
- **Teal hero block:** "Название *" input, "Тип *" select (Штучный / Весовой), "Категория" select, adjacent light-teal "Добавить фото" tile with camera icon.
- Collapsible sections:
  1. **Описание** — toggles "Маркированный товар" (can be hidden per requirements), "Подакцизный товар"; "Возрастное ограничение" select.
  2. **Цены** — "НДС *" select, "Шаг продажи" input (required for weighted), "Цена продажи" input; NDS is inherited from the category but manually overridable.
  3. **Привязка к организации** — organization select.
  4. **Остатки** — table "Магазин / Остаток, шт", rows for stores + "Нераспределённый остаток", "Всего остатков"; link to stock detail.
  5. **Продажа юридическим лицам** — toggle/settings.
  6. **Маркировка товара** — hide or disable if not required.
- Bottom sticky bar: "ОТМЕНА" (outline), checkbox "Создать ещё один товар", "СОЗДАТЬ" (filled).
- Validation: name ≤ 256 characters; price required; step > 0 for weighted; category required.
- **Barcode block:** auto-generated barcode with regenerate and copy; for weighted products the article field displays "Весовой штрихкод". Barcode preview as a linear barcode graphic.
- **Price tag printing:** button "Напечатать ценник" opens a modal: choose "Обычный ценник" or "Ценник из шаблона" (template select), preview, print (mock). Printing is linked to scales: show a note/setting "Связать с весами" and scale selection.
- **Stock drill-down:** "Остатки" opens a per-store view split into "Склад" and "Зал", with transfer action and low-stock indication.

---

### 8.8 Price Tag Constructor (`/price-tags`)

- List of user templates with preview thumbnails, create/edit/delete.
- Builder screen: canvas with draggable fields — product name, price, barcode, article, unit, store; font size and alignment controls; save as template.
- Print preview modal; standard price tag option.
- All actions mock, visual only.

---

### 8.9 Receipts / Приёмка (`/receipts`)

- List of intake documents with status, supplier, date, amount.
- Create intake: supplier, store, document number/date; positions table (product search, qty, purchase price, sum); totals; save/post.
- Visual consistency with documents journal.

---

### 8.10 Warehouse / Hall and Stock

- Stock screen per store: tabs/segments "Склад" / "Зал".
- Table: product, warehouse qty, hall qty, total, unit, low-stock badge.
- Actions: transfer between warehouse and hall; quick filter "Заканчивается".
- Inventory view: select products, enter actual quantities, discrepancy highlighting.
- Entry points: product stock block, sidebar via store detail.

---

### 8.11 Loyalty Program (`/loyalty`)

**Tabs:** КЛИЕНТЫ / ПРОГРАММА / АКЦИИ.

**Clients**
- Table/cards: ФИО, телефон, email, дата рождения, номер карты, баланс бонусов, статус.
- Search and filters; pagination.
- Client card drawer/page: personal data, loyalty card, bonus balance, expiring bonuses, purchase history, assigned promotions.
- **Issue card flow (cashier only):** fields ФИО, email, phone, дата рождения; checkbox confirming paper agreement signed; "Выдать карту" primary button. Explain that the card is issued only by a cashier.
- Empty state with CTA.

**Program settings**
Three selectable option cards (radio behavior), each with parameters and a live example calculation:
1. **Card discount** — discount percentage; card number; issued at cashier.
2. **Accumulative discount** — period 1–12 months; tiers table (spent from / discount %), add/remove rows; example "потратил 10 000 ₽ → 5%".
3. **Accumulated rubles (bonuses)** — accrual % of purchase; max spend %; bonus lifetime in days; write-off order FIFO (oldest first); toggle "Показывать клиенту срок сгорания"; example balance/expiry.
- Save button, success toast, unsaved-changes warning.

**Promotions**
- List with status (active/scheduled/ended), period, type, products.
- Builder for:
  - "3 по цене 2";
  - "Комплект" (set/combo; individual vs set price);
  - "Скидка от количества" (tiered, metro-style).
- Product picker, period, store scope.
- **Bonus rules for promo items:** accrue / do not accrue / allow spend; balance change date and bonus lifetime.
- **Margin analytics panel:** before/after margin, discount cost, projected profit; simple chart/table.
- Promo preview card in the reference style.

**Customer loyalty portal (`/loyalty/customer`)**
- Simplified, light layout: loyalty card, current balance, expiring bonuses timeline/list, purchase history, available promotions, card number/barcode.
- Must be responsive (mobile-friendly).

---

### 8.12 Cashiers and Shifts (`/staff`)

- Tabs: СОТРУДНИКИ / СМЕНЫ.
- Cashiers list: name, role, assigned store, status, actions; add/edit cashier modal; roles and permissions as visual controls.
- **Remote shift control:** current shift status card (open/closed, cashier, store, start time, cash balance); "Открыть смену" / "Закрыть смену" buttons with confirmation modal and success toast; shift history table.
- Requirement: shift open/close from the personal account.

---

### 8.13 Secondary Sections

- **Integrations:** grid of integration cards with logos/placeholders, status, connect/disconnect (mock).
- **Subscriptions:** plan cards, current plan, "КУПИТЬ"/"СМЕНИТЬ" buttons, feature comparison.
- **News:** list of news cards with date and preview.
- **Support:** modal/chat placeholder with "Задать вопрос" form.
- These screens must be visually consistent and navigable, even if content is minimal.

---

## 9. States and Interactions

Implement for every screen and component:

- **Loading:** skeleton blocks for cards, tables and lists; simulated 300–600 ms.
- **Empty:** illustration + title + description + CTA (match screenshot 74).
- **Error:** inline field validation; toast for simulated failures; retry action.
- **Success:** green toast with check icon and close button (match screenshot 67).
- **Hover / focus / active / disabled:** all interactive elements.
- **Confirmation modals:** deletion, shift close, program changes.
- **Tooltips:** info icons near headings and metrics.
- **Search/filter:** instant local filtering, clear button, "nothing found" state.
- **Pagination:** mock pages, current page state.
- **Sorting:** clickable table headers with direction indicator (visual).
- **Forms:** required markers, masks, character counter for 256-char names, disabled submit until valid.
- **Modals:** Esc to close, backdrop click, focus trap, scroll lock.
- **Navigation:** no dead links; sidebar active state; tabs update URL; breadcrumbs/back arrows where shown.
- **Persistence:** keep prototype state in localStorage where useful (session, selected org/store).
- **Print flows:** show print preview modal; browser print may be triggered, but no hardware integration.

---

## 10. Mock Data and API Stubs

- Create deterministic JSON fixtures; no random values on each render.
- Realistic Russian retail data:
  - 2–3 organizations with valid-format INN/KPP/OGRN and Moscow addresses.
  - 3–4 stores, 3–5 cash registers with statuses.
  - 6+ categories, including nested examples (up to 3 levels), 35 products (piece and weighted), barcodes, prices, NDS, stock by warehouse/hall.
  - 20+ documents of different types with dates, numbers, counterparties, amounts.
  - 15 clients with cards, bonus balances, expiry dates.
  - 4 cashiers, shifts history.
  - 3+ promotions of different types.
- Use `ru-RU` formatting: `14 188,30 ₽`, dates `25.11.2026`, phone `+7 (999) 123-45-67`.
- Simulate API calls with promises and delays; centralize them in a mock service layer so real APIs can replace it later.
- Auth is mocked; INN lookup, FIAS suggestions, code binding, payments and printing return canned responses.

---

## 11. Accessibility and Localization

- WCAG 2.1 AA contrast for text and controls.
- Visible `:focus-visible` rings in brand color.
- All inputs have labels; icon-only buttons have `aria-label`.
- Keyboard access to navigation, tabs, modals, tables and forms.
- Modal focus trap and return focus on close.
- Do not rely on color alone for statuses (icon/text required).
- Respect `prefers-reduced-motion` for animations.
- Russian UI, `ru-RU` number/date formatting, `₽` currency.
- Text must not be truncated in critical controls; use wrapping where needed.

---

## 12. Out of Scope

- Backend, database, real authentication and sessions.
- Real APIs: INN/tax service, FIAS, SMS/email gateways, fiscalization/OFD, EGAIS, Mercury.
- Real payments, bank terminals, acquiring, Yandex Pay or any partner integration.
- Printing hardware, scales, barcode scanner drivers.
- Business logic calculations beyond UI demonstration/mock values.
- Alcohol declarations and Mercury modules (must be absent).
- Native mobile apps.

---

## 13. Acceptance Criteria (Definition of Done)

### Visual fidelity
- [ ] All 10 reference screens are reproduced at 1440×900 with layout, colors, typography, spacing and component states matching the screenshots.
- [ ] Primary color, background, borders, button styles, tabs, cards, tables and modals match the reference design system.
- [ ] Sidebar, top bar, page header and tab behavior match the reference.
- [ ] New screens look native to the same product (no foreign patterns).

### Functional coverage (UI only)
- [ ] Auth: login, email code, phone placeholder, profile.
- [ ] Organizations: INN lookup, multiple organizations, primary organization.
- [ ] Retail points: list, create/edit, FIAS address validation.
- [ ] Cash registers: list, binding by code, token panel and rotation note.
- [ ] Products: categories with nesting ≤5, product form, NDS override, step, barcodes, weight barcode, price tag printing, stock drill-down.
- [ ] Documents: journal, filters, templates, goods waybill, no alcohol/Mercury.
- [ ] Warehouse/hall: stock split and transfer.
- [ ] Reports: dashboard cards, sales, profit/gate, totals, virtual terminal and mixed payments including bonuses.
- [ ] Loyalty: clients, card issuance, three program options, bonus expiry/FIFO, promotions (3-for-2, set, quantity discount), margin analytics, customer portal.
- [ ] Cashiers and remote shift open/close.
- [ ] Secondary pages reachable and consistent.

### Quality
- [ ] Every button/link/menu item produces a visible result.
- [ ] Loading, empty, error and success states exist for all data screens.
- [ ] Responsive at 1440, 1280, 1024, 768 and 375px.
- [ ] Keyboard navigation and focus states work.
- [ ] No console errors; no broken images; no lorem ipsum in Russian UI.
- [ ] Mock data is realistic and formatted according to `ru-RU`.

---

## 14. Deliverables

1. Frontend source code (frontend only) with a clean component structure.
2. Centralized design tokens and reusable component library.
3. All screens/routes from Section 6.2, clickable and navigable.
4. Mock service layer with JSON fixtures and simulated delays.
5. Responsive layouts and accessibility basics.
6. `README.md`: how to run, mock credentials, route map, known limitations.
7. Visual QA report: side-by-side screenshots of reference vs. implementation for all 10 reference screens, plus a list of intentional deviations.

---

## 15. Visual QA Procedure

1. Run the app at 1920×1080 and 1440×900.
2. Capture each implemented reference screen at the same viewport.
3. Compare side-by-side with `images/Снимок экрана (65)–(74).png`.
4. Check: container widths, alignment, font sizes/weights, colors, borders, shadows, icon sizes, button heights, table density, modal width, toast style.
5. Fix deviations; repeat until visually indistinguishable at a glance.
6. For screens without a reference, verify consistency with the design system instead.

---

## 16. Assumptions to Confirm Before Start

- Brand/wordmark is neutral ("Кабинет"), not the reference company's logo.
- The reference dashboard store "ITTOR" is treated as mock data.
- The phone confirmation UI is present but the SMS gateway is intentionally a placeholder.
- "Маркированный товар" is not a required feature; "Подакцизный товар" is shown as a UI toggle for 54-FZ printing review.
- "Сотрудники" is added to the sidebar for cashier/shift management; alternatively it may live under "Магазины".
- Real API contracts are unknown; all integrations are mocked behind a service layer.

---

*This prompt covers the frontend visual layer only. No implementation, backend or integration work is part of this specification.*

---

## 17. Follow-up changes (override earlier sections)

Requested after the initial implementation:

1. **Cash register close/reopen.** Each register can be closed from its kebab
   menu (`Закрыть кассу`) with a confirmation dialog. A closed register:
   - shows a red `Закрыта` badge and the status `Касса закрыта — использование запрещено`;
   - has a disabled `КАССА ЗАКРЫТА` button instead of `ОТКРЫТЬ КАССУ`;
   - reports an error if opening is triggered from another path.
   The same menu offers `Открыть кассу` to restore work. Binding an unbound
   register also clears the closed flag. Demo register `Касса 2` starts closed.

2. **Removed sections:** `Подписки` and `Новости` — sidebar links, routes,
   render functions, mock data, handlers and dedicated CSS are removed. The
   profit report is no longer gated and is always available.

3. **Constructor restored (later request):** `Конструктор ценников` is back in
   navigation and routes with templates, draggable fields and print preview,
   overriding item 2 for this section only.

These points override sections 6.1, 6.2, 7.2 and the profit-gate description in
8.2 of the original specification, while section 8.8 remains active.

---

## 18. Latest refinements (override earlier sections)

- **Documents:** the document-type labels in the "Новый документ" modal are
  strictly left aligned; document filters are always visible and cannot be
  collapsed.
- **Product photos:** file input now reads and downscales the image, shows a
  preview and saves it with the product. Products without an uploaded photo use
  `default_image.png` with the name `default_image`. For now product thumbnails
  keep showing their emojis as in the original design.
- **Product VAT:** new products default to `0`; the VAT field accepts custom
  values via a datalist-based input.
- **Intake positions:** product picker is searchable, with a category filter and
  category sorting; piece goods step by `+1`, weighted goods by `+0.1`; purchase
  price step is `1`.
- **Registers:** the binding modal has a `СГЕНЕРИРОВАТЬ` button that produces a
  ready-to-use connection code.
- **Stock:** category filter added, including nested subcategories.
