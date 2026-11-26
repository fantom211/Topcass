/* Documents, receipts and printing-related lists. */
function documentsPage() {
  const rows = DB.documents.slice(0, 14).map((d) => '<tr class="clickable" data-action="open-doc" data-id="' + d.id + '" data-doc-row data-search="' + esc((d.number + ' ' + d.type + ' ' + d.counterparty).toLowerCase()) + '">' +
    '<td>' + esc(d.accepted) + '</td><td>' + esc(d.date) + '</td><td>' + esc(d.type) + '</td><td>' + esc(d.number) + '</td><td>' + esc(d.counterparty) + '</td><td class="num doc-total">' + money(d.amount) + '</td></tr>').join('');

  return pageHead({
    title: '<span class="title-with-chevron">Все магазины <button class="title-chevron" data-action="doc-store-filter" aria-label="Выбрать магазин">' + icon('chevron_down', 'icon-sm') + '</button></span>',
    tabs: tabsHtml([{ label: 'Журнал документов', href: '#/documents', active: true }]),
    actions: btn('НОВЫЙ ДОКУМЕНТ', { variant: 'btn-secondary', action: 'open-doc-modal' }) + btn('ЗАГРУЗИТЬ УПД', { variant: 'btn-secondary', action: 'upload-upd' })
  }) + pageBody(
    '<div class="filter-card"><div class="filter-main"><div class="search-field">' + icon('search') + '<input class="input" id="doc-search" placeholder="Поиск по номеру документа" data-doc-search></div>' +
      '<span class="filters-caption">ФИЛЬТРЫ</span></div>' +
      '<div class="filters-extra">' +
        '<div class="field"><label>Тип документа</label><select class="select"><option>Все типы</option><option>Оприходование</option><option>Списание</option><option>Товарная накладная</option><option>Кассовая смена</option></select></div>' +
        '<div class="field"><label>Период</label><select class="select"><option>Сегодня</option><option>Последние 7 дней</option><option>Последние 30 дней</option></select></div>' +
        '<div class="field"><label>Контрагент</label><select class="select"><option>Все контрагенты</option><option>ООО «Поставка»</option><option>ООО «Продукт-Опт»</option></select></div>' +
      '</div></div>' +
    '<div class="table-wrap"><table class="table doc-table"><thead><tr>' +
      '<th><button class="table-sort">Принят к учёту ' + icon('sort') + '</button></th>' +
      '<th><button class="table-sort">Дата документа ' + icon('sort') + '</button></th>' +
      '<th><button class="table-sort">Тип документа ' + icon('sort') + '</button></th>' +
      '<th><button class="table-sort">№ документа ' + icon('sort') + '</button></th>' +
      '<th><button class="table-sort">Контрагент ' + icon('sort') + '</button></th>' +
      '<th class="num"><button class="table-sort">Сумма, \u20BD ' + icon('sort') + '</button></th>' +
    '</tr></thead><tbody id="doc-table-body">' + rows + '</tbody></table><div class="table-empty hidden" id="doc-empty">Ничего не найдено</div></div>' +
    '<div class="pagination"><span>Страница 1</span></div>'
  );
}

function docTypeTemplates() {
  return [
    { type: 'Товарная накладная', desc: 'Поступление товара от поставщика', icon: 'inbox' },
    { type: 'Оприходование', desc: 'Увеличение остатков на складе', icon: 'plus' },
    { type: 'Списание', desc: 'Списание недостачи или порчи', icon: 'trash' },
    { type: 'Кассовая смена', desc: 'Итоги смены и выручка', icon: 'wallet' }
  ];
}

function docPositionRowHtml() {
  const options = DB.products.map((p) => '<option value="' + p.id + '" data-price="' + p.price + '" data-unit="' + p.unit + '">' + esc(p.name) + '</option>').join('');
  const first = DB.products[0];
  return '<tr class="doc-position"><td><select class="select pos-product">' + options + '</select></td>' +
    '<td><input class="input pos-qty" type="number" min="0.001" step="0.001" value="1"></td>' +
    '<td><input class="input pos-price" type="number" min="0" step="0.01" value="' + (first ? first.price : 0) + '"></td>' +
    '<td class="num pos-sum">' + money(first ? first.price : 0) + '</td>' +
    '<td><button class="kebab" type="button" data-action="remove-doc-position" title="Удалить">' + icon('trash') + '</button></td></tr>';
}

