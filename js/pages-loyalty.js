/* Loyalty: clients, program settings, promotions and customer portal. */
function loyaltyHeader(active, actions) {
  return pageHead({ title: 'Лояльность', info: 'Клиенты, карты лояльности, бонусы и акции.', tabs: pageTabsForLoyalty(active), actions: actions || '' });
}

function clientsPage() {
  const rows = DB.clients.map((c) => '<tr class="clickable" data-action="open-client" data-id="' + c.id + '" data-client-row data-search="' + esc((c.name + ' ' + c.phone + ' ' + c.card).toLowerCase()) + '">' +
    '<td class="strong">' + esc(c.name) + '</td><td>' + esc(c.phone) + '</td><td>' + esc(c.email) + '</td><td>' + esc(c.dob) + '</td><td>' + esc(c.card) + '</td>' +
    '<td class="num strong">' + money(c.bonus) + '</td><td>' + (c.expiring ? '<span class="badge badge-orange">Сгорят ' + money(c.expiring) + '</span>' : '<span class="badge badge-gray">Нет сгораний</span>') + '</td></tr>').join('');
  return loyaltyHeader('clients', btn('ВЫДАТЬ КАРТУ', { variant: 'btn-secondary', action: 'issue-card' })) + pageBody(
    '<div class="loyalty-toolbar"><div class="search-field">' + icon('search') + '<input class="input" id="client-search" placeholder="Поиск клиента" data-client-search></div><div class="spacer"></div><span class="text-muted text-small">' + DB.clients.length + ' клиентов</span></div>' +
    '<div class="table-wrap"><table class="table"><thead><tr><th>Клиент</th><th>Телефон</th><th>Email</th><th>Дата рождения</th><th>Карта</th><th class="num">Бонусы</th><th>Сгорание</th></tr></thead><tbody id="clients-body">' + rows + '</tbody></table><div class="table-empty hidden" id="clients-empty">Ничего не найдено</div></div>' +
    '<div class="pagination"><span>Страница 1</span></div>'
  );
}

