/* Loyalty, staff, account actions and client-side filtering. */
function handleLoyaltyActions(action, el) {
  switch (action) {
    case 'issue-card': clientModal(); return true;
    case 'open-client': clientModal(el.dataset.id); return true;
    case 'submit-client': {
      const data = formOf('client-form');
      if (!data) return true;
      const name = fv(data, 'name');
      if (!name) { toast('Введите ФИО клиента', 'error'); return true; }
      if (data.get('agreement') !== 'on') { toast('Нужно подтвердить подписание согласия', 'error'); return true; }
      const dobRaw = fv(data, 'dob');
      DB.clients.push({
        id: 'cl' + Date.now(), name, phone: fv(data, 'phone') || '—', email: fv(data, 'email') || '—',
        dob: dobRaw ? dobRaw.split('-').reverse().join('.') : '—',
        card: fv(data, 'card') || '1000 0000', bonus: 0, expiring: 0, expiringDate: '', spent: 0, status: 'active'
      });
      closeModal(); afterChange('Карта лояльности выдана'); return true;
    }
    case 'select-program':
      DB.program.type = el.dataset.type;
      saveDb(); refresh(); toast('Программа выбрана'); return true;
    case 'save-program':
      saveProgram(); return true;
    case 'add-tier':
      DB.program.tiers.push({ from: 0, to: null, discount: 1 });
      saveDb(); refresh(); return true;
    case 'delete-tier':
      DB.program.tiers.splice(Number(el.dataset.index), 1);
      saveDb(); refresh(); return true;
    case 'open-promo-modal': promoModal(); return true;
    case 'submit-promotion': {
      const data = formOf('promotion-form');
      if (!data) return true;
      const name = fv(data, 'name');
      if (!name) { toast('Введите название акции', 'error'); return true; }
      const type = fv(data, 'type');
      const fromRaw = fv(data, 'from'); const toRaw = fv(data, 'to');
      const period = (fromRaw ? fromRaw.split('-').reverse().join('.') : '—') + ' — ' + (toRaw ? toRaw.split('-').reverse().join('.') : '—');
      DB.promotions.unshift({
        id: 'pr' + Date.now(), name, type, status: 'scheduled', period,
        products: fv(data, 'products'), margin: type === '3x2' ? '18,5%' : type === 'set' ? '22,1%' : '14,8%',
        bonusRule: fv(data, 'bonusRule')
      });
      closeModal(); afterChange('Акция создана'); return true;
    }
    case 'open-cashier-modal': cashierModal(); return true;
    case 'submit-cashier': {
      const data = formOf('cashier-form');
      if (!data) return true;
      const name = fv(data, 'name');
      if (!name) { toast('Введите ФИО кассира', 'error'); return true; }
      DB.cashiers.push({ id: 'cs' + Date.now(), name, role: fv(data, 'role'), storeId: fv(data, 'storeId'), status: 'active' });
      closeModal(); afterChange('Кассир добавлен'); return true;
    }
    case 'cashier-menu': {
      const cashier = DB.cashiers.find((c) => c.id === el.dataset.id);
      if (!cashier) return true;
      openMenu(el, [
        { label: cashier.status === 'active' ? 'Заблокировать' : 'Разблокировать', icon: 'lock', action: 'toggle-cashier', data: { id: cashier.id } },
        { label: 'Удалить', icon: 'trash', action: 'delete-cashier', data: { id: cashier.id }, danger: true }
      ]);
      return true;
    }
    case 'toggle-cashier': {
      const cashier = DB.cashiers.find((c) => c.id === el.dataset.id);
      if (cashier) cashier.status = cashier.status === 'active' ? 'blocked' : 'active';
      closeMenu(); afterChange('Статус сотрудника изменён'); return true;
    }
    case 'delete-cashier':
      confirmDialog({ title: 'Удалить сотрудника?', text: 'Сотрудник будет удалён из демо-данных.', confirmLabel: 'УДАЛИТЬ', danger: true, action: 'confirm-delete-cashier', data: { id: el.dataset.id } });
      return true;
    case 'confirm-delete-cashier':
      DB.cashiers = DB.cashiers.filter((c) => c.id !== el.dataset.id);
      closeModal(); afterChange('Сотрудник удалён'); return true;
    case 'shift-confirm': {
      const next = el.dataset.next;
      confirmDialog({
        title: next === 'closed' ? 'Закрыть смену?' : 'Открыть смену?',
        text: next === 'closed' ? 'Смена будет закрыта удалённо. Деньги в кассе нужно будет пересчитать.' : 'Смена будет открыта удалённо для выбранного магазина.',
        confirmLabel: next === 'closed' ? 'ЗАКРЫТЬ СМЕНУ' : 'ОТКРЫТЬ СМЕНУ',
        action: 'confirm-shift', data: { next }
      });
      return true;
    }
    case 'confirm-shift': {
      const next = el.dataset.next;
      if (next === 'closed') {
        DB.shift.status = 'closed';
        const openShift = DB.shifts.find((s) => s.status === 'open');
        if (openShift) { openShift.status = 'closed'; openShift.closed = '21:00'; }
        toast('Смена закрыта');
      } else {
        DB.shift.status = 'open';
        DB.shift.openedAt = '25.11.2026 09:00';
        DB.shift.cash = 0;
        DB.shifts.unshift({ id: 'sh' + Date.now(), date: '25.11.2026', cashier: DB.shift.cashier, store: DB.shift.store, opened: '09:00', closed: '—', cash: 0, status: 'open' });
        toast('Смена открыта');
      }
      closeModal(); afterChange(); return true;
    }
    case 'toggle-integration': {
      const item = DB.integrations.find((i) => i.id === el.dataset.id);
      if (item) item.connected = !item.connected;
      afterChange(item && item.connected ? 'Интеграция подключена' : 'Интеграция отключена');
      return true;
    }
    case 'open-password-modal': passwordModal(); return true;
    case 'edit-profile': editProfileModal(); return true;
    case 'submit-profile': {
      const data = formOf('profile-form');
      if (!data) return true;
      const name = fv(data, 'name');
      if (!name) { toast('Введите ФИО', 'error'); return true; }
      DB.user.name = name;
      DB.user.email = fv(data, 'email') || DB.user.email;
      DB.user.phone = fv(data, 'phone') || DB.user.phone;
      closeModal(); afterChange('Профиль сохранён'); return true;
    }
    case 'toggle-password': {
      const input = document.getElementById('login-password');
      if (input) input.type = input.type === 'password' ? 'text' : 'password';
      return true;
    }
    case 'forgot-password':
      toast('Ссылка для восстановления пароля отправлена на email (демо)'); return true;
    case 'open-payment': paymentModal(); return true;
    case 'add-payment-row': addPaymentRow(); return true;
    case 'remove-payment-row': {
      const row = el.closest('.payment-row-editor');
      if (row) row.remove();
      updatePaymentTotals();
      return true;
    }
    case 'submit-payment': {
      const due = 14188.3;
      const rows = Array.from(document.querySelectorAll('.payment-row-editor'));
      let sum = 0; let cash = 0; let valid = true;
      rows.forEach((row) => {
        const method = (row.querySelector('.pay-method') || {}).value || 'cash';
        const amount = Number((row.querySelector('.pay-amount') || {}).value);
        if (!isFinite(amount) || amount < 0) valid = false;
        sum += isFinite(amount) ? amount : 0;
        if (method === 'cash') cash += isFinite(amount) ? amount : 0;
      });
      if (!valid || !rows.length) { toast('Проверьте суммы платежей', 'error'); return true; }
      if (Math.abs(sum - due) > 0.01) {
        toast('Сумма способов оплаты должна равняться ' + money(due), 'error');
        return true;
      }
      closeModal();
      toast(cash > due ? 'Оплата принята. Сдача: ' + money(cash - due) : 'Оплата принята');
      return true;
    }
    case 'submit-password': {
      const data = formOf('password-form');
      if (!data) return true;
      if (fv(data, 'new') !== fv(data, 'repeat')) { toast('Пароли не совпадают', 'error'); return true; }
      if (fv(data, 'new').length < 6) { toast('Пароль должен содержать минимум 6 символов', 'error'); return true; }
      closeModal(); toast('Пароль изменён (демо)'); return true;
    }
    case 'submit-support':
      closeModal(); toast('Обращение отправлено в поддержку'); return true;
    case 'resend-code':
      toast('Код отправлен повторно'); return true;
    case 'export-sales':
      toast('Отчёт сформирован и скачан'); return true;
  }
  return false;
}

