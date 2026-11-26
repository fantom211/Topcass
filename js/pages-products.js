/* Products, categories, price tags and stock. */
function categoryDescendants(id) {
  const result = [id];
  DB.categories.filter((c) => c.parentId === id).forEach((c) => { result.push(...categoryDescendants(c.id)); });
  return result;
}

function categoryCount(id) {
  const ids = categoryDescendants(id);
  return DB.products.filter((p) => ids.includes(p.categoryId)).length;
}

function productsHeader(actions, subtitle) {
  return pageHead({
    title: 'Товары',
    info: 'Категории и товары магазина. Категории могут быть вложенными до 5 уровней.',
    subtitle: subtitle,
    actions: actions
  });
}

function productsPage() {
  const roots = DB.categories.filter((c) => !c.parentId);
  const rows = roots.map((c) => '<div class="category-row" data-action="open-category" data-id="' + c.id + '">' +
    '<div class="category-name">' + esc(c.name) + '</div>' +
    '<div class="category-count">' + categoryCount(c.id) + '</div>' +
    '<div class="category-actions"><button class="kebab" data-action="category-menu" data-id="' + c.id + '" aria-label="Действия">' + icon('more') + '</button></div>' +
  '</div>').join('');

  return productsHeader(
    btn('НОВАЯ КАТЕГОРИЯ', { variant: 'btn-secondary', action: 'open-category-modal' }) +
    btn('НОВЫЙ ТОВАР', { variant: 'btn-secondary', href: '#/products/new' }) +
    '<button class="btn btn-ghost" data-action="products-menu">' + icon('grid') + '<span>МЕНЮ</span></button>',
    '<a href="#/products/all">' + DB.products.length + ' товаров</a>'
  ) + pageBody(
    '<div class="products-toolbar"><div class="search-field">' + icon('search') + '<input class="input" data-category-search placeholder="Поиск категории"></div>' +
    '<select class="select"><option>Все товары</option><option>Только быстрого доступа</option></select></div>' +
    '<div class="category-list" id="category-list">' + rows + '<div class="table-empty hidden" id="category-empty">Ничего не найдено</div></div>' +
    '<div class="pagination"><span>Страница 1</span></div>'
  );
}

function categoryDetailPage(id) {
  const cat = DB.categories.find((c) => c.id === id);
  if (!cat) return productsPage();
  const children = DB.categories.filter((c) => c.parentId === id);
  const products = DB.products.filter((p) => p.categoryId === id);
  const parent = DB.categories.find((c) => c.id === cat.parentId);
  const breadcrumbs = '<div class="category-breadcrumbs"><a href="#/products">Товары</a>' +
    (parent ? icon('chevron_right', 'icon-xs') + '<a href="#/products/category/' + parent.id + '">' + esc(parent.name) + '</a>' : '') +
    icon('chevron_right', 'icon-xs') + '<span class="current">' + esc(cat.name) + '</span></div>';
  const childCards = children.map((c) => '<div class="category-row" data-action="open-category" data-id="' + c.id + '"><div class="category-name">' + esc(c.name) + '</div><div class="category-count">' + categoryCount(c.id) + '</div>' + icon('chevron_right', 'icon-sm') + '</div>').join('');
  const rows = products.map((p) => '<tr class="clickable" data-action="open-product" data-id="' + p.id + '"><td><div class="product-name-cell">' + productThumb(p) + '<span class="strong">' + esc(p.name) + '</span></div></td>' +
    '<td>' + (p.type === 'weight' ? 'Весовой' : 'Штучный') + '</td><td class="num">' + money(p.price) + '</td><td class="num">' + qty(p.stockWarehouse + p.stockHall, p.unit) + '</td><td>' + esc(p.barcode) + '</td></tr>').join('');

  return pageHead({
    title: esc(cat.name),
    subtitle: categoryCount(id) + ' товаров · НДС ' + cat.nds + '% · наценка ' + cat.markup + '%',
    back: { href: '#/products', label: 'Все категории' },
    actions: btn('НОВАЯ ПОДКАТЕГОРИЯ', { variant: 'btn-secondary', action: 'open-subcategory-modal', data: { parent: id } }) + btn('НОВЫЙ ТОВАР', { variant: 'btn-primary', href: '#/products/new' })
  }) + pageBody(
    breadcrumbs + (childCards ? '<div class="mb-16">' + childCards + '</div>' : '') +
    (products.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Товар</th><th>Тип</th><th class="num">Цена</th><th class="num">Остаток</th><th>Штрихкод</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : emptyState({ icon: 'package', title: 'В категории пока нет товаров', text: 'Добавьте товар или создайте подкатегорию.', action: btn('НОВЫЙ ТОВАР', { variant: 'btn-primary', href: '#/products/new' }) }))
  );
}