function documentPositions() {
  return Array.from(document.querySelectorAll('.doc-position')).map((row) => {
    const select = row.querySelector('.pos-product');
    const product = DB.products.find((p) => p.id === (select && select.value));
    return {
      id: product ? product.id : '',
      name: product ? product.name : 'Товар',
      qty: Number((row.querySelector('.pos-qty') || {}).value) || 0,
      price: Number((row.querySelector('.pos-price') || {}).value) || 0,
      unit: product ? product.unit : 'шт'
    };
  });
}

function documentPositionsTotal() {
  return documentPositions().reduce((sum, pos) => sum + pos.qty * pos.price, 0);
}

function recalcDocumentTotals() {
  document.querySelectorAll('.doc-position').forEach((row) => {
    const qty = Number((row.querySelector('.pos-qty') || {}).value) || 0;
    const price = Number((row.querySelector('.pos-price') || {}).value) || 0;
    const sumEl = row.querySelector('.pos-sum');
    if (sumEl) sumEl.textContent = money(qty * price);
  });
  const totalEl = document.getElementById('doc-positions-total');
  if (totalEl) totalEl.textContent = money(documentPositionsTotal());
}

function addDocumentPosition() {
  const body = document.getElementById('doc-positions');
  if (body) { body.insertAdjacentHTML('beforeend', docPositionRowHtml()); recalcDocumentTotals(); }
}

function syncDocPositionProduct(select) {
  const row = select.closest('.doc-position');
  if (!row) return;
  const option = select.options[select.selectedIndex];
  const price = row.querySelector('.pos-price');
  if (price && option && option.dataset.price) price.value = option.dataset.price;
  recalcDocumentTotals();
}

function newDocumentModal(type) {
  if (!type) {
    openModal({
      title: 'Новый документ',
      body: '<p class="text-muted mb-16">Выберите шаблон типа документа. Список шаблонов настраивается в разделе «Документы».</p>' +
        '<div class="modal-list">' + docTypeTemplates().map((t) => '<button type="button" class="modal-option" data-action="choose-doc-type" data-type="' + t.type + '">' + icon(t.icon) +
          '<span><strong>' + t.type + '</strong><span>' + t.desc + '</span></span></button>').join('') + '</div>',
      footer: btn('ОТМЕНА', { action: 'close-modal' })
    });
    return;
  }
  const today = '2026-11-25';
  openModal({
    title: type,
    body: '<form data-form="document" id="document-form"><input type="hidden" name="type" value="' + esc(type) + '">' +
      '<div class="field-row"><div class="field"><label>Дата документа</label><input class="input" type="date" name="date" value="' + today + '"></div><div class="field"><label>Магазин</label><select class="select" name="store">' + DB.stores.map((s) => '<option>' + esc(s.name) + '</option>').join('') + '</select></div></div>' +
      '<div class="field"><label>Контрагент</label><input class="input" name="counterparty" placeholder="Например, ООО «Поставка»"></div>' +
      '<div class="field"><label>Позиции документа</label><div class="table-wrap"><table class="table pos-table"><thead><tr><th>Товар</th><th class="num">Кол-во</th><th class="num">Цена, \u20BD</th><th class="num">Сумма</th><th></th></tr></thead><tbody id="doc-positions">' + docPositionRowHtml() + '</tbody></table></div>' +
      '<div class="flex items-center justify-between gap-12 mt-12">' + btn('ДОБАВИТЬ ПОЗИЦИЮ', { variant: 'btn-ghost', action: 'add-doc-position' }) +
      '<strong id="doc-positions-total">' + money(DB.products[0] ? DB.products[0].price : 0) + '</strong></div></div>' +
      '<div class="transfer-info mt-16">' + icon('folder', 'icon-sm') + 'Документ будет создан в журнале. Алкодекларации и Меркурий не используются.</div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('СОЗДАТЬ', { variant: 'btn-primary', action: 'submit-document' })
  });
}

