/* Auth, profile, staff and secondary sections. */
function authLayout(inner) {
  return '<div class="auth-page"><aside class="auth-side">' +
    '<div><div class="auth-brand"><span class="brand-mark">К</span><span>Кабинет</span></div>' +
    '<h1>Управляйте розницей в одном окне</h1><p>Торговые точки, кассы, товары, документы, отчёты и программа лояльности — в едином личном кабинете.</p>' +
    '<div class="auth-points"><div>' + icon('check-circle') + 'Вложенные категории товаров</div><div>' + icon('check-circle') + 'Кассы и склады онлайн</div><div>' + icon('check-circle') + 'Бонусы и акции для клиентов</div></div></div>' +
    '<div class="auth-copy">© 2026 Кабинет. Демонстрационный интерфейс.</div></aside>' +
    '<main class="auth-main">' + inner + '</main></div>';
}

function loginPage() {
  return authLayout('<div class="auth-card"><h1>Вход в кабинет</h1><p class="auth-sub">Введите email и пароль, чтобы продолжить</p>' +
    '<form data-form="login"><div class="field"><label>Email</label><input class="input" type="email" name="email" required value="d.perepichka2905@gmail.com"></div>' +
    '<div class="field"><label>Пароль</label><div class="flex gap-8"><input class="input" type="password" name="password" id="login-password" required value="demo1234"><button class="btn-icon" type="button" data-action="toggle-password" title="Показать пароль">' + icon('eye') + '</button></div></div>' +
    '<button class="btn btn-primary" type="submit">ВОЙТИ</button></form>' +
    '<div class="auth-links"><button class="link-btn" data-action="forgot-password">Забыли пароль?</button><a href="#/verify-email" class="text-small">Войти по коду</a></div>' +
    '<div class="auth-hint">Демонстрационный режим: данные хранятся только в браузере. Регистрация и реальные интеграции не выполняются.</div></div>');
}

function verifyEmailPage() {
  return authLayout('<div class="auth-card"><h1>Подтверждение почты</h1><p class="auth-sub">Мы отправили код на ' + esc(DB.user.email) + '</p>' +
    '<form data-form="verify"><div class="code-inputs">' + Array.from({ length: 6 }, (_, i) => '<input class="code-input" inputmode="numeric" maxlength="1" aria-label="Цифра ' + (i + 1) + '"' + (i === 0 ? ' autofocus' : '') + '>').join('') + '</div>' +
    '<button class="btn btn-primary" type="submit">ПОДТВЕРДИТЬ</button></form>' +
    '<div class="auth-links"><button class="link-btn" data-action="resend-code">Отправить код ещё раз</button><a href="#/login" class="text-small">Назад</a></div>' +
    '<div class="auth-hint">Демо: введите любые 6 цифр.</div></div>');
}

function verifyPhonePage() {
  return authLayout('<div class="auth-card"><h1>Подтверждение телефона</h1><p class="auth-sub">Подтверждение по SMS появится позже. Интерфейс уже подготовлен для шлюза.</p>' +
    '<div class="field"><label>Телефон</label><input class="input" value="' + esc(DB.user.phone) + '" readonly></div>' +
    '<div class="code-inputs"><input class="code-input" disabled><input class="code-input" disabled><input class="code-input" disabled><input class="code-input" disabled><input class="code-input" disabled><input class="code-input" disabled></div>' +
    '<div class="auth-hint">SMS-шлюз не подключён. Это заглушка для будущей интеграции.</div>' +
    '<a class="btn btn-secondary mt-16" href="#/profile">ВЕРНУТЬСЯ В ПРОФИЛЬ</a></div>');
}

function profilePage() {
  const user = DB.user;
  return pageHead({
    title: 'Профиль',
    actions: btn('ИЗМЕНИТЬ ПРОФИЛЬ', { variant: 'btn-secondary', action: 'edit-profile' }) + btn('ВЫЙТИ', { variant: 'btn-secondary', action: 'logout' })
  }) + pageBody(
    '<div class="card profile-card"><div class="profile-avatar">' + esc(initials(user.name)) + '</div><div class="list-main"><h2>' + esc(user.name) + '</h2><div class="profile-role">' + esc(user.role) + '</div>' +
      '<div class="profile-info">' +
        '<div class="profile-row">' + icon('mail') + esc(user.email) + (user.emailVerified ? '<span class="badge badge-green">Подтверждён</span>' : '<span class="badge badge-orange">Не подтверждён</span>') + '</div>' +
        '<div class="profile-row">' + icon('phone') + esc(user.phone) + (user.phoneVerified ? '<span class="badge badge-green">Подтверждён</span>' : '<span class="badge badge-orange">Подтверждение по SMS</span>') + '</div>' +
      '</div><div class="profile-actions">' + btn('ИЗМЕНИТЬ ПАРОЛЬ', { variant: 'btn-secondary', action: 'open-password-modal' }) + btn('ПОДТВЕРДИТЬ ТЕЛЕФОН', { variant: 'btn-secondary', href: '#/verify-phone' }) + '</div></div></div>' +
    '<div class="card settings-card"><h3>Организации</h3>' + DB.orgs.map((o) => '<div class="settings-row"><div><div class="label">' + esc(o.short) + '</div><div class="sub">ИНН ' + esc(o.inn) + '</div></div>' + (o.primary ? '<span class="badge badge-green">Основная</span>' : '<a href="#/shops/legal-persons" class="text-small">Управлять</a>') + '</div>').join('') + '</div>' +
    '<div class="card settings-card"><h3>Демо-данные</h3><div class="settings-row"><div><div class="label">Сбросить состояние</div><div class="sub">Вернуть исходные демонстрационные данные</div></div>' + btn('СБРОСИТЬ', { variant: 'btn-secondary', action: 'reset-demo' }) + '</div></div>'
  );
}

