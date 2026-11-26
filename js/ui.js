/* Shared UI helpers, layout and overlays. */
function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function money(value, digits) {
  const d = typeof digits === 'number' ? digits : 2;
  return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(value) || 0) + ' \u20BD';
}

function num(value) {
  return new Intl.NumberFormat('ru-RU').format(Number(value) || 0);
}

function qty(value, unit) {
  const v = Number(value) || 0;
  const formatted = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: unit === 'кг' ? 3 : 0 }).format(v);
  return formatted + ' ' + (unit || 'шт');
}

function btn(label, opts) {
  const o = opts || {};
  const classes = ['btn', o.variant || 'btn-secondary', o.className || ''].filter(Boolean).join(' ');
  const attrs = [];
  if (o.href) attrs.push('href="' + o.href + '"'); else attrs.push('type="' + (o.submit ? 'submit' : 'button') + '"');
  if (o.action) attrs.push('data-action="' + o.action + '"');
  if (o.id) attrs.push('id="' + o.id + '"');
  if (o.disabled) attrs.push('disabled');
  Object.keys(o.data || {}).forEach((key) => attrs.push('data-' + key + '="' + esc(o.data[key]) + '"'));
  const iconHtml = o.icon ? icon(o.icon) : '';
  return '<' + (o.href ? 'a' : 'button') + ' class="' + classes + '" ' + attrs.join(' ') + '>' + iconHtml + '<span>' + label + '</span></' + (o.href ? 'a' : 'button') + '>';
}

function tabsHtml(items) {
  return '<nav class="tabs">' + items.map((t) => '<a class="tab' + (t.active ? ' active' : '') + '" href="' + t.href + '">' + t.label + '</a>').join('') + '</nav>';
}

function infoIcon(text) {
  return '<span class="info-icon" title="' + esc(text) + '">' + icon('info', 'icon-sm') + '</span>';
}

function pageHead(opts) {
  const o = opts || {};
  return '<section class="page-head"><div class="container">' +
    '<div class="page-head-top"><div class="page-title-wrap">' +
    (o.back ? '<div class="page-subtitle" style="margin:0 0 6px"><a href="' + o.back.href + '" style="display:inline-flex;align-items:center;gap:6px;color:#7c8794">' + icon('arrow-left', 'icon-sm') + esc(o.back.label) + '</a></div>' : '') +
    '<div class="page-title-row"><h1>' + o.title + '</h1>' + (o.info ? infoIcon(o.info) : '') + '</div>' +
    (o.subtitle ? '<div class="page-subtitle">' + o.subtitle + '</div>' : '') +
    '</div><div class="page-actions">' + (o.actions || '') + '</div></div>' +
    (o.tabs ? (typeof o.tabs === 'string' ? o.tabs : tabsHtml(o.tabs)) : '') +
    '</div></section>';
}

function pageBody(content) {
  return '<div class="page-body"><div class="container">' + content + '</div></div>';
}

function productThumb(item, cls) {
  const classes = ['thumb', cls || ''].filter(Boolean).join(' ');
  const emoji = item && item.emoji ? item.emoji : '\u{1F4E6}';
  if (item && item.photo) {
    return '<span class="' + classes + '" aria-hidden="true">' +
      '<img class="thumb-img" src="' + esc(item.photo) + '" alt="">' +
      '<span class="thumb-emoji" style="display:none">' + emoji + '</span></span>';
  }
  return '<span class="' + classes + '" aria-hidden="true">' + emoji + '</span>';
}

function barcodeHtml(code) {
  const digits = String(code || '4600000000000');
  let bars = '';
  for (let i = 0; i < digits.length * 4; i++) {
    const width = (Number(digits[i % digits.length]) % 3) + 1;
    bars += '<span style="width:' + width + 'px"></span>';
  }
  return '<div class="barcode">' + bars + '</div>';
}

function donut(value, color, track, centerHtml) {
  return '<div class="donut" style="--donut-value:' + Math.max(0, Math.min(100, value)) + ';--donut-color:' + color + ';--donut-track:' + track + '"><div class="donut-center">' + centerHtml + '</div></div>';
}