function handleCommonActions(action, el) {
  switch (action) {
    case 'toggle-sidebar': {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (sidebar) sidebar.classList.toggle('open');
      if (backdrop) backdrop.classList.toggle('show');
      return true;
    }
    case 'toggle-user': {
      const dd = document.getElementById('user-dropdown');
      if (dd) dd.classList.toggle('open');
      return true;
    }
    case 'close-modal': closeModal(); return true;
    case 'close-toast': {
      const t = el.closest('.toast');
      if (t) t.remove();
      return true;
    }
    case 'open-support': supportModal(); return true;
    case 'logout':
      closeModal(); location.hash = '#/login'; return true;
    case 'reset-demo':
      confirmDialog({ title: 'Сбросить демо-данные?', text: 'Все внесённые изменения будут удалены.', confirmLabel: 'СБРОСИТЬ', action: 'confirm-reset-demo' });
      return true;
    case 'confirm-reset-demo':
      resetDb(); closeModal(); location.hash = '#/reports/dashboard'; refresh(); toast('Демо-данные восстановлены'); return true;
    case 'pick-date': dateModal(); return true;
    case 'submit-date': {
      const data = formOf('date-form');
      const from = data ? fv(data, 'from') : ''; const to = data ? fv(data, 'to') : '';
      closeModal();
      toast(from && to ? 'Период: ' + from.split('-').reverse().join('.') + ' — ' + to.split('-').reverse().join('.') : 'Период применён');
      return true;
    }
  }
  return false;
}