function allProductsPage() {
  const rows = DB.products.map((p) => '<tr class="clickable" data-action="open-product" data-id="' + p.id + '" data-product-row data-name="' + esc(p.name.toLowerCase()) + '">' +
    '<td><div class="product-name-cell">' + productThumb(p) + '<span class="strong">' + esc(p.name) + '</span></div></td>' +
    '<td>' + esc(CATEGORY_LABEL(p.categoryId)) + '</td>' +
    '<td>' + (p.type === 'weight' ? 'Весовой' : 'Штучный') + '</td>' +
    '<td class="num">' + money(p.price) + '</td>' +
    '<td class="num">' + qty(p.stockWarehouse + p.stockHall, p.unit) + '</td>' +
    '<td>' + esc(p.barcode) + '</td></tr>').join('');

  return pageHead({
    title: 'Все товары',
    subtitle: DB.products.length + ' товаров',
    back: { href: '#/products', label: 'Категории' },
    actions: btn('НОВЫЙ ТОВАР', { variant: 'btn-primary', href: '#/products/new' })
  }) + pageBody(
    '<div class="table-toolbar"><div class="search-field">' + icon('search') + '<input class="input" data-product-search placeholder="Поиск товара"></div>' +
    '<select class="select"><option>Все категории</option>' + DB.categories.filter((c) => !c.parentId).map((c) => '<option>' + esc(c.name) + '</option>').join('') + '</select></div>' +
    '<div class="table-wrap"><table class="table"><thead><tr><th>Товар</th><th>Категория</th><th>Тип</th><th class="num">Цена</th><th class="num">Остаток</th><th>Штрихкод</th></tr></thead><tbody id="products-table-body">' + rows + '</tbody></table><div class="table-empty hidden" id="products-empty">Ничего не найдено</div></div>' +
    '<div class="pagination"><span>Страница 1</span></div>'
  );
}

function categoryOptions(selectedId) {
  function option(c, depth) {
    const pad = '\u00A0\u00A0'.repeat(depth);
    let html = '<option value="' + c.id + '"' + (selectedId === c.id ? ' selected' : '') + '>' + pad + esc(c.name) + '</option>';
    DB.categories.filter((x) => x.parentId === c.id).forEach((child) => { html += option(child, depth + 1); });
    return html;
  }
  return DB.categories.filter((c) => !c.parentId).map((c) => option(c, 0)).join('');
}