function toast(message, type) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.innerHTML = icon(type === 'error' ? 'alert' : 'check-circle') + '<span>' + esc(message) + '</span>' +
    '<button class="toast-close" data-action="close-toast" aria-label="Закрыть">' + icon('x', 'icon-sm') + '</button>';
  root.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 4200);
}

let lastModalOpener = null;

function openModal(opts) {
  const o = opts || {};
  const root = document.getElementById('modal-root');
  lastModalOpener = document.activeElement;
  root.innerHTML = '<div class="modal-backdrop"><div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true">' +
    '<button class="modal-x" data-action="close-modal" aria-label="Закрыть">' + icon('x') + '</button>' +
    '<div class="modal-header"><h2 class="modal-title">' + o.title + '</h2></div>' +
    '<div class="modal-body">' + o.body + '</div>' +
    (o.footer ? '<div class="modal-footer">' + o.footer + '</div>' : '') +
    '</div></div>';
  document.body.classList.add('modal-open');
  if (o.onMount) o.onMount(root);
}

function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = '';
  document.body.classList.remove('modal-open');
  if (lastModalOpener && typeof lastModalOpener.focus === 'function') {
    try { lastModalOpener.focus(); } catch (e) { /* ignore */ }
  }
}

function confirmDialog(opts) {
  const o = opts || {};
  openModal({
    title: o.title || 'Подтвердите действие',
    size: 'modal-sm',
    body: '<p class="modal-text">' + o.text + '</p>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) +
      btn(o.confirmLabel || 'ПОДТВЕРДИТЬ', { variant: o.danger ? 'btn-danger' : 'btn-primary', action: o.action, data: o.data || {} })
  });
}

function closeMenu() {
  const root = document.getElementById('menu-root');
  if (root) root.innerHTML = '';
}

function openMenu(anchor, items) {
  closeMenu();
  const root = document.getElementById('menu-root');
  if (!root) return;
  const rect = anchor.getBoundingClientRect();
  const width = 205;
  const left = Math.max(10, Math.min(rect.right - width, window.innerWidth - width - 10));
  const top = Math.min(rect.bottom + 4, window.innerHeight - 60 * items.length - 20);
  root.innerHTML = '<div class="pop-menu" style="left:' + left + 'px;top:' + top + 'px">' + items.map((it) => {
    const inner = (it.icon ? icon(it.icon) : '') + '<span>' + it.label + '</span>';
    if (it.href) return '<a class="' + (it.danger ? 'danger' : '') + '" href="' + it.href + '">' + inner + '</a>';
    const data = it.data ? ' ' + Object.keys(it.data).map((k) => 'data-' + k + '="' + esc(it.data[k]) + '"').join(' ') : '';
    return '<button type="button" class="' + (it.danger ? 'danger' : '') + '" data-action="' + it.action + '"' + data + '>' + inner + '</button>';
  }).join('') + '</div>';
}

function statusLine(text, offline) {
  return '<span class="status' + (offline ? ' offline' : '') + '">' + icon(offline ? 'clock' : 'check-circle') + text + '</span>';
}

function emptyState(opts) {
  const o = opts || {};
  return '<div class="empty-state">' +
    '<div class="empty-illustration"><span class="empty-cloud c1"></span><span class="empty-cloud c2"></span><span class="empty-cloud c3"></span><span class="empty-icon">' + icon(o.icon || 'package') + '</span></div>' +
    '<h2>' + o.title + '</h2>' +
    (o.text ? '<p>' + o.text + '</p>' : '') +
    (o.action || '') + '</div>';
}

function pageTabsForReports(active) {
  return tabsHtml([
    { label: 'Отчёты', href: '#/reports/dashboard', active: active === 'dashboard' },
    { label: 'Продажи', href: '#/reports/sales', active: active === 'sales' },
    { label: 'Прибыль', href: '#/reports/profit', active: active === 'profit' },
    { label: 'Итоги', href: '#/reports/totals', active: active === 'totals' }
  ]);
}

function pageTabsForShops(active) {
  return tabsHtml([
    { label: 'Торговые точки', href: '#/shops/points', active: active === 'points' },
    { label: 'Кассы', href: '#/shops/devices', active: active === 'devices' },
    { label: 'Организации', href: '#/shops/legal-persons', active: active === 'orgs' }
  ]);
}