function programPage() {
  const p = DB.program;
  const cards = [
    { type: 'discount', title: 'Скидка по карте', desc: 'Клиент предъявляет карту — скидка применяется автоматически.' },
    { type: 'accumulative', title: 'Накопительная скидка', desc: 'Размер скидки зависит от суммы покупок за период.' },
    { type: 'bonus', title: 'Накопительные рубли', desc: 'Процент от покупки возвращается бонусами. Можно платить ими.' }
  ].map((c) => '<button type="button" class="program-card' + (p.type === c.type ? ' active' : '') + '" data-action="select-program" data-type="' + c.type + '">' +
    '<span class="radio"></span><h3>' + c.title + '</h3><p>' + c.desc + '</p></button>').join('');

  let panel = '';
  if (p.type === 'discount') {
    panel = '<form data-form="program" id="program-form"><div class="program-panel"><h3>Параметры скидки по карте</h3>' +
      '<div class="field-row"><div class="field"><label>Размер скидки, %</label><input class="input" type="number" name="discount" min="0" max="100" value="' + p.discount + '"></div><div class="field"><label>Выдача карты</label><input class="input" value="Только через кассира" readonly></div></div>' +
      '<div class="example-box">Пример: чек на 1 500 \u20BD, скидка 5 % — клиент платит 1 425 \u20BD.</div></div>' +
      '<div class="flex items-center gap-12 mt-16">' + btn('СОХРАНИТЬ', { variant: 'btn-primary', action: 'save-program' }) + btn('КАБИНЕТ ПОКУПАТЕЛЯ', { variant: 'btn-secondary', href: '#/loyalty/customer' }) + '</div></form>';
  } else if (p.type === 'accumulative') {
    panel = '<form data-form="program" id="program-form"><div class="program-panel"><h3>Накопительная скидка</h3>' +
      '<div class="field"><label>Период накопления</label><select class="select" name="period">' + Array.from({ length: 12 }, (_, i) => '<option value="' + (i + 1) + '"' + (Number(p.period) === i + 1 ? ' selected' : '') + '>' + (i + 1) + ' мес.</option>').join('') + '</select></div>' +
      '<table class="tier-table"><thead><tr><th>Потрачено от, \u20BD</th><th>До, \u20BD</th><th>Скидка, %</th><th></th></tr></thead><tbody>' +
      p.tiers.map((t, i) => '<tr><td><input class="input" name="tierFrom" type="number" value="' + t.from + '"></td><td><input class="input" name="tierTo" type="number" value="' + (t.to == null ? '' : t.to) + '"></td><td><input class="input" name="tierDiscount" type="number" value="' + t.discount + '"></td><td><button type="button" class="kebab" data-action="delete-tier" data-index="' + i + '" aria-label="Удалить">' + icon('trash', 'icon-sm') + '</button></td></tr>').join('') +
      '</tbody></table><div class="mt-12">' + btn('ДОБАВИТЬ УРОВЕНЬ', { variant: 'btn-ghost', action: 'add-tier' }) + '</div>' +
      '<div class="example-box">Пример: клиент потратил 14 000 \u20BD за период — применяется скидка 5 %.</div></div>' +
      '<div class="flex items-center gap-12 mt-16">' + btn('СОХРАНИТЬ', { variant: 'btn-primary', action: 'save-program' }) + btn('КАБИНЕТ ПОКУПАТЕЛЯ', { variant: 'btn-secondary', href: '#/loyalty/customer' }) + '</div></form>';
  } else {
    panel = '<form data-form="program" id="program-form"><div class="program-panel"><h3>Накопительные рубли</h3>' +
      '<div class="field-row-3"><div class="field"><label>Начисление от покупки, %</label><input class="input" type="number" name="bonusPercent" value="' + p.bonusPercent + '"></div>' +
      '<div class="field"><label>Оплата бонусами, максимум %</label><input class="input" type="number" name="maxSpend" value="' + p.maxSpend + '"></div>' +
      '<div class="field"><label>Срок жизни, дней</label><input class="input" type="number" name="lifetimeDays" value="' + p.lifetimeDays + '"></div></div>' +
      '<div class="switch-row"><span>Показывать клиенту срок сгорания бонусов</span><label class="switch"><input type="checkbox" name="showExpiry"' + (p.showExpiry ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="example-box">Списание — от самых старых бонусов к новым. Пример: покупка 1 000 \u20BD — начисляется 50 бонусов, срок жизни 180 дней.</div></div>' +
      '<div class="flex items-center gap-12 mt-16">' + btn('СОХРАНИТЬ', { variant: 'btn-primary', action: 'save-program' }) + btn('КАБИНЕТ ПОКУПАТЕЛЯ', { variant: 'btn-secondary', href: '#/loyalty/customer' }) + '</div></form>';
  }

  return loyaltyHeader('program') + pageBody(
    '<p class="text-muted mb-16">Выберите одну из трёх программ лояльности. Параметры можно изменить в любой момент.</p>' +
    '<div class="program-grid">' + cards + '</div>' + panel
  );
}

function promotionsPage() {
  const items = DB.promotions.map((p) => {
    const statusBadge = p.status === 'active' ? '<span class="badge badge-green">Активна</span>' : p.status === 'scheduled' ? '<span class="badge badge-orange">Запланирована</span>' : '<span class="badge badge-gray">Завершена</span>';
    const typeLabel = p.type === '3x2' ? '3 по цене 2' : p.type === 'set' ? 'Комплект' : 'Скидка от количества';
    return '<div class="card promo-item"><div class="promo-main"><h3>' + esc(p.name) + ' <span class="badge badge-gray">' + typeLabel + '</span></h3>' +
      '<div class="promo-meta">' + esc(p.period) + ' · ' + esc(p.products) + '</div>' +
      '<div class="promo-margin">Маржинальность после акции: ' + esc(p.margin) + ' · Бонусы: ' + (p.bonusRule === 'accrue' ? 'начисляются' : p.bonusRule === 'spend' ? 'можно списывать' : 'не начисляются') + '</div></div>' + statusBadge + '</div>';
  }).join('');
  return loyaltyHeader('promotions', btn('СОЗДАТЬ АКЦИЮ', { variant: 'btn-secondary', action: 'open-promo-modal' })) + pageBody(
    '<p class="text-muted mb-16">Акции, комплекты и скидки от количества. Для каждой акции доступна аналитика маржинальной прибыли.</p>' +
    '<div class="promotions-list">' + items + '</div>'
  );
}

function clientModal(id) {
  const c = id ? DB.clients.find((x) => x.id === id) : null;
  if (!c) {
    openModal({
      title: 'Новая карта лояльности',
      body: '<form data-form="client" id="client-form">' +
        '<div class="field"><label>ФИО <span class="req">*</span></label><input class="input" name="name" required></div>' +
        '<div class="field-row"><div class="field"><label>Телефон</label><input class="input" name="phone" placeholder="+7 (___) ___-__-__"></div><div class="field"><label>Email</label><input class="input" name="email" type="email"></div></div>' +
        '<div class="field-row"><div class="field"><label>Дата рождения</label><input class="input" name="dob" type="date"></div><div class="field"><label>Номер карты</label><input class="input" name="card" value="1000 00' + String(DB.clients.length + 1).padStart(2, '0') + '" readonly></div></div>' +
        '<label class="checkbox"><input type="checkbox" name="agreement" required>Клиент подписал бумажное согласие на обработку данных</label>' +
        '<div class="field-hint mt-8">Карта лояльности выдаётся только кассиром после подписания документов.</div>' +
      '</form>',
      footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ВЫДАТЬ КАРТУ', { variant: 'btn-primary', action: 'submit-client' })
    });
    return;
  }
  openModal({
    title: 'Карта лояльности',
    body: '<div class="profile-card" style="padding:0 0 16px;border-bottom:1px solid var(--border)"><div class="profile-avatar">' + esc(initials(c.name)) + '</div><div class="list-main"><h2>' + esc(c.name) + '</h2><div class="text-muted text-small">Карта ' + esc(c.card) + '</div>' +
      '<div class="profile-info"><div class="profile-row">' + icon('phone') + esc(c.phone) + '</div><div class="profile-row">' + icon('mail') + esc(c.email) + '</div><div class="profile-row">' + icon('calendar') + 'Дата рождения: ' + esc(c.dob) + '</div></div></div></div>' +
      '<div class="report-summary mt-16"><div class="card card-pad"><div class="text-small text-muted">Бонусный баланс</div><div class="metric-value">' + money(c.bonus) + '</div></div><div class="card card-pad"><div class="text-small text-muted">Потрачено всего</div><div class="metric-value">' + money(c.spent) + '</div></div><div class="card card-pad"><div class="text-small text-muted">Сгорят</div><div class="metric-value">' + money(c.expiring) + '</div>' + (c.expiringDate ? '<div class="text-small text-muted">до ' + esc(c.expiringDate) + '</div>' : '') + '</div></div>' +
      '<h3 class="card-title mt-16">История бонусов</h3><div class="bonus-history">' +
        '<div class="bonus-row"><span>Начисление за покупку<br><span class="text-small text-muted">22.11.2026</span></span><span class="bonus-amount bonus-plus">+ 250 \u20BD</span></div>' +
        '<div class="bonus-row"><span>Оплата бонусами<br><span class="text-small text-muted">20.11.2026</span></span><span class="bonus-amount bonus-minus">− 300 \u20BD</span></div>' +
        '<div class="bonus-row"><span>Начисление за покупку<br><span class="text-small text-muted">18.11.2026</span></span><span class="bonus-amount bonus-plus">+ 120 \u20BD</span></div>' +
      '</div>',
    footer: btn('ЗАКРЫТЬ', { action: 'close-modal' })
  });
}

function promoModal() {
  openModal({
    title: 'Новая акция',
    body: '<form data-form="promotion" id="promotion-form">' +
      '<div class="field"><label>Название <span class="req">*</span></label><input class="input" name="name" required placeholder="Например, 3 по цене 2"></div>' +
      '<div class="field"><label>Тип акции</label><select class="select" name="type"><option value="3x2">3 по цене 2</option><option value="set">Комплект (набор)</option><option value="qty">Скидка от количества</option></select></div>' +
      '<div class="field-row"><div class="field"><label>Действует с</label><input class="input" type="date" name="from" value="2026-12-01"></div><div class="field"><label>По</label><input class="input" type="date" name="to" value="2026-12-31"></div></div>' +
      '<div class="field"><label>Товары и категории</label><select class="select" name="products"><option>Игрушки</option><option>Крупы</option><option>Напитки</option><option>Овощи</option><option>Фрукты</option></select></div>' +
      '<div class="field"><label>Бонусы для акционных товаров</label><select class="select" name="bonusRule"><option value="accrue">Начислять бонусы</option><option value="spend">Разрешить списание бонусов</option><option value="none">Не начислять и не списывать</option></select></div>' +
      '<div class="field"><label>Срок жизни бонусов по акции</label><input class="input" type="number" name="lifetime" value="180" min="1"><div class="field-hint">Дата изменения баланса бонусов фиксируется в момент покупки.</div></div>' +
      '<div class="margin-preview"><h4>Аналитика маржинальной прибыли</h4><div class="margin-row"><span>Маржа до акции</span><strong>24,2 %</strong></div><div class="margin-row"><span>Прогноз маржи</span><strong>18,5 %</strong></div><div class="margin-row"><span>Стоимость скидки</span><strong>5 240 \u20BD</strong></div></div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('СОЗДАТЬ АКЦИЮ', { variant: 'btn-primary', action: 'submit-promotion' })
  });
}

function customerPortalPage() {
  const c = DB.clients[0];
  const expiring = DB.clients.filter((x) => x.expiring > 0);
  return '<div class="customer-page"><header class="customer-head"><a class="brand" href="#/reports/dashboard"><span class="brand-mark">К</span><span>Кабинет</span></a><a class="back" href="#/loyalty/clients">' + icon('arrow-left', 'icon-sm') + 'Вернуться в кабинет</a></header>' +
    '<div class="customer-wrap">' +
      '<div class="loyalty-card"><div class="lc-label">Клуб друзей</div><div class="lc-name">' + esc(c.name) + '</div><div class="lc-number">' + esc(c.card) + '</div></div>' +
      '<div class="loyalty-balance"><div class="label">Бонусный баланс</div><div class="value">' + money(c.bonus) + '</div>' +
        (c.expiring ? '<div class="expiring-box">' + icon('clock') + '<span><strong>' + money(c.expiring) + '</strong> сгорят ' + esc(c.expiringDate) + '. Сначала списываются самые старые бонусы.</span></div>' : '') +
      '</div>' +
      '<div class="customer-section"><h2>История бонусов</h2><div class="bonus-history">' +
        '<div class="bonus-row"><div class="list-icon">' + icon('gift', 'icon-sm') + '</div><span>Начисление за покупку<br><span class="text-small text-muted">22.11.2026 · чек № 1795599237463</span></span><span class="bonus-amount bonus-plus">+ 250 \u20BD</span></div>' +
        '<div class="bonus-row"><div class="list-icon">' + icon('wallet', 'icon-sm') + '</div><span>Оплата бонусами<br><span class="text-small text-muted">20.11.2026 · чек № 1795598871230</span></span><span class="bonus-amount bonus-minus">− 300 \u20BD</span></div>' +
        '<div class="bonus-row"><div class="list-icon">' + icon('gift', 'icon-sm') + '</div><span>Начисление за покупку<br><span class="text-small text-muted">18.11.2026 · чек № 1795598210044</span></span><span class="bonus-amount bonus-plus">+ 120 \u20BD</span></div>' +
      '</div></div>' +
      '<div class="customer-promo"><h3>3 по цене 2</h3><p>Акция действует до 30 ноября на все игрушки. Бонусы за акционные товары начисляются.</p></div>' +
      '<div class="customer-promo" style="background:#f3f8fb;border-color:#dbe8f0"><h3>Комплект «Завтрак»</h3><p>Соберите набор из крупы и напитка — скидка 15 %. Акция начнётся 1 декабря.</p></div>' +
      (expiring.length > 1 ? '<p class="text-small text-muted mt-16">У ' + (expiring.length - 1) + ' клиентов тоже есть сгорающие бонусы. Кабинет покупателя показывает каждому только его данные.</p>' : '') +
    '</div></div>';
}