function productFormPage(id) {
  const product = id ? DB.products.find((p) => p.id === id) : null;
  const catId = product ? product.categoryId : 'cat-none';
  const title = product ? 'Редактирование товара' : 'Создание товара';
  const unit = product ? product.unit : 'шт';
  const storeCount = Math.max(1, DB.stores.length);
  const stockRows = DB.stores.map((s) => {
    const wShare = product ? product.stockWarehouse / storeCount : 0;
    const hShare = product ? product.stockHall / storeCount : 0;
    return '<tr><td>' + esc(s.name) + '</td><td class="num">' + qty(wShare, unit) + '</td><td class="num">' + qty(hShare, unit) + '</td></tr>';
  }).join('') + '<tr><td class="text-muted">Нераспределённый остаток</td><td class="num">' + qty(0, unit) + '</td><td class="num">' + qty(0, unit) + '</td></tr>';
  const barcode = product ? product.barcode : '4600123456789';

  return '<section class="page-head product-titlebar"><div class="container">' +
    '<a class="back-link" href="#/products">' + icon('arrow-left', 'icon-sm') + 'Назад</a><h1>' + title + '</h1></div></section>' +
    pageBody('<div class="product-page">' +
    '<form class="product-form" data-form="product" id="product-form">' +
      '<input type="hidden" name="id" value="' + (product ? product.id : '') + '">' +
      '<input type="hidden" name="photo" id="pf-photo-value" value="' + esc(product && product.photo ? product.photo : 'default_image.png') + '">' +
      '<input type="hidden" name="photoName" id="pf-photo-name" value="' + esc(product && product.photoName ? product.photoName : 'default_image') + '">' +
      '<div class="hero-card"><div class="hero-fields">' +
        '<div class="field"><label>Название <span class="req">*</span></label><input class="input" name="name" id="pf-name" maxlength="256" required value="' + esc(product ? product.name : '') + '" placeholder="Например, Бананы"></div>' +
        '<div class="field-row"><div class="field"><label>Тип <span class="req">*</span></label><select class="select" name="type" id="pf-type"><option value="piece"' + (product && product.type === 'piece' ? ' selected' : '') + '>Штучный</option><option value="weight"' + (product && product.type === 'weight' ? ' selected' : '') + '>Весовой</option></select></div>' +
        '<div class="field"><label>Категория</label><select class="select" name="categoryId" id="pf-category">' + categoryOptions(catId) + '</select></div></div>' +
        '<div style="font-size:12px;color:rgba(255,255,255,.75)" id="pf-name-counter">' + (product ? product.name.length : 0) + ' / 256</div>' +
      '</div>' +
      '<label class="hero-photo" for="pf-photo"><input type="file" id="pf-photo" accept="image/*" style="display:none">' +
        '<img class="hero-photo-img" id="pf-photo-preview" src="' + esc(product && product.photo ? product.photo : 'default_image.png') + '" alt="Фото товара">' +
        '<span class="hero-photo-caption">' + icon('camera', 'icon-sm') + '<span id="pf-photo-caption">' + esc(product && product.photoName ? product.photoName : 'default_image') + '</span><small>Нажмите, чтобы заменить</small></span>' +
      '</label>' +
      '</div>' +
      '<div class="form-card">' +
        '<details class="form-section" open><summary>Описание ' + icon('chevron_down', 'icon-sm') + '</summary><div class="form-section-body">' +
          '<div class="switch-row"><span>Маркированный товар</span><label class="switch"><input type="checkbox" name="marked"><span></span></label></div>' +
          '<div class="switch-row"><span>Подакцизный товар</span><label class="switch"><input type="checkbox" name="excise"' + (product && product.excise ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="field mt-12"><label>Возрастное ограничение</label><select class="select" name="age"><option>0+</option><option>6+</option><option>12+</option><option>18+</option></select></div>' +
        '</div></details>' +
        '<details class="form-section" open><summary>Цены ' + icon('chevron_down', 'icon-sm') + '</summary><div class="form-section-body">' +
          '<div class="field-row-3"><div class="field"><label>НДС <span class="req">*</span></label><input class="input" name="nds" id="pf-nds" list="nds-options" value="' + esc(product ? product.nds : '0') + '" placeholder="Например, 0"><datalist id="nds-options"><option value="0" label="0%"></option><option value="10" label="10%"></option><option value="20" label="20%"></option></datalist><div class="field-hint">Можно выбрать ставку или ввести своё значение.</div></div>' +
          '<div class="field"><label>Шаг продажи</label><input class="input" name="step" id="pf-step" type="number" min="0" step="0.001" value="' + (product ? product.step : 1) + '"></div>' +
          '<div class="field"><label>Цена продажи <span class="req">*</span></label><input class="input" name="price" id="pf-price" type="number" min="0" step="0.01" required value="' + (product ? product.price : '') + '"></div></div>' +
          '<div class="flex items-center gap-12 mt-12"><button class="btn btn-secondary btn-sm" type="button" data-action="print-price-tag" data-id="' + (product ? product.id : '') + '">' + icon('printer') + 'НАПЕЧАТАТЬ ЦЕННИК</button><span class="text-small text-muted">Обычный ценник или шаблон. Печать связана с весами.</span></div>' +
        '</div></details>' +
        '<details class="form-section"><summary>Привязка к организации ' + icon('chevron_down', 'icon-sm') + '</summary><div class="form-section-body"><div class="field"><label>Организация</label><select class="select" name="orgId">' + DB.orgs.map((o) => '<option value="' + o.id + '">' + esc(o.short) + '</option>').join('') + '</select></div></div></details>' +
        '<details class="form-section" open><summary>Остатки ' + icon('chevron_down', 'icon-sm') + '</summary><div class="form-section-body">' +
          '<table class="stock-table"><thead><tr><th>Магазин</th><th class="num">Склад, ' + (product ? product.unit : 'шт') + '</th><th class="num">Зал, ' + (product ? product.unit : 'шт') + '</th></tr></thead><tbody>' + stockRows +
          '<tr class="total-row"><td>Всего остатков</td><td class="num">' + qty(product ? product.stockWarehouse : 0, unit) + '</td><td class="num">' + qty(product ? product.stockHall : 0, unit) + '</td></tr></tbody></table>' +
          '<a class="link-btn mt-12" href="#/stock" style="display:inline-flex;align-items:center;gap:6px">' + icon('box', 'icon-sm') + 'Склад и зал</a>' +
        '</div></details>' +
        '<details class="form-section"><summary>Штрихкоды ' + icon('chevron_down', 'icon-sm') + '</summary><div class="form-section-body">' +
          '<div class="barcode-wrap">' + barcodeHtml(barcode) + '<div><div class="barcode-code" id="pf-barcode-code">' + barcode + '</div><div class="flex gap-8 mt-8"><button class="btn btn-ghost btn-sm" type="button" data-action="regen-barcode">' + icon('refresh') + 'СГЕНЕРИРОВАТЬ</button><button class="btn btn-ghost btn-sm" type="button" data-action="copy-barcode">' + icon('copy') + 'КОПИРОВАТЬ</button></div></div></div>' +
          '<div class="field mt-16"><label>Весовой штрихкод</label><input class="input" name="weightBarcode" id="pf-weight-barcode" value="' + esc(product ? product.weightBarcode : '') + '" placeholder="Формируется для весовых товаров"><div class="field-hint">Для весовых товаров артикул заменяется весовым штрихкодом.</div></div>' +
        '</div></details>' +
        '<details class="form-section"><summary>Продажа юридическим лицам ' + icon('chevron_down', 'icon-sm') + '</summary><div class="form-section-body"><div class="switch-row"><span>Разрешить продажу по безналичному расчёту</span><label class="switch"><input type="checkbox" name="legal"><span></span></label></div></div></details>' +
      '</div>' +
    '</form>' +
    '</div>') +
    '<div class="form-bottom-actions"><div class="form-bottom-inner"><a class="btn btn-secondary" href="#/products">ОТМЕНА</a><div class="right"><label class="checkbox"><input type="checkbox" name="another" form="product-form">Создать ещё один товар</label><button class="btn btn-primary" type="submit" form="product-form">' + (product ? 'СОХРАНИТЬ' : 'СОЗДАТЬ') + '</button></div></div></div>';
}

function categoryModal(id, parentId) {
  const cat = id ? DB.categories.find((c) => c.id === id) : null;
  const parent = parentId || (cat && cat.parentId) || '';
  openModal({
    title: cat ? 'Редактирование категории' : 'Создание категории',
    body: '<form data-form="category" id="category-form"><input type="hidden" name="id" value="' + (cat ? cat.id : '') + '">' +
      '<div class="field"><label>Название <span class="req">*</span></label><input class="input input-underline" name="name" maxlength="256" required value="' + esc(cat ? cat.name : '') + '"></div>' +
      '<div class="field"><label>Родительская категория</label><select class="select" name="parentId"><option value="">— Верхний уровень —</option>' + DB.categories.filter((c) => !c.parentId && (!cat || c.id !== cat.id)).map((c) => '<option value="' + c.id + '"' + (parent === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select><div class="field-hint">Вложенность ограничена 5 уровнями.</div></div>' +
      '<div class="field"><label>Налоговая ставка товаров в категории <span class="req">*</span></label><select class="select" name="nds"><option value="20"' + (!cat || cat.nds === '20' ? ' selected' : '') + '>20%</option><option value="10"' + (cat && cat.nds === '10' ? ' selected' : '') + '>10%</option><option value="0"' + (cat && cat.nds === '0' ? ' selected' : '') + '>0%</option></select></div>' +
      '<div class="field"><label>Процент наценки в категории <span class="req">*</span></label><input class="input" name="markup" type="number" min="0" value="' + (cat ? cat.markup : 0) + '"></div>' +
      '<label class="checkbox"><input type="checkbox" name="quick"' + (cat && cat.quick ? ' checked' : '') + '>Быстрый доступ для кассира</label>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn(cat ? 'СОХРАНИТЬ' : 'СОЗДАТЬ', { variant: 'btn-primary', action: 'submit-category' })
  });
}

function priceTagModal(product) {
  const templates = DB.priceTemplates.map((t) => '<option value="' + t.id + '">' + esc(t.name) + '</option>').join('');
  const name = esc(product ? product.name : 'Товар');
  const price = money(product ? product.price : 0);
  const unit = product ? product.unit : 'шт';
  const code = product ? product.barcode : '4600123456789';
  openModal({
    title: 'Печать ценника',
    body: '<div class="field"><label>Тип ценника</label><select class="select" id="pt-mode"><option value="standard">Обычный ценник</option><option value="template">Ценник из шаблона</option></select></div>' +
      '<div class="field hidden" id="pt-template-field"><label>Шаблон</label><select class="select" id="pt-template">' + templates + '</select></div>' +
      '<div class="price-tag-preview"><div class="pt-name">' + name + '</div>' +
      '<div class="pt-price">' + price + '</div><div class="pt-unit">за ' + unit + '</div>' +
      '<div class="pt-barcode">' + barcodeHtml(code) + '</div></div>' +
      '<div class="switch-row"><span>Связать печать с весами</span><label class="switch"><input type="checkbox" id="pt-scale" checked><span></span></label></div>' +
      '<div class="field mt-12"><label>Весовое оборудование</label><select class="select" id="pt-scale-device"><option>Весы №1 (касса TEST)</option><option>Весы №2 (арбат)</option></select></div>' +
      '<div class="transfer-info">' + icon('scale', 'icon-sm') + 'Цена и вес передаются на весовое оборудование. Печать выполняется в демо-режиме.</div>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ПЕЧАТЬ', { variant: 'btn-primary', action: 'do-print' })
  });
}

function priceTagsPage() {
  const cards = DB.priceTemplates.map((t) => '<div class="template-card" data-action="edit-template" data-id="' + t.id + '">' +
    '<div class="template-thumb"><div class="tt-name">Бананы</div><div class="tt-price">130,00 \u20BD</div><div class="tt-line"></div><div class="text-small text-muted">' + (t.fields.includes('barcode') ? 'Штрихкод' : 'Без штрихкода') + '</div></div>' +
    '<div class="template-name">' + esc(t.name) + '</div><div class="template-meta">' + t.fields.length + ' поля · шрифт ' + t.fontSize + ' px</div>' +
    '<div class="template-actions"><button class="btn btn-ghost btn-sm" data-action="preview-template" data-id="' + t.id + '">' + icon('printer') + 'ПРЕДПРОСМОТР</button><button class="kebab" data-action="delete-template" data-id="' + t.id + '" aria-label="Удалить">' + icon('trash') + '</button></div></div>').join('');
  return pageHead({
    title: 'Конструктор ценников',
    info: 'Создавайте собственные шаблоны ценников и печатайте их из карточки товара.',
    actions: btn('НОВЫЙ ШАБЛОН', { variant: 'btn-secondary', action: 'open-template-modal' }) +
      btn('ОБЫЧНЫЙ ЦЕННИК', { variant: 'btn-ghost', action: 'standard-price-tag' })
  }) + pageBody(
    '<p class="text-muted mb-16">Обычный ценник формируется автоматически. Шаблонный ценник настраивается вручную: выберите поля, размер шрифта и перетащите элементы на макете.</p>' +
    '<div class="template-grid">' + cards + '</div>'
  );
}

const PRICE_TAG_FIELDS = [
  { key: 'name', label: 'Название товара', value: 'Бананы' },
  { key: 'price', label: 'Цена', value: '130,00 \u20BD' },
  { key: 'unit', label: 'Единица измерения', value: 'за кг' },
  { key: 'barcode', label: 'Штрихкод', value: '4600000000016' },
  { key: 'weightBarcode', label: 'Весовой штрихкод', value: '2200000000016' }
];

function templateModal(id) {
  const t = id ? DB.priceTemplates.find((x) => x.id === id) : null;
  const fields = t ? t.fields : ['name', 'price'];
  const defaults = { name: [14, 14], price: [14, 54], unit: [14, 94], barcode: [14, 132], weightBarcode: [14, 170] };
  window.__builderPositions = Object.assign({}, defaults, (t && t.positions) || {});
  openModal({
    title: t ? 'Конструктор: ' + t.name : 'Новый шаблон ценника',
    size: 'modal-wide',
    body: '<div class="builder-layout"><div class="builder-controls">' +
      '<form data-form="template" id="template-form">' +
        '<div class="field"><label>Название шаблона <span class="req">*</span></label><input class="input" name="name" value="' + esc(t ? t.name : '') + '" required placeholder="Например, Акционный ценник"></div>' +
        '<div class="field"><label>Поля на ценнике</label><div class="builder-fields">' +
          PRICE_TAG_FIELDS.map((f) => '<label class="checkbox"><input type="checkbox" name="fields" value="' + f.key + '"' + (fields.includes(f.key) ? ' checked' : '') + '>' + f.label + '</label>').join('') +
        '</div></div>' +
        '<div class="field-row"><div class="field"><label>Размер шрифта, px</label><input class="input" type="number" name="fontSize" id="builder-font" value="' + (t ? t.fontSize : 14) + '" min="8" max="40"></div><div class="field"><label>Ширина, мм</label><input class="input" type="number" name="width" value="' + (t && t.width ? t.width : 58) + '" min="30" max="120"></div></div>' +
      '</form>' +
      '<p class="text-small text-muted">Перетащите поля мышью на макете справа. Положение сохраняется вместе с шаблоном.</p>' +
      '</div><div class="builder-preview"><div class="builder-canvas" id="builder-canvas" style="font-size:' + (t ? t.fontSize : 14) + 'px">' +
        PRICE_TAG_FIELDS.map((f) => '<div class="builder-field' + (fields.includes(f.key) ? '' : ' hidden') + '" data-key="' + f.key + '">' + f.value + '</div>').join('') +
      '</div></div></div>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn(t ? 'СОХРАНИТЬ' : 'СОЗДАТЬ', { variant: 'btn-primary', action: 'save-template', data: { id: t ? t.id : '' } }),
    onMount: (root) => initTemplateBuilder(root)
  });
}

function initTemplateBuilder(root) {
  function apply() {
    root.querySelectorAll('.builder-field').forEach((el) => {
      const pos = window.__builderPositions[el.dataset.key] || [14, 14];
      el.style.left = pos[0] + 'px';
      el.style.top = pos[1] + 'px';
    });
  }
  apply();
  root.querySelectorAll('.builder-field').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const pos = window.__builderPositions[el.dataset.key] || [14, 14];
      const startX = e.clientX; const startY = e.clientY;
      el.setPointerCapture(e.pointerId);
      function move(ev) {
        const canvas = root.querySelector('#builder-canvas');
        const box = canvas.getBoundingClientRect();
        const x = Math.max(4, Math.min(box.width - el.offsetWidth - 4, pos[0] + ev.clientX - startX));
        const y = Math.max(4, Math.min(box.height - el.offsetHeight - 4, pos[1] + ev.clientY - startY));
        el.style.left = x + 'px'; el.style.top = y + 'px';
        window.__builderPositions[el.dataset.key] = [Math.round(x), Math.round(y)];
      }
      function up(ev) {
        el.releasePointerCapture(ev.pointerId);
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
      }
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
    });
  });
  const font = root.querySelector('#builder-font');
  if (font) font.addEventListener('input', () => { const canvas = root.querySelector('#builder-canvas'); if (canvas) canvas.style.fontSize = font.value + 'px'; });
  root.querySelectorAll('input[name="fields"]').forEach((input) => {
    input.addEventListener('change', () => {
      const el = root.querySelector('.builder-field[data-key="' + input.value + '"]');
      if (el) el.classList.toggle('hidden', !input.checked);
    });
  });
}