function pageTabsForLoyalty(active) {
  return tabsHtml([
    { label: 'Клиенты', href: '#/loyalty/clients', active: active === 'clients' },
    { label: 'Программа', href: '#/loyalty/program', active: active === 'program' },
    { label: 'Акции', href: '#/loyalty/promotions', active: active === 'promotions' }
  ]);
}

function pageTabsForStaff(active) {
  return tabsHtml([
    { label: 'Сотрудники', href: '#/staff/cashiers', active: active === 'cashiers' },
    { label: 'Смены', href: '#/staff/shifts', active: active === 'shifts' }
  ]);
}

const NAV_ITEMS = [
  { label: 'Отчёты', icon: 'chart', href: '#/reports/dashboard', match: '/reports' },
  { label: 'Магазины', icon: 'store', href: '#/shops/points', match: '/shops' },
  { label: 'Документы', icon: 'folder', href: '#/documents', match: '/documents' },
  { label: 'Конструктор ценников', icon: 'tag', href: '#/price-tags', match: '/price-tags' },
  { label: 'Приёмка', icon: 'inbox', href: '#/receipts', match: '/receipts' },
  { label: 'Товары', icon: 'package', href: '#/products', match: '/products' },
  { label: 'Остатки', icon: 'box', href: '#/stock', match: '/stock' },
  { label: 'Лояльность', icon: 'award', href: '#/loyalty/clients', match: '/loyalty' },
  { label: 'Сотрудники', icon: 'users', href: '#/staff/cashiers', match: '/staff' },
  { label: 'Интеграции', icon: 'code', href: '#/integrations', match: '/integrations' }
];

function sidebarHtml(path) {
  const nav = NAV_ITEMS.map((item) => {
    if (item.divider) return '<div class="nav-divider"></div>';
    const active = path === item.match || path.startsWith(item.match + '/') || (item.match === '/reports' && path === '/reports');
    return '<a class="nav-item' + (active ? ' active' : '') + '" href="' + item.href + '">' + icon(item.icon) + '<span>' + item.label + '</span></a>';
  }).join('');
  return '<aside class="sidebar" id="sidebar"><nav class="sidebar-nav">' + nav + '</nav>' +
    '<div class="sidebar-bottom">' +
    '<button class="nav-item" data-action="open-support" style="width:100%;border:0;background:none;text-align:left">' + icon('lifebuoy') + '<span>Техподдержка</span></button>' +
    '<button class="nav-item" data-action="open-support" style="width:100%;border:0;background:none;text-align:left">' + icon('message') + '<span>Задать вопрос</span></button>' +
    '</div></aside>';
}

function initials(name) {
  return String(name || 'П').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function shell(path, content) {
  const user = DB.user;
  return '<header class="topbar">' +
    '<button class="menu-toggle" data-action="toggle-sidebar" aria-label="Меню">' + icon('grid') + '</button>' +
    '<a class="brand" href="#/reports/dashboard"><span class="brand-mark">К</span><span>Кабинет</span></a>' +
    '<div class="topbar-right"><div class="topbar-user">' +
    '<button class="topbar-user-btn" data-action="toggle-user">' +
    '<span class="avatar">' + esc(initials(user.name)) + '</span>' +
    '<span class="user-email">' + esc(user.email) + '</span>' + icon('chevron_down', 'icon-xs') +
    '</button>' +
    '<div class="user-dropdown" id="user-dropdown">' +
    '<div class="user-dropdown-head"><strong>' + esc(user.name) + '</strong><span>' + esc(user.email) + '</span></div>' +
    '<a href="#/profile">' + icon('settings') + 'Профиль</a>' +
    '<a href="#/shops/legal-persons">' + icon('store') + 'Организации</a>' +
    '<button type="button" data-action="logout">' + icon('logout') + 'Выйти</button>' +
    '</div></div></div></header>' +
    sidebarHtml(path) +
    '<div class="sidebar-backdrop" id="sidebar-backdrop" data-action="toggle-sidebar"></div>' +
    '<main class="main">' + content + '</main>';
}