function documentModal(id) {
  const d = DB.documents.find((x) => x.id === id);
  if (!d) return;
  openModal({
    title: 'Документ ' + d.number,
    body: '<div class="settings-row"><div><div class="label">Тип</div><div class="sub">' + esc(d.type) + '</div></div><div>' + esc(d.date) + '</div></div>' +
      '<div class="settings-row"><div><div class="label">Контрагент</div><div class="sub">' + esc(d.counterparty) + '</div></div><div>Принят: ' + esc(d.accepted) + '</div></div>' +
      '<div class="settings-row"><div><div class="label">Сумма</div><div class="sub">Позиции документа</div></div><div><strong>' + money(d.amount) + '</strong></div></div>' +
      '<div class="table-wrap mt-16"><table class="table" style="min-width:0"><thead><tr><th>Товар</th><th class="num">Кол-во</th><th class="num">Сумма</th></tr></thead><tbody>' +
      (d.positions && d.positions.length
        ? d.positions.map((pos) => '<tr><td>' + esc(pos.name) + '</td><td class="num">' + qty(pos.qty, pos.unit) + '</td><td class="num">' + money(pos.qty * pos.price) + '</td></tr>').join('')
        : '<tr><td>Бананы</td><td class="num">12 кг</td><td class="num">' + money(1560) + '</td></tr>' +
          '<tr><td>Гречка</td><td class="num">8 кг</td><td class="num">' + money(1600) + '</td></tr>' +
          '<tr><td>Кола</td><td class="num">24 шт</td><td class="num">' + money(2376) + '</td></tr>') +
      '</tbody></table></div>',
    footer: btn('ЗАКРЫТЬ', { action: 'close-modal' }) + btn('ПЕЧАТЬ', { variant: 'btn-primary', action: 'print-doc' })
  });
}

function receiptsPage() {
  const rows = DB.receipts.map((r) => '<tr class="clickable" data-action="open-receipt" data-id="' + r.id + '">' +
    '<td class="strong">' + esc(r.number) + '</td><td>' + esc(r.date) + '</td><td>' + esc(r.supplier) + '</td><td>' + esc(r.store) + '</td>' +
    '<td class="num">' + r.positions + '</td><td class="num">' + money(r.amount) + '</td>' +
    '<td>' + (r.status === 'processed' ? '<span class="badge badge-green">Проведён</span>' : '<span class="badge badge-gray">Черновик</span>') + '</td></tr>').join('');
  return pageHead({
    title: 'Приёмка',
    info: 'Поступление товара от поставщиков. На основании приёмки создаётся товарная накладная.',
    actions: btn('НОВАЯ ПРИЁМКА', { variant: 'btn-secondary', action: 'open-receipt-modal' })
  }) + pageBody(
    '<div class="table-wrap"><table class="table"><thead><tr><th>Номер</th><th>Дата</th><th>Поставщик</th><th>Магазин</th><th class="num">Позиций</th><th class="num">Сумма</th><th>Статус</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="pagination"><span>Страница 1</span></div>'
  );
}

function receiptCategoryOptions() {
  return '<option value="">Все категории</option>' + categoryOptions('');
}

function receiptSuggestionsHtml(query, categoryId) {
  const q = String(query || '').toLowerCase().trim();
  const allowed = categoryId ? categoryDescendants(categoryId) : null;
  const list = DB.products
    .filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!allowed || allowed.includes(p.categoryId)))
    .sort((a, b) => CATEGORY_LABEL(a.categoryId).localeCompare(CATEGORY_LABEL(b.categoryId), 'ru') || a.name.localeCompare(b.name, 'ru'))
    .slice(0, 12);
  if (!list.length) return '<div class="rc-no-results">Товары не найдены</div>';
  return list.map((p) => '<button type="button" class="rc-suggestion" data-action="pick-receipt-product" data-id="' + p.id + '" data-name="' + esc(p.name) + '" data-price="' + p.price + '" data-unit="' + p.unit + '" data-type="' + p.type + '">' +
    '<span class="strong">' + esc(p.name) + '</span>' +
    '<span class="text-small text-muted">' + esc(CATEGORY_LABEL(p.categoryId)) + ' · ' + p.unit + ' · ' + money(p.price) + '</span></button>').join('');
}

function updateReceiptSuggestions(input) {
  const row = input.closest('.rc-position');
  const box = row && row.querySelector('.rc-suggestions');
  if (!box) return;
  const filter = document.getElementById('receipt-category-filter');
  box.innerHTML = receiptSuggestionsHtml(input.value, filter ? filter.value : '');
  box.style.display = 'block';
}

function pickReceiptProduct(el) {
  const row = el.closest('.rc-position');
  if (!row) return;
  const search = row.querySelector('.rc-product-search');
  const hidden = row.querySelector('.rc-product-id');
  const qty = row.querySelector('.rc-qty');
  const price = row.querySelector('.rc-price');
  const unit = row.querySelector('.rc-unit');
  if (search) search.value = el.dataset.name || '';
  if (hidden) hidden.value = el.dataset.id || '';
  if (price) price.value = el.dataset.price || 0;
  if (unit) unit.textContent = el.dataset.unit || 'шт';
  row.dataset.type = el.dataset.type || 'piece';
  if (qty) {
    if (el.dataset.type === 'weight') { qty.min = '0.1'; qty.step = '0.1'; qty.value = '0.1'; }
    else { qty.min = '1'; qty.step = '1'; qty.value = '1'; }
  }
  const box = row.querySelector('.rc-suggestions');
  if (box) box.style.display = 'none';
  recalcReceiptTotals();
}