function handleProductPhoto(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!/^image\//.test(file.type)) { toast('Выберите файл изображения', 'error'); return; }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 480;
      const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.width || 1) * scale));
      canvas.height = Math.max(1, Math.round((img.height || 1) * scale));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      const value = document.getElementById('pf-photo-value');
      const nameValue = document.getElementById('pf-photo-name');
      const preview = document.getElementById('pf-photo-preview');
      const caption = document.getElementById('pf-photo-caption');
      if (value) value.value = dataUrl;
      if (nameValue) nameValue.value = file.name;
      if (preview) preview.src = dataUrl;
      if (caption) caption.textContent = file.name;
      toast('Фото добавлено');
    };
    img.onerror = () => toast('Не удалось прочитать изображение', 'error');
    img.src = reader.result;
  };
  reader.onerror = () => toast('Не удалось прочитать файл', 'error');
  reader.readAsDataURL(file);
}

function stockPage() {
  const rows = DB.products.map((p) => {
    const total = p.stockWarehouse + p.stockHall;
    const low = p.type === 'weight' ? total < 1 : total < 5;
    return '<tr data-stock-row data-name="' + esc(p.name.toLowerCase()) + '" data-category="' + p.categoryId + '" data-total="' + total + '" data-low="' + (low ? '1' : '0') + '">' +
      '<td><div class="product-name-cell">' + productThumb(p) + '<span class="strong">' + esc(p.name) + '</span></div>' + (low ? '<span class="badge badge-orange">Заканчивается</span>' : '') + '</td>' +
      '<td class="num">' + qty(p.stockWarehouse, p.unit) + '</td>' +
      '<td class="num">' + qty(p.stockHall, p.unit) + '</td>' +
      '<td class="num strong">' + qty(total, p.unit) + '</td>' +
      '<td class="num"><button class="btn btn-secondary btn-sm" data-action="open-transfer" data-id="' + p.id + '">' + icon('transfer', 'icon-sm') + 'ПЕРЕМЕСТИТЬ</button></td></tr>';
  }).join('');

  return pageHead({
    title: 'Остатки',
    info: 'Склад и торговый зал по каждому магазину. Используется для инвентаризации и перемещений.',
    subtitle: DB.currentStore + ' · склад / зал',
    actions: '<button class="date-btn" data-action="pick-date">Сегодня ' + icon('calendar', 'icon-sm') + '</button>'
  }) + pageBody(
    '<div class="report-summary">' +
      summaryCard('Позиций на складе', DB.products.filter((p) => p.stockWarehouse > 0).length) +
      summaryCard('Позиций в зале', DB.products.filter((p) => p.stockHall > 0).length) +
      summaryCard('Всего товаров', DB.products.length) +
    '</div>' +
    '<div class="table-toolbar"><div class="search-field">' + icon('search') + '<input class="input" data-stock-search placeholder="Поиск товара"></div>' +
      '<select class="select" data-stock-category><option value="">Все категории</option>' + categoryOptions('') + '</select>' +
      '<label class="checkbox"><input type="checkbox" data-low-stock>Только заканчивается</label></div>' +
    '<div class="table-wrap"><table class="table"><thead><tr><th>Товар</th><th class="num">Склад</th><th class="num">Зал</th><th class="num">Всего</th><th></th></tr></thead><tbody id="stock-body">' + rows + '</tbody></table><div class="table-empty hidden" id="stock-empty">Ничего не найдено</div></div>'
  );
}

function transferModal(id) {
  const p = DB.products.find((x) => x.id === id);
  if (!p) return;
  openModal({
    title: 'Перемещение товара',
    size: 'modal-sm',
    body: '<form data-form="transfer" id="transfer-form"><input type="hidden" name="id" value="' + p.id + '">' +
      '<div class="field"><label>Товар</label><input class="input" value="' + esc(p.name) + '" readonly></div>' +
      '<div class="field"><label>Направление</label><select class="select" name="direction"><option value="to-hall">Со склада в зал</option><option value="to-warehouse">Из зала на склад</option></select></div>' +
      '<div class="field"><label>Количество, ' + p.unit + '</label><input class="input" type="number" name="qty" min="0.001" step="0.001" value="1" required><div class="field-hint">Доступно: склад ' + qty(p.stockWarehouse, p.unit) + ', зал ' + qty(p.stockHall, p.unit) + '.</div></div></form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ПЕРЕМЕСТИТЬ', { variant: 'btn-primary', action: 'submit-transfer' })
  });
}
