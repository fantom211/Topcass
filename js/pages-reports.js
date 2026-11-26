/* Reports screens: dashboard, sales, profit, totals. */
function dateAction() {
  return '<button class="date-btn" data-action="pick-date">Сегодня ' + icon('calendar', 'icon-sm') + '</button>';
}

function dashboardPage() {
  const sales = 14188.3;
  const profit = 2935.35;
  return pageHead({
    title: esc(DB.currentStore),
    tabs: pageTabsForReports('dashboard'),
    actions: dateAction()
  }) +
  pageBody(
    '<div class="dash-grid">' +
      '<div class="card metric-card dash-sales">' +
        '<span class="card-info">' + infoIcon('Продажи за выбранный период с разбивкой по способу оплаты') + '</span>' +
        '<div class="metric-top"><div class="metric-main">' +
          '<div class="metric-label">Продажи за сегодня</div>' +
          '<div class="metric-value">' + money(sales) + '</div>' +
          '<div class="legend"><span class="dot dot-blue"></span>Наличные — ' + money(sales) + '</div>' +
          '<div class="legend"><span class="dot dot-orange"></span>Картой — 0 \u20BD</div>' +
          '<div class="cash-block">Денег в кассе<strong>' + money(sales) + '</strong></div>' +
        '</div>' + donut(100, 'var(--chart-blue)', '#e8edf3', '<strong>100%</strong>наличные') + '</div>' +
        '<div class="metric-actions">' + btn('В ПРОДАЖИ', { variant: 'btn-primary', href: '#/reports/sales' }) + btn('ДЕТАЛЬНЫЙ ОТЧЁТ', { variant: 'btn-secondary', href: '#/reports/sales' }) + '</div>' +
      '</div>' +
      '<div class="card metric-card dash-profit">' +
        '<span class="card-info">' + infoIcon('Валовая прибыль за выбранный период') + '</span>' +
        '<div class="metric-top"><div class="metric-main">' +
          '<div class="metric-label">Прибыль за сегодня</div>' +
          '<div class="metric-value">' + money(profit) + '</div>' +
          '<div class="legend"><span class="dot dot-green"></span>Маржинальность — 21 %</div>' +
        '</div>' + donut(21, 'var(--chart-green)', 'var(--chart-green-track)', '<strong>21 %</strong>маржа') + '</div>' +
        '<div class="dash-card-note">Валовая прибыль — это продажи минус закупочная стоимость.</div>' +
      '</div>' +
      '<div class="card metric-card dash-returns">' +
        '<span class="card-info">' + infoIcon('Сумма и количество возвратов за день') + '</span>' +
        '<div class="metric-label">Сумма возвратов</div>' +
        '<div class="metric-value">0 \u20BD</div>' +
        '<div class="return-count">Кол-во возвратов<strong>0</strong></div>' +
        '<div class="mt-16"></div>' + btn('ПЕРЕЙТИ К ВОЗВРАТАМ', { variant: 'btn-secondary', href: '#/reports/sales' }) +
      '</div>' +
      '<div class="card promo-card dash-promo">' +
        '<div class="promo-illustration"><span class="cloud a"></span><span class="cloud b"></span><span class="cloud c"></span><span class="promo-icon">' + icon('clock') + '</span></div>' +
        '<p>Создайте первую акцию за 3 минуты. Ваши клиенты будут оставлять больше денег за одну покупку.</p>' +
        btn('СОЗДАТЬ АКЦИЮ', { variant: 'btn-secondary', href: '#/loyalty/promotions' }) +
      '</div>' +
      '<div class="card promo-card dash-promo">' +
        '<div class="promo-illustration"><span class="cloud a"></span><span class="cloud b"></span><span class="cloud c"></span><span class="promo-icon">' + icon('users') + '</span></div>' +
        '<p>Удерживайте и привлекайте постоянных клиентов. Они принесут больше прибыли вашему бизнесу.</p>' +
        btn('ДОБАВИТЬ КЛИЕНТОВ', { variant: 'btn-secondary', href: '#/loyalty/clients' }) +
      '</div>' +
      '<div class="card metric-card dash-avg">' +
        '<span class="card-info">' + infoIcon('Среднее количество позиций в чеке за день') + '</span>' +
        '<div class="metric-label">Глубина чека</div>' +
        '<div class="metric-value">2 <span class="delta">+2,16</span></div>' +
      '</div>' +
      '<div class="card metric-card dash-receipts">' +
        '<span class="card-info">' + infoIcon('Количество чеков за день') + '</span>' +
        '<div class="metric-label">Кол-во чеков</div>' +
        '<div class="metric-value">6 <span class="delta">+6</span></div>' +
      '</div>' +
      '<div class="banner dash-banner">' +
        '<div><h3>Оплата по QR-коду</h3><p>Принимайте оплату через СБП и Яндекс Пэй. Комиссия — от 0,4 %, зачисление — мгновенно.</p>' +
        '<div style="margin-top:18px">' + btn('ПОДКЛЮЧИТЬ', { variant: 'btn-secondary', className: 'banner-btn', href: '#/integrations' }) + '</div></div>' +
        qrMarkup() +
      '</div>' +
    '</div>'
  );
}

