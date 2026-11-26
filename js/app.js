/* Router and global event wiring. */
const APP_ROUTES = {
  '/login': { auth: true, title: 'Вход', render: loginPage },
  '/verify-email': { auth: true, title: 'Подтверждение почты', render: verifyEmailPage },
  '/verify-phone': { auth: true, title: 'Подтверждение телефона', render: verifyPhonePage },
  '/loyalty/customer': { bare: true, title: 'Кабинет покупателя', render: customerPortalPage },
  '/reports/dashboard': { title: 'Отчёты', render: dashboardPage },
  '/reports/sales': { title: 'Продажи', render: salesPage },
  '/reports/profit': { title: 'Прибыль', render: profitPage },
  '/reports/totals': { title: 'Итоги', render: totalsPage },
  '/shops/points': { title: 'Магазины', render: pointsPage },
  '/shops/devices': { title: 'Кассы', render: devicesPage },
  '/shops/legal-persons': { title: 'Организации', render: orgsPage },
  '/documents': { title: 'Документы', render: documentsPage },
  '/price-tags': { title: 'Конструктор ценников', render: priceTagsPage },
  '/receipts': { title: 'Приёмка', render: receiptsPage },
  '/products': { title: 'Товары', render: productsPage },
  '/products/all': { title: 'Все товары', render: allProductsPage },
  '/products/new': { title: 'Новый товар', render: () => productFormPage(null) },
  '/stock': { title: 'Остатки', render: stockPage },
  '/loyalty/clients': { title: 'Лояльность', render: clientsPage },
  '/loyalty/program': { title: 'Программа лояльности', render: programPage },
  '/loyalty/promotions': { title: 'Акции', render: promotionsPage },
  '/staff/cashiers': { title: 'Сотрудники', render: () => staffPage('cashiers') },
  '/staff/shifts': { title: 'Смены', render: () => staffPage('shifts') },
  '/integrations': { title: 'Интеграции', render: integrationsPage },
  '/profile': { title: 'Профиль', render: profilePage }
};

const ROUTE_ALIASES = {
  '/': '/reports/dashboard',
  '/reports': '/reports/dashboard',
  '/shops': '/shops/points',
  '/staff': '/staff/cashiers',
  '/products/categories': '/products'
};

function currentPath() {
  let path = location.hash.replace(/^#/, '');
  path = path.split('?')[0];
  if (!path) path = '/reports/dashboard';
  return path;
}

function routeInfo(path) {
  if (ROUTE_ALIASES[path]) path = ROUTE_ALIASES[path];
  if (APP_ROUTES[path]) return { path, ...APP_ROUTES[path] };
  if (path.startsWith('/products/category/')) {
    const id = decodeURIComponent(path.slice('/products/category/'.length));
    return { path, title: 'Категория', render: () => categoryDetailPage(id) };
  }
  if (path.startsWith('/products/edit/')) {
    const id = decodeURIComponent(path.slice('/products/edit/'.length));
    return { path, title: 'Товар', render: () => productFormPage(id) };
  }
  return { path: '/reports/dashboard', title: 'Отчёты', render: dashboardPage };
}

function renderRoute(scrollTop) {
  closeMenu();
  closeModal();
  const path = currentPath();
  const route = routeInfo(path);
  const app = document.getElementById('app');
  const content = route.render();
  if (route.auth || route.bare) app.innerHTML = content;
  else app.innerHTML = shell(path, content);
  document.title = 'Кабинет — ' + route.title;
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('show');
  const dd = document.getElementById('user-dropdown');
  if (dd) dd.classList.remove('open');
  if (scrollTop !== false) window.scrollTo(0, 0);
  else window.scrollTo(0, window.scrollY);
}

function refresh() {
  renderRoute(false);
}

window.addEventListener('hashchange', () => renderRoute(true));

document.addEventListener('click', (e) => {
  if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
    closeModal();
    return;
  }
  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (handleCommonActions(action, actionEl)) return;
    if (handleShopActions(action, actionEl)) return;
    if (handleLoyaltyActions(action, actionEl)) return;
  }
  if (!e.target.closest('.pop-menu')) closeMenu();
  if (!e.target.closest('.topbar-user')) {
    const dd = document.getElementById('user-dropdown');
    if (dd) dd.classList.remove('open');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.querySelector('#modal-root .modal-backdrop');
    if (modal) { closeModal(); return; }
    closeMenu();
    const dd = document.getElementById('user-dropdown');
    if (dd) dd.classList.remove('open');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('show');
  }
});

document.addEventListener('error', (e) => {
  const img = e.target;
  if (img && img.classList && img.classList.contains('thumb-img')) {
    const emoji = img.parentElement && img.parentElement.querySelector('.thumb-emoji');
    img.style.display = 'none';
    if (emoji) emoji.style.display = 'inline';
  }
}, true);

if (!location.hash || location.hash === '#') {
  history.replaceState(null, '', '#/reports/dashboard');
}
renderRoute(true);