function integrationsPage() {
  const cards = DB.integrations.map((i) => '<div class="card integration-card"><span class="integration-logo" style="background:' + i.color + ';color:' + i.textColor + '">' + i.code + '</span>' +
    '<div class="list-main"><h3>' + esc(i.name) + '</h3><p>' + esc(i.description) + '</p><span class="badge ' + (i.connected ? 'badge-green' : 'badge-gray') + '">' + (i.connected ? 'Подключено' : 'Не подключено') + '</span></div>' +
    '<div class="integration-actions">' + (i.connected ? btn('ОТКЛЮЧИТЬ', { variant: 'btn-secondary', action: 'toggle-integration', data: { id: i.id } }) : btn('ПОДКЛЮЧИТЬ', { variant: 'btn-secondary', action: 'toggle-integration', data: { id: i.id } })) + '</div></div>').join('');
  return pageHead({ title: 'Интеграции', info: 'Подключение платёжных и учётных сервисов. В демо-режиме подключение имитируется.' }) + pageBody('<div class="integration-grid">' + cards + '</div>');
}

function staffPage(tab) {
  const active = tab || 'cashiers';
  let content = '';
  if (active === 'shifts') {
    const shift = DB.shift;
    const open = shift.status === 'open';
    content = '<div class="card shift-card"><div class="shift-head"><div><h3>Текущая смена</h3><div class="shift-meta">Магазин: ' + esc(shift.store) + '<br>Кассир: ' + esc(shift.cashier) + '<br>Открыта: ' + esc(shift.openedAt) + '</div></div>' +
      '<span class="shift-status' + (open ? '' : ' closed') + '">' + (open ? 'Открыта' : 'Закрыта') + '</span></div>' +
      '<div class="shift-cash">Денег в кассе<strong>' + (open ? money(shift.cash) : money(0)) + '</strong></div>' +
      '<div class="mt-16">' + (open ? btn('ЗАКРЫТЬ СМЕНУ', { variant: 'btn-secondary', action: 'shift-confirm', data: { next: 'closed' } }) : btn('ОТКРЫТЬ СМЕНУ', { variant: 'btn-primary', action: 'shift-confirm', data: { next: 'open' } })) + '</div></div>' +
      '<h3 class="card-title mt-24 mb-12">История смен</h3><div class="table-wrap"><table class="table"><thead><tr><th>Дата</th><th>Кассир</th><th>Магазин</th><th>Открыта</th><th>Закрыта</th><th class="num">Выручка</th><th>Статус</th></tr></thead><tbody>' +
      DB.shifts.map((s) => '<tr><td>' + esc(s.date) + '</td><td>' + esc(s.cashier) + '</td><td>' + esc(s.store) + '</td><td>' + esc(s.opened) + '</td><td>' + esc(s.closed) + '</td><td class="num">' + money(s.cash) + '</td><td>' + (s.status === 'open' ? '<span class="badge badge-green">Открыта</span>' : '<span class="badge badge-gray">Закрыта</span>') + '</td></tr>').join('') +
      '</tbody></table></div>';
  } else {
    content = '<div class="loyalty-toolbar"><span class="text-muted text-small">' + DB.cashiers.length + ' сотрудников</span><div class="spacer"></div>' + btn('ДОБАВИТЬ КАССИРА', { variant: 'btn-secondary', action: 'open-cashier-modal' }) + '</div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>Сотрудник</th><th>Роль</th><th>Магазин</th><th>Статус</th><th></th></tr></thead><tbody>' +
      DB.cashiers.map((c) => '<tr><td class="strong">' + esc(c.name) + '</td><td>' + esc(c.role) + '</td><td>' + esc(STORE_LABEL(c.storeId)) + '</td><td>' + (c.status === 'active' ? '<span class="badge badge-green">Активен</span>' : '<span class="badge badge-orange">Заблокирован</span>') + '</td><td class="num"><button class="kebab" data-action="cashier-menu" data-id="' + c.id + '" aria-label="Действия">' + icon('more') + '</button></td></tr>').join('') +
      '</tbody></table></div>';
  }
  return pageHead({
    title: 'Сотрудники',
    info: 'Кассиры и удалённое управление сменами. Смену можно открыть и закрыть из личного кабинета.',
    tabs: pageTabsForStaff(active)
  }) + pageBody(content);
}