function qrMarkup() {
  const pattern = [0,0,1,1,1,1,0,0,1, 0,1,0,0,1,0,1,0,0, 1,0,0,1,0,0,1,1,0, 1,0,1,0,1,1,0,0,1, 0,1,0,1,0,0,1,0,0, 0,0,1,0,1,1,0,1,0, 1,1,0,1,0,0,1,0,1, 0,0,1,0,1,0,0,1,0, 1,0,0,1,1,0,0,0,1, 0,1,1,0,0,1,1,0,1, 0,0,1,1,0,0,1,1,0, 1,0,0,1,0,0,1,0,1, 0,1,1,0,1,0,0,1,0, 0,1,0,0,1,1,0,0,1, 1,0,1,1,0,0,1,1,1, 0,0,1,0,1,0,1,0,0, 1,1,1,0,0,1,0,1,1, 0,0,1,1,0,1,0,0,1, 1,0,0,1,1,0,1,1,0, 0,1,1,0,0,1,0,1,1, 1,0,1,1,1,0,1,0,1];
  return '<div class="qr" aria-hidden="true">' + pattern.map((v) => '<i class="' + (v ? '' : 'off') + '"></i>').join('') + '</div>';
}

function salesPage() {
  const rows = DB.salesRows.map((r) => '<div class="sales-row" data-sales-row data-name="' + esc(r.name.toLowerCase()) + '" data-category="' + r.category + '" data-operation="' + r.operation + '">' +
    productThumb({ emoji: r.emoji }) +
    '<div class="sales-name">' + esc(r.name) + '</div>' +
    '<div class="sales-qty">' + r.qty + '</div>' +
    '<div class="sales-amount">' + money(r.amount) + '</div>' +
  '</div>').join('');

  return pageHead({
    title: esc(DB.currentStore),
    tabs: pageTabsForReports('sales'),
    actions: dateAction()
  }) + pageBody(
    '<div class="sales-toolbar">' +
      '<div class="search-field">' + icon('search') + '<input class="input" id="sales-search" placeholder="Поиск..." data-sales-search></div>' +
      '<select class="select" id="sales-sort" data-sales-sort><option>от А до Я</option><option>от Я до А</option><option>по сумме</option></select>' +
      '<select class="select" id="sales-category" data-sales-category><option value="">Все категории</option>' +
        DB.categories.filter((c) => !c.parentId).map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select>' +
      '<select class="select" id="sales-operation" data-sales-operation><option value="">Приход</option><option value="Расход">Расход</option></select>' +
      '<div class="spacer"></div>' +
      '<button class="btn-icon" data-action="export-sales" title="Экспорт">' + icon('download') + '</button>' +
    '</div>' +
    '<div class="sales-summary">' +
      summaryCard('Выручка', money(14188.3)) +
      summaryCard('Прибыль', money(2935.35)) +
      summaryCard('Средний чек', money(2364.72)) +
      summaryCard('Чеков', '6') +
    '</div>' +
    '<div class="sales-list" id="sales-list">' + rows + '<div class="table-empty hidden" id="sales-empty">Ничего не найдено</div></div>' +
    '<div class="pagination"><button class="page-btn" aria-label="Назад">' + icon('chevron_left', 'icon-sm') + '</button><span>Страница 1</span><button class="page-btn" aria-label="Вперёд">' + icon('chevron_right', 'icon-sm') + '</button></div>'
  );
}