function saveProgram() {
  const form = document.getElementById('program-form');
  if (!form) return;
  const data = new FormData(form);
  const p = DB.program;
  if (p.type === 'discount') {
    p.discount = Number(fv(data, 'discount')) || 0;
  } else if (p.type === 'accumulative') {
    p.period = Number(fv(data, 'period')) || 3;
    const froms = data.getAll('tierFrom').map((v) => Number(v) || 0);
    const tos = data.getAll('tierTo').map((v) => v === '' ? null : Number(v));
    const discounts = data.getAll('tierDiscount').map((v) => Number(v) || 0);
    p.tiers = froms.map((from, i) => ({ from, to: tos[i], discount: discounts[i] }));
  } else {
    p.bonusPercent = Number(fv(data, 'bonusPercent')) || 0;
    p.maxSpend = Number(fv(data, 'maxSpend')) || 0;
    p.lifetimeDays = Number(fv(data, 'lifetimeDays')) || 0;
    p.showExpiry = data.get('showExpiry') === 'on';
  }
  saveDb();
  toast('Настройки программы сохранены');
}

/* ---------- Filters ---------- */
function applySalesFilter() {
  const search = document.getElementById('sales-search');
  const category = document.getElementById('sales-category');
  const operation = document.getElementById('sales-operation');
  const q = search ? search.value.toLowerCase().trim() : '';
  const cat = category ? category.value : '';
  const op = operation ? operation.value : '';
  let visible = 0;
  document.querySelectorAll('[data-sales-row]').forEach((row) => {
    const matchQ = !q || row.dataset.name.includes(q);
    const matchCat = !cat || row.dataset.category === cat;
    const matchOp = !op || (op === 'Расход' ? row.dataset.operation === 'Расход' : row.dataset.operation === 'Приход');
    const show = matchQ && matchCat && matchOp;
    row.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  const empty = document.getElementById('sales-empty');
  if (empty) empty.classList.toggle('hidden', visible > 0);
}

function sortSalesRows() {
  const sort = document.getElementById('sales-sort');
  const list = document.getElementById('sales-list');
  if (!sort || !list) return;
  const rows = Array.from(list.querySelectorAll('[data-sales-row]'));
  const parseAmount = (r) => Number((r.querySelector('.sales-amount') || {}).textContent.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  rows.sort((a, b) => {
    if (sort.value === 'от Я до А') return b.dataset.name.localeCompare(a.dataset.name, 'ru');
    if (sort.value === 'по сумме') return parseAmount(b) - parseAmount(a);
    return a.dataset.name.localeCompare(b.dataset.name, 'ru');
  });
  rows.forEach((r) => list.appendChild(r));
}

function applyDocFilter() {
  const search = document.getElementById('doc-search');
  const q = search ? search.value.toLowerCase().trim() : '';
  let visible = 0;
  document.querySelectorAll('[data-doc-row]').forEach((row) => {
    const show = !q || (row.dataset.search || '').includes(q);
    row.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  const empty = document.getElementById('doc-empty');
  if (empty) empty.classList.toggle('hidden', visible > 0);
}

function applyClientFilter() {
  const search = document.getElementById('client-search');
  const q = search ? search.value.toLowerCase().trim() : '';
  let visible = 0;
  document.querySelectorAll('[data-client-row]').forEach((row) => {
    const show = !q || (row.dataset.search || '').includes(q);
    row.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  const empty = document.getElementById('clients-empty');
  if (empty) empty.classList.toggle('hidden', visible > 0);
}

function applyProductFilter() {
  const search = document.querySelector('[data-product-search]');
  const q = search ? search.value.toLowerCase().trim() : '';
  let visible = 0;
  document.querySelectorAll('[data-product-row]').forEach((row) => {
    const show = !q || (row.dataset.name || '').includes(q);
    row.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  const empty = document.getElementById('products-empty');
  if (empty) empty.classList.toggle('hidden', visible > 0);
}

function applyStockFilter() {
  const search = document.querySelector('[data-stock-search]');
  const low = document.querySelector('[data-low-stock]');
  const category = document.querySelector('[data-stock-category]');
  const q = search ? search.value.toLowerCase().trim() : '';
  const onlyLow = low ? low.checked : false;
  const allowed = category && category.value ? categoryDescendants(category.value) : null;
  let visible = 0;
  document.querySelectorAll('[data-stock-row]').forEach((row) => {
    const matchQ = !q || (row.dataset.name || '').includes(q);
    const matchLow = !onlyLow || row.dataset.low === '1';
    const matchCategory = !allowed || allowed.includes(row.dataset.category);
    const show = matchQ && matchLow && matchCategory;
    row.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  const empty = document.getElementById('stock-empty');
  if (empty) empty.classList.toggle('hidden', visible > 0);
}

function applyCategoryFilter() {
  const search = document.querySelector('[data-category-search]');
  const q = search ? search.value.toLowerCase().trim() : '';
  let visible = 0;
  document.querySelectorAll('#category-list .category-row').forEach((row) => {
    const show = !q || row.textContent.toLowerCase().includes(q);
    row.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  const empty = document.getElementById('category-empty');
  if (empty) empty.classList.toggle('hidden', visible > 0);
}

function addressInputHandler(input) {
  const list = document.getElementById('address-suggestions');
  const verified = document.getElementById('address-verified');
  if (verified) verified.classList.add('hidden');
  if (!list) return;
  const q = input.value.toLowerCase().trim();
  if (q.length < 2) { list.style.display = 'none'; return; }
  let visible = 0;
  list.querySelectorAll('.address-suggestion').forEach((button) => {
    const show = (button.dataset.address || '').toLowerCase().includes(q);
    button.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  list.style.display = visible ? 'block' : 'none';
}

function setupCodeInputs(input) {
  if (input.value && input.nextElementSibling && input.nextElementSibling.classList.contains('code-input')) input.nextElementSibling.focus();
}

document.addEventListener('input', (e) => {
  if (e.target.matches('[data-sales-search]')) applySalesFilter();
  else if (e.target.matches('[data-doc-search]')) applyDocFilter();
  else if (e.target.matches('[data-client-search]')) applyClientFilter();
  else if (e.target.matches('[data-product-search]')) applyProductFilter();
  else if (e.target.matches('[data-stock-search], [data-low-stock]')) applyStockFilter();
  else if (e.target.matches('[data-category-search]')) applyCategoryFilter();
  else if (e.target.matches('#store-address')) addressInputHandler(e.target);
  else if (e.target.matches('#pf-name')) {
    const counter = document.getElementById('pf-name-counter');
    if (counter) counter.textContent = e.target.value.length + ' / 256';
  } else if (e.target.matches('.code-input')) setupCodeInputs(e.target);
  else if (e.target.matches('.pay-amount')) updatePaymentTotals();
  else if (e.target.matches('.pos-qty, .pos-price')) recalcDocumentTotals();
  else if (e.target.matches('.rc-qty, .rc-price')) recalcReceiptTotals();
  else if (e.target.matches('.rc-product-search')) updateReceiptSuggestions(e.target);
});

document.addEventListener('focusin', (e) => {
  if (e.target.matches('.rc-product-search')) updateReceiptSuggestions(e.target);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.rc-product-cell')) {
    document.querySelectorAll('.rc-suggestions').forEach((box) => { box.style.display = 'none'; });
  }
});

document.addEventListener('change', (e) => {
  if (e.target.matches('[data-sales-category], [data-sales-operation]')) applySalesFilter();
  else if (e.target.matches('[data-sales-sort]')) sortSalesRows();
  else if (e.target.matches('[data-low-stock], [data-stock-category]')) applyStockFilter();
  else if (e.target.matches('#pt-mode')) {
    const field = document.getElementById('pt-template-field');
    if (field) field.classList.toggle('hidden', e.target.value !== 'template');
  } else if (e.target.matches('.pay-amount')) updatePaymentTotals();
  else if (e.target.matches('#pf-photo')) handleProductPhoto(e.target);
  else if (e.target.matches('.pos-product')) syncDocPositionProduct(e.target);
  else if (e.target.matches('#receipt-category-filter')) {
    document.querySelectorAll('.rc-suggestions').forEach((box) => { box.style.display = 'none'; });
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  if (kind === 'login') {
    location.hash = '#/verify-email';
  } else if (kind === 'verify') {
    const code = Array.from(form.querySelectorAll('.code-input')).map((i) => i.value.trim()).join('');
    if (!/^\d{6}$/.test(code)) { toast('Введите 6 цифр из письма', 'error'); return; }
    location.hash = '#/reports/dashboard';
    toast('Почта подтверждена. Добро пожаловать!');
  } else if (kind === 'product') {
    saveProductFromForm(form);
  } else if (kind === 'program') {
    saveProgram();
  }
});