function receiptPositionRowHtml() {
  return '<tr class="rc-position" data-type="piece"><td><div class="rc-product-cell">' +
    '<input class="input rc-product-search" placeholder="Поиск товара" autocomplete="off">' +
    '<input type="hidden" class="rc-product-id" value="">' +
    '<div class="rc-suggestions" style="display:none"></div></div></td>' +
    '<td class="num"><div class="rc-qty-control">' +
      '<button class="btn-icon btn-xs" type="button" data-action="rc-qty-step" data-step="-1" title="Уменьшить">−</button>' +
      '<input class="input rc-qty" type="number" min="1" step="1" value="1">' +
      '<button class="btn-icon btn-xs" type="button" data-action="rc-qty-step" data-step="1" title="Увеличить">+</button>' +
      '<span class="rc-unit text-small text-muted">шт</span>' +
    '</div></td>' +
    '<td><input class="input rc-price" type="number" min="0" step="1" value="0"></td>' +
    '<td class="num rc-sum">0,00 \u20BD</td>' +
    '<td><button class="kebab" type="button" data-action="remove-receipt-position" title="Удалить">' + icon('trash') + '</button></td></tr>';
}

function recalcReceiptTotals() {
  document.querySelectorAll('.rc-position').forEach((row) => {
    const qty = Number((row.querySelector('.rc-qty') || {}).value) || 0;
    const price = Number((row.querySelector('.rc-price') || {}).value) || 0;
    const sumEl = row.querySelector('.rc-sum');
    if (sumEl) sumEl.textContent = money(qty * price);
  });
  const total = Array.from(document.querySelectorAll('.rc-position')).reduce((acc, row) => {
    return acc + (Number((row.querySelector('.rc-qty') || {}).value) || 0) * (Number((row.querySelector('.rc-price') || {}).value) || 0);
  }, 0);
  const totalEl = document.getElementById('receipt-positions-total');
  if (totalEl) totalEl.textContent = money(total);
  return total;
}

function receiptPositions() {
  return Array.from(document.querySelectorAll('.rc-position')).map((row) => {
    const hidden = row.querySelector('.rc-product-id');
    const search = row.querySelector('.rc-product-search');
    const product = DB.products.find((p) => p.id === (hidden && hidden.value));
    return {
      id: product ? product.id : '',
      name: product ? product.name : (search ? search.value.trim() : ''),
      qty: Number((row.querySelector('.rc-qty') || {}).value) || 0,
      price: Number((row.querySelector('.rc-price') || {}).value) || 0,
      unit: product ? product.unit : (row.querySelector('.rc-unit') || {}).textContent || 'шт'
    };
  });
}

function receiptModal() {
  openModal({
    title: 'Новая приёмка',
    size: 'modal-wide',
    body: '<form data-form="receipt" id="receipt-form">' +
      '<div class="field-row"><div class="field"><label>Поставщик</label><input class="input" name="supplier" required placeholder="ООО «Поставка»"></div><div class="field"><label>Магазин</label><select class="select" name="store">' + DB.stores.map((s) => '<option>' + esc(s.name) + '</option>').join('') + '</select></div></div>' +
      '<div class="field"><label>Дата</label><input class="input" type="date" name="date" value="2026-11-25"></div>' +
      '<div class="field"><label>Позиции приёмки</label>' +
        '<div class="receipt-toolbar"><label class="text-small text-muted" for="receipt-category-filter">Категория товаров</label><select class="select" id="receipt-category-filter">' + receiptCategoryOptions() + '</select><span class="text-small text-muted">Подсказки отсортированы по категориям</span></div>' +
        '<div class="table-wrap pos-table-wrap"><table class="table pos-table"><thead><tr><th>Товар (поиск)</th><th class="num">Кол-во</th><th class="num">Закуп. цена</th><th class="num">Сумма</th><th></th></tr></thead><tbody id="receipt-positions">' + receiptPositionRowHtml() + '</tbody></table></div>' +
      '<div class="flex items-center justify-between gap-12 mt-12">' + btn('ДОБАВИТЬ ПОЗИЦИЮ', { variant: 'btn-ghost', action: 'add-receipt-position' }) +
      '<strong id="receipt-positions-total">0,00 \u20BD</strong></div></div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('СОЗДАТЬ', { variant: 'btn-primary', action: 'submit-receipt' })
  });
}