function summaryCard(label, value) {
  return '<div class="card"><div class="label">' + label + '</div><div class="value">' + value + '</div></div>';
}

function profitPage() {
  const content = '<div class="report-summary">' +
      summaryCard('Выручка', money(14188.3)) +
      summaryCard('Прибыль', money(2935.35)) +
      summaryCard('Маржинальность', '21 %') +
    '</div>' +
    '<div class="table-wrap"><table class="table"><thead><tr><th>Показатель</th><th class="num">Значение</th><th class="num">Доля</th></tr></thead><tbody>' +
      '<tr><td>Выручка</td><td class="num strong">' + money(14188.3) + '</td><td class="num">100 %</td></tr>' +
      '<tr><td>Себестоимость</td><td class="num">' + money(11252.95) + '</td><td class="num">79 %</td></tr>' +
      '<tr><td>Валовая прибыль</td><td class="num strong">' + money(2935.35) + '</td><td class="num">21 %</td></tr>' +
      '<tr><td>Средний чек</td><td class="num">' + money(2364.72) + '</td><td class="num">—</td></tr>' +
    '</tbody></table></div>';

  return pageHead({
    title: esc(DB.currentStore),
    tabs: pageTabsForReports('profit'),
    actions: dateAction()
  }) + pageBody(content);
}

function totalsPage() {
  return pageHead({
    title: esc(DB.currentStore),
    tabs: pageTabsForReports('totals'),
    actions: btn('ВИРТУАЛЬНЫЙ ТЕРМИНАЛ', { variant: 'btn-secondary', action: 'open-payment' }) + dateAction()
  }) + pageBody(
    '<div class="report-summary">' +
      summaryCard('Выручка', money(14188.3)) +
      summaryCard('Возвраты', '0 \u20BD') +
      summaryCard('Прибыль', money(2935.35)) +
    '</div>' +
    '<div class="card card-pad"><h3 class="card-title mb-16">Способы оплаты</h3><div class="payments-list">' +
      '<div class="payment-row"><span class="payment-pill">' + icon('banknote', 'icon-sm') + 'Наличные</span><strong>' + money(14188.3) + '</strong></div>' +
      '<div class="payment-row"><span class="payment-pill">' + icon('card', 'icon-sm') + 'Картой</span><strong>' + money(0) + '</strong></div>' +
      '<div class="payment-row"><span class="payment-pill">' + icon('gift', 'icon-sm') + 'Бонусами</span><strong>' + money(0) + '</strong></div>' +
    '</div></div>' +
    '<div class="card card-pad mt-16"><h3 class="card-title mb-16">Итоги за день</h3>' +
      '<div class="settings-row"><div><div class="label">Количество чеков</div></div><div>6</div></div>' +
      '<div class="settings-row"><div><div class="label">Средний чек</div></div><div>' + money(2364.72) + '</div></div>' +
      '<div class="settings-row"><div><div class="label">Денег в кассе</div></div><div><strong>' + money(14188.3) + '</strong></div></div>' +
    '</div>'
  );
}