function cashierModal() {
  openModal({
    title: 'Новый кассир',
    body: '<form data-form="cashier" id="cashier-form">' +
      '<div class="field"><label>ФИО <span class="req">*</span></label><input class="input" name="name" required></div>' +
      '<div class="field"><label>Роль</label><select class="select" name="role"><option>Кассир</option><option>Старший кассир</option><option>Управляющий</option></select></div>' +
      '<div class="field"><label>Магазин</label><select class="select" name="storeId">' + DB.stores.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select></div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ДОБАВИТЬ', { variant: 'btn-primary', action: 'submit-cashier' })
  });
}

function supportModal() {
  openModal({
    title: 'Задать вопрос',
    body: '<form data-form="support" id="support-form"><div class="field"><label>Тема</label><input class="input" name="subject" placeholder="Например, подключение кассы"></div>' +
      '<div class="field"><label>Сообщение</label><textarea class="textarea" name="message" placeholder="Опишите ситуацию"></textarea></div></form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ОТПРАВИТЬ', { variant: 'btn-primary', action: 'submit-support' })
  });
}

function editProfileModal() {
  const user = DB.user;
  openModal({
    title: 'Изменение профиля',
    body: '<form data-form="profile" id="profile-form">' +
      '<div class="field"><label>ФИО <span class="req">*</span></label><input class="input" name="name" required value="' + esc(user.name) + '"></div>' +
      '<div class="field"><label>Email</label><input class="input" type="email" name="email" value="' + esc(user.email) + '"></div>' +
      '<div class="field"><label>Телефон</label><input class="input" name="phone" value="' + esc(user.phone) + '"></div>' +
      '<div class="field-hint">Изменение email в демо-режиме не требует повторного подтверждения.</div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('СОХРАНИТЬ', { variant: 'btn-primary', action: 'submit-profile' })
  });
}

function passwordModal() {
  openModal({
    title: 'Изменение пароля',
    body: '<form data-form="password" id="password-form"><div class="field"><label>Текущий пароль</label><input class="input" type="password" name="old"></div>' +
      '<div class="field"><label>Новый пароль</label><input class="input" type="password" name="new" required></div>' +
      '<div class="field"><label>Повторите новый пароль</label><input class="input" type="password" name="repeat" required></div></form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('СОХРАНИТЬ', { variant: 'btn-primary', action: 'submit-password' })
  });
}

function paymentRowHtml() {
  return '<div class="payment-row-editor"><select class="select pay-method"><option value="cash">Наличные</option><option value="card">Карта</option><option value="bonus">Бонусы</option></select>' +
    '<input class="input pay-amount" type="number" min="0" step="0.01" placeholder="0,00" value="0">' +
    '<button class="btn-icon" type="button" data-action="remove-payment-row" title="Удалить">' + icon('trash') + '</button></div>';
}

function paymentModal() {
  openModal({
    title: 'Виртуальный терминал',
    body: '<p class="text-muted mb-16">Сумма к оплате: <strong>' + money(14188.3) + '</strong>. Распределите платеж по способам оплаты — сумма должна совпадать с чеком.</p>' +
      '<div id="payment-rows">' + paymentRowHtml() + '</div>' +
      '<div class="mt-12">' + btn('ДОБАВИТЬ СПОСОБ ОПЛАТЫ', { variant: 'btn-ghost', action: 'add-payment-row' }) + '</div>' +
      '<div class="payment-summary mt-16"><div class="settings-row"><span>Внесено</span><strong id="pay-sum">0,00 ₽</strong></div>' +
      '<div class="settings-row"><span>Остаток</span><strong id="pay-rest">' + money(14188.3) + '</strong></div></div>' +
      '<div class="transfer-info mt-16">' + icon('info', 'icon-sm') + 'При оплате наличными сумма больше чека считается сдачей. Демонстрация без реального терминала.</div>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ПРИНЯТЬ ОПЛАТУ', { variant: 'btn-primary', action: 'submit-payment' })
  });
  updatePaymentTotals();
}

function addPaymentRow() {
  const rows = document.getElementById('payment-rows');
  if (rows) { rows.insertAdjacentHTML('beforeend', paymentRowHtml()); updatePaymentTotals(); }
}

function updatePaymentTotals() {
  const due = 14188.3;
  const amounts = Array.from(document.querySelectorAll('.pay-amount'));
  const sum = amounts.reduce((acc, input) => acc + (Number(input.value) || 0), 0);
  const sumEl = document.getElementById('pay-sum');
  const restEl = document.getElementById('pay-rest');
  if (sumEl) sumEl.textContent = money(sum);
  if (restEl) {
    restEl.textContent = money(due - sum);
    restEl.style.color = Math.abs(due - sum) < 0.01 ? 'var(--success)' : 'var(--danger, #d64545)';
  }
}

function dateModal() {
  openModal({
    title: 'Период отчёта',
    size: 'modal-sm',
    body: '<form data-form="date" id="date-form"><div class="field"><label>С даты</label><input class="input" type="date" name="from" value="2026-11-25"></div>' +
      '<div class="field"><label>По дату</label><input class="input" type="date" name="to" value="2026-11-25"></div></form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ПРИМЕНИТЬ', { variant: 'btn-primary', action: 'submit-date' })
  });
}
