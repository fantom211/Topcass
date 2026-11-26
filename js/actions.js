/* Event actions for shops, products, documents and common dialogs. */
function formOf(id) {
  const form = document.getElementById(id);
  return form ? new FormData(form) : null;
}

function fv(data, name) {
  return data ? String(data.get(name) || '').trim() : '';
}

function afterChange(message) {
  saveDb();
  refresh();
  if (message) toast(message);
}

function go(hash) {
  if (location.hash === hash) refresh(); else location.hash = hash;
}

function handleShopActions(action, el) {
  switch (action) {
    case 'open-store-modal': storeModal(); return true;
    case 'edit-store': storeModal(el.dataset.id); return true;
    case 'submit-store': {
      const data = formOf('store-form');
      if (!data) return true;
      const id = fv(data, 'id');
      const name = fv(data, 'name');
      const address = fv(data, 'address');
      if (!name) { toast('Введите название торговой точки', 'error'); return true; }
      if (!address) { toast('Укажите адрес торговой точки', 'error'); return true; }
      const verified = document.getElementById('address-verified');
      const isVerified = verified && !verified.classList.contains('hidden');
      if (!id && !isVerified) { toast('Выберите адрес из подсказок ФИАС', 'error'); return true; }
      if (id) {
        const store = DB.stores.find((s) => s.id === id);
        if (store) { store.name = name; store.orgId = fv(data, 'orgId'); store.address = address; store.verified = isVerified; }
        toast('Торговая точка сохранена');
      } else {
        DB.stores.push({ id: 'st' + Date.now(), name, orgId: fv(data, 'orgId') || DB.orgs[0].id, address, verified: isVerified });
        toast('Торговая точка создана');
      }
      closeModal(); saveDb(); refresh(); return true;
    }
    case 'pick-address': {
      const modal = el.closest('.modal');
      const input = modal && modal.querySelector('#store-address');
      if (input) input.value = el.dataset.address || '';
      const list = modal && modal.querySelector('#address-suggestions');
      if (list) list.style.display = 'none';
      const verified = modal && modal.querySelector('#address-verified');
      if (verified) verified.classList.remove('hidden');
      return true;
    }
    case 'store-menu': {
      const id = el.dataset.id;
      openMenu(el, [
        { label: 'Редактировать', icon: 'edit', action: 'edit-store', data: { id } },
        { label: 'Склад и остатки', icon: 'box', href: '#/stock' },
        { label: 'Удалить', icon: 'trash', action: 'delete-store', data: { id }, danger: true }
      ]);
      return true;
    }
    case 'delete-store':
      confirmDialog({ title: 'Удалить торговую точку?', text: 'Точка и связанные кассы будут удалены из демо-данных.', confirmLabel: 'УДАЛИТЬ', danger: true, action: 'confirm-delete-store', data: { id: el.dataset.id } });
      return true;
    case 'confirm-delete-store': {
      DB.stores = DB.stores.filter((s) => s.id !== el.dataset.id);
      DB.registers = DB.registers.filter((r) => r.storeId !== el.dataset.id);
      closeModal(); afterChange('Торговая точка удалена'); return true;
    }
    case 'open-store': {
      const store = DB.stores.find((s) => s.id === el.dataset.id);
      if (store) DB.currentStore = store.name;
      closeMenu(); go('#/stock'); return true;
    }
    case 'open-register-modal': registerModal(el.dataset.id ? DB.registers.find((r) => r.id === el.dataset.id) : null); return true;
    case 'generate-register-code': {
      const part = () => Math.random().toString(16).slice(2, 6).toUpperCase();
      const code = part() + '-' + part();
      const input = document.getElementById('register-code');
      if (input) { input.value = code; input.focus(); }
      toast('Код для подключения сгенерирован'); return true;
    }
    case 'submit-register': {
      const data = formOf('register-form');
      if (!data) return true;
      const code = fv(data, 'code');
      if (!/^[A-Za-z0-9-]{4,}$/.test(code)) { toast('Введите код привязки (не менее 4 символов)', 'error'); return true; }
      const id = fv(data, 'id');
      let reg = id ? DB.registers.find((r) => r.id === id) : null;
      const name = fv(data, 'name') || (reg ? reg.name : 'Касса ' + (DB.registers.length + 1));
      const hex = Math.random().toString(16).slice(2, 6).toUpperCase();
      const token = 'sk_live_•••• ' + hex;
      if (reg) {
        reg.name = name; reg.bound = true; reg.status = 'online'; reg.token = token; reg.closed = false;
        toast('Тариф активирован на кассе «' + name + '». Теперь вы можете пользоваться платными услугами.');
      } else {
        reg = { id: 'rg' + Date.now(), name, storeId: fv(data, 'storeId') || DB.stores[0].id, status: 'online', actualVersion: true, bound: true, token, closed: false };
        DB.registers.push(reg);
        toast('Тариф активирован на кассе «' + name + '». Теперь вы можете пользоваться платными услугами.');
      }
      saveDb();
      registerSuccessModal(reg, code);
      return true;
    }
    case 'save-register-name': {
      const reg = DB.registers.find((r) => r.id === el.dataset.id);
      const input = document.getElementById('reg-name');
      if (reg && input && input.value.trim()) reg.name = input.value.trim();
      closeModal(); afterChange('Название кассы сохранено'); return true;
    }
    case 'open-register': {
      const reg = DB.registers.find((r) => r.id === el.dataset.id);
      if (reg && reg.closed) { toast('Касса закрыта. Сначала откройте её в меню кассы', 'error'); return true; }
      toast('Касса открыта. Смена доступна в разделе «Сотрудники»'); return true;
    }
    case 'register-menu': {
      const reg = DB.registers.find((r) => r.id === el.dataset.id);
      if (!reg) return true;
      const items = [];
      if (reg.bound) {
        items.push(reg.closed
          ? { label: 'Открыть кассу', icon: 'check-circle', action: 'reopen-register', data: { id: reg.id } }
          : { label: 'Закрыть кассу', icon: 'lock', action: 'close-register', data: { id: reg.id }, danger: true });
        items.push({ label: 'Скопировать токен', icon: 'copy', action: 'copy-token', data: { token: reg.token || '' } });
      }
      items.push({ label: 'Отвязать кассу', icon: 'trash', action: 'unbind-register', data: { id: reg.id }, danger: true });
      openMenu(el, items);
      return true;
    }
    case 'close-register': {
      const reg = DB.registers.find((r) => r.id === el.dataset.id);
      if (!reg) return true;
      confirmDialog({
        title: 'Закрыть кассу «' + reg.name + '»?',
        text: 'Кассой нельзя будет пользоваться: открытие смены и приём оплаты будут недоступны. Кассу можно открыть повторно из меню.',
        confirmLabel: 'ЗАКРЫТЬ КАССУ', danger: true, action: 'confirm-toggle-register', data: { id: reg.id, closed: '1' }
      });
      return true;
    }
    case 'reopen-register': {
      const reg = DB.registers.find((r) => r.id === el.dataset.id);
      if (!reg) return true;
      confirmDialog({
        title: 'Открыть кассу «' + reg.name + '»?',
        text: 'Касса снова станет доступной для работы и приёма оплаты.',
        confirmLabel: 'ОТКРЫТЬ КАССУ', action: 'confirm-toggle-register', data: { id: reg.id, closed: '0' }
      });
      return true;
    }
    case 'confirm-toggle-register': {
      const reg = DB.registers.find((r) => r.id === el.dataset.id);
      if (!reg) { closeModal(); return true; }
      const closing = el.dataset.closed === '1';
      reg.closed = closing;
      reg.status = closing ? 'offline' : 'online';
      closeModal();
      afterChange(closing ? 'Касса закрыта. Пользование кассой запрещено' : 'Касса открыта и готова к работе');
      return true;
    }
    case 'unbind-register': {
      DB.registers = DB.registers.filter((r) => r.id !== el.dataset.id);
      closeMenu(); afterChange('Касса отвязана'); return true;
    }
    case 'copy-token': {
      const token = el.dataset.token || '';
      if (navigator.clipboard && token) navigator.clipboard.writeText(token).catch(() => {});
      toast('Токен скопирован'); return true;
    }
    case 'open-org-modal': orgModal(); return true;
    case 'submit-org': {
      const data = formOf('org-form');
      if (!data) return true;
      const inn = fv(data, 'inn');
      const short = fv(data, 'short');
      if (!/^\d{10}(\d{2})?$/.test(inn)) { toast('Введите корректный ИНН (10 или 12 цифр)', 'error'); return true; }
      if (!short) { toast('Укажите краткое название', 'error'); return true; }
      DB.orgs.push({ id: 'org' + Date.now(), short, full: fv(data, 'full') || short, inn, kpp: fv(data, 'kpp') || '—', ogrn: fv(data, 'ogrn'), address: fv(data, 'address'), primary: false });
      closeModal(); afterChange('Организация добавлена'); return true;
    }
    case 'org-menu': {
      const org = DB.orgs.find((o) => o.id === el.dataset.id);
      if (!org) return true;
      openMenu(el, [
        { label: 'Сделать основной', icon: 'star', action: 'set-primary-org', data: { id: org.id } },
        { label: 'Удалить', icon: 'trash', action: 'delete-org', data: { id: org.id }, danger: true }
      ]);
      return true;
    }
    case 'set-primary-org':
      DB.orgs.forEach((o) => { o.primary = o.id === el.dataset.id; });
      closeMenu(); afterChange('Основная организация обновлена'); return true;
    case 'delete-org':
      confirmDialog({ title: 'Удалить организацию?', text: 'Организация будет удалена из демо-данных.', confirmLabel: 'УДАЛИТЬ', danger: true, action: 'confirm-delete-org', data: { id: el.dataset.id } });
      return true;
    case 'confirm-delete-org':
      DB.orgs = DB.orgs.filter((o) => o.id !== el.dataset.id);
      closeModal(); afterChange('Организация удалена'); return true;
    case 'lookup-inn': {
      const modal = el.closest('.modal');
      const innInput = modal && modal.querySelector('#org-inn');
      const inn = innInput ? innInput.value.trim() : '';
      if (!/^\d{10}(\d{2})?$/.test(inn)) { toast('Введите корректный ИНН (10 или 12 цифр)', 'error'); return true; }
      el.disabled = true; el.textContent = 'ПОИСК...';
      setTimeout(() => {
        const current = document.querySelector('#org-inn');
        if (!current) return;
        const set = (id, value) => { const node = document.getElementById(id); if (node) node.value = value; };
        set('org-short', 'ООО «Новая организация»');
        set('org-full', 'Общество с ограниченной ответственностью «Новая организация»');
        set('org-kpp', '770101001');
        set('org-ogrn', '1157746123456');
        set('org-address', 'г. Москва, ул. Тверская, д. 12');
        const btnLookup = document.querySelector('#inn-lookup-btn');
        if (btnLookup) { btnLookup.disabled = false; btnLookup.textContent = 'НАЙТИ'; }
        toast('Данные организации подтянуты из ФНС');
      }, 700);
      return true;
    }
    case 'doc-store-filter': {
      openMenu(el, DB.stores.map((s) => ({ label: s.name, icon: 'store', href: '#/documents' })));
      return true;
    }
    case 'upload-upd':
      toast('Загрузка УПД будет доступна после подключения интеграции'); return true;
    case 'open-doc-modal': newDocumentModal(); return true;
    case 'choose-doc-type': newDocumentModal(el.dataset.type); return true;
    case 'add-doc-position': addDocumentPosition(); return true;
    case 'remove-doc-position': {
      const row = el.closest('.doc-position');
      if (row && document.querySelectorAll('.doc-position').length > 1) { row.remove(); recalcDocumentTotals(); }
      else toast('В документе должна быть хотя бы одна позиция', 'error');
      return true;
    }
    case 'submit-document': {
      const data = formOf('document-form');
      if (!data) return true;
      const positions = documentPositions().filter((p) => p.qty > 0);
      if (!positions.length) { toast('Добавьте хотя бы одну позицию', 'error'); return true; }
      const amount = positions.reduce((sum, p) => sum + p.qty * p.price, 0);
      const dateRaw = fv(data, 'date');
      const date = dateRaw ? dateRaw.split('-').reverse().join('.') : '25.11.2026';
      DB.documents.unshift({ id: 'doc' + Date.now(), accepted: date, date, type: fv(data, 'type'), number: '17956' + String(Date.now()).slice(-7), counterparty: fv(data, 'counterparty') || '—', amount, positions });
      closeModal(); afterChange('Документ создан'); return true;
    }
    case 'open-doc': documentModal(el.dataset.id); return true;
    case 'print-doc': closeModal(); toast('Документ отправлен на печать'); return true;
    case 'open-receipt-modal': receiptModal(); return true;
    case 'add-receipt-position': {
      const body = document.getElementById('receipt-positions');
      if (body) { body.insertAdjacentHTML('beforeend', receiptPositionRowHtml()); recalcReceiptTotals(); }
      return true;
    }
    case 'remove-receipt-position': {
      const row = el.closest('.rc-position');
      if (row && document.querySelectorAll('.rc-position').length > 1) { row.remove(); recalcReceiptTotals(); }
      else toast('В приёмке должна быть хотя бы одна позиция', 'error');
      return true;
    }
    case 'pick-receipt-product': pickReceiptProduct(el); return true;
    case 'rc-qty-step': {
      const row = el.closest('.rc-position');
      const input = row && row.querySelector('.rc-qty');
      if (!input) return true;
      const step = Number(input.step) || 1;
      const min = Number(input.min) || 0;
      const next = (Number(input.value) || 0) + step * Number(el.dataset.step || 1);
      input.value = Math.max(min, Math.round(next / step) * step);
      recalcReceiptTotals();
      return true;
    }
    case 'submit-receipt': {
      const data = formOf('receipt-form');
      if (!data) return true;
      const positions = receiptPositions().filter((p) => p.id && p.qty > 0);
      if (!positions.length) { toast('Выберите товар хотя бы в одной позиции', 'error'); return true; }
      const amount = positions.reduce((sum, p) => sum + p.qty * p.price, 0);
      const dateRaw = fv(data, 'date');
      const date = dateRaw ? dateRaw.split('-').reverse().join('.') : '25.11.2026';
      DB.receipts.unshift({ id: 'rc' + Date.now(), number: 'ПР-' + (1049 + DB.receipts.length), date, supplier: fv(data, 'supplier') || '—', store: fv(data, 'store'), positions: positions.length, amount, status: 'draft' });
      closeModal(); afterChange('Приёмка создана'); return true;
    }
    case 'open-receipt': toast('Документ приёмки открыт (демо)'); return true;
    case 'open-category-modal': categoryModal(); return true;
    case 'open-subcategory-modal': categoryModal(null, el.dataset.parent); return true;
    case 'submit-category': {
      const data = formOf('category-form');
      if (!data) return true;
      const id = fv(data, 'id');
      const name = fv(data, 'name');
      if (!name) { toast('Введите название категории', 'error'); return true; }
      const parentId = fv(data, 'parentId') || null;
      if (parentId) {
        let depth = 1; let cur = DB.categories.find((c) => c.id === parentId);
        while (cur && cur.parentId) { depth++; cur = DB.categories.find((c) => c.id === cur.parentId); }
        if (depth >= 5) { toast('Достигнута максимальная вложенность 5 уровней', 'error'); return true; }
        if (id && categoryDescendants(id).includes(parentId)) { toast('Нельзя вложить категорию в себя', 'error'); return true; }
      }
      if (id) {
        const cat = DB.categories.find((c) => c.id === id);
        if (cat) { cat.name = name; cat.parentId = parentId; cat.nds = fv(data, 'nds'); cat.markup = Number(fv(data, 'markup')) || 0; cat.quick = data.get('quick') === 'on'; }
      } else {
        DB.categories.push({ id: 'cat' + Date.now(), name, parentId, nds: fv(data, 'nds') || '20', markup: Number(fv(data, 'markup')) || 0, quick: data.get('quick') === 'on' });
      }
      closeModal(); afterChange('Категория сохранена'); return true;
    }
    case 'category-menu': {
      const id = el.dataset.id;
      openMenu(el, [
        { label: 'Добавить подкатегорию', icon: 'plus', action: 'open-subcategory-modal', data: { parent: id } },
        { label: 'Редактировать', icon: 'edit', action: 'edit-category', data: { id } },
        { label: 'Удалить', icon: 'trash', action: 'delete-category', data: { id }, danger: true }
      ]);
      return true;
    }
    case 'edit-category': categoryModal(el.dataset.id); return true;
    case 'delete-category': {
      const id = el.dataset.id;
      const count = categoryCount(id);
      const children = DB.categories.filter((c) => c.parentId === id).length;
      if (count > 0 || children > 0) { toast('Нельзя удалить категорию, в которой есть товары или подкатегории', 'error'); return true; }
      confirmDialog({ title: 'Удалить категорию?', text: 'Категория будет удалена.', confirmLabel: 'УДАЛИТЬ', danger: true, action: 'confirm-delete-category', data: { id } });
      return true;
    }
    case 'confirm-delete-category':
      DB.categories = DB.categories.filter((c) => c.id !== el.dataset.id);
      closeModal(); afterChange('Категория удалена'); return true;
    case 'open-category':
      go('#/products/category/' + el.dataset.id); return true;
    case 'products-menu':
      openMenu(el, [
        { label: 'Все товары', icon: 'package', href: '#/products/all' },
        { label: 'Категории', icon: 'grid', href: '#/products' },
        { label: 'Новая категория', icon: 'plus', action: 'open-category-modal' },
        { label: 'Остатки', icon: 'box', href: '#/stock' }
      ]);
      return true;
    case 'open-product': go('#/products/edit/' + el.dataset.id); return true;
    case 'print-price-tag': {
      let product = el.dataset.id ? DB.products.find((p) => p.id === el.dataset.id) : null;
      if (!product) {
        const nameInput = document.getElementById('pf-name');
        const priceInput = document.getElementById('pf-price');
        const typeInput = document.getElementById('pf-type');
        product = { name: (nameInput && nameInput.value) || 'Товар', price: Number(priceInput && priceInput.value) || 0, unit: typeInput && typeInput.value === 'weight' ? 'кг' : 'шт', barcode: '4600123456789' };
      }
      priceTagModal(product); return true;
    }
    case 'regen-barcode': {
      const code = '460' + String(Date.now()).slice(-10);
      const text = document.getElementById('pf-barcode-code');
      if (text) text.textContent = code;
      const wrap = document.querySelector('.barcode-wrap');
      if (wrap) {
        const old = wrap.querySelector('.barcode');
        if (old) old.outerHTML = barcodeHtml(code);
      }
      const weight = document.getElementById('pf-weight-barcode');
      const type = document.getElementById('pf-type');
      if (weight && type && type.value === 'weight') weight.value = '22' + code.slice(2);
      toast('Штрихкод сгенерирован'); return true;
    }
    case 'copy-barcode': {
      const codeEl = document.getElementById('pf-barcode-code');
      const code = codeEl ? codeEl.textContent.trim() : '';
      if (navigator.clipboard && code) navigator.clipboard.writeText(code).catch(() => {});
      toast('Штрихкод скопирован'); return true;
    }
    case 'open-template-modal': templateModal(); return true;
    case 'edit-template': templateModal(el.dataset.id); return true;
    case 'save-template': {
      const data = formOf('template-form');
      if (!data) return true;
      const name = fv(data, 'name');
      if (!name) { toast('Укажите название шаблона', 'error'); return true; }
      const fields = data.getAll('fields').map(String);
      if (!fields.length) { toast('Выберите хотя бы одно поле', 'error'); return true; }
      const payload = {
        name,
        fields,
        fontSize: Number(fv(data, 'fontSize')) || 14,
        width: Number(fv(data, 'width')) || 58,
        positions: Object.assign({}, window.__builderPositions || {})
      };
      const id = el.dataset.id;
      if (id) {
        const t = DB.priceTemplates.find((x) => x.id === id);
        if (t) Object.assign(t, payload);
      } else {
        DB.priceTemplates.push(Object.assign({ id: 'pt' + Date.now(), standard: false }, payload));
      }
      closeModal(); afterChange('Шаблон сохранён'); return true;
    }
    case 'delete-template': {
      const t = DB.priceTemplates.find((x) => x.id === el.dataset.id);
      if (!t || t.standard) { toast('Стандартный шаблон нельзя удалить', 'error'); return true; }
      confirmDialog({ title: 'Удалить шаблон?', text: 'Шаблон «' + t.name + '» будет удалён.', confirmLabel: 'УДАЛИТЬ', danger: true, action: 'confirm-delete-template', data: { id: t.id } });
      return true;
    }
    case 'confirm-delete-template':
      DB.priceTemplates = DB.priceTemplates.filter((x) => x.id !== el.dataset.id);
      closeModal(); afterChange('Шаблон удалён'); return true;
    case 'standard-price-tag': priceTagModal({ name: 'Бананы', price: 130, unit: 'кг', barcode: '4600000000016' }); return true;
    case 'preview-template': {
      const t = DB.priceTemplates.find((x) => x.id === el.dataset.id);
      if (!t) return true;
      openModal({ title: t.name, body: '<div class="price-tag-preview"><div class="pt-name">Бананы</div><div class="pt-price">130,00 \u20BD</div><div class="pt-unit">за кг</div>' + (t.fields.includes('barcode') ? '<div class="pt-barcode">' + barcodeHtml('4600000000016') + '</div>' : '') + '</div><p class="text-muted text-small">Поля: ' + t.fields.map((f) => ({ name: 'название', price: 'цена', unit: 'единица', barcode: 'штрихкод', weightBarcode: 'весовой штрихкод' }[f] || f)).join(', ') + '. Шрифт ' + t.fontSize + ' px.</p>', footer: btn('ЗАКРЫТЬ', { action: 'close-modal' }) + btn('ПЕЧАТЬ', { variant: 'btn-primary', action: 'do-print' }) });
      return true;
    }
    case 'do-print': closeModal(); toast('Отправлено на печать'); return true;
    case 'open-transfer': transferModal(el.dataset.id); return true;
    case 'submit-transfer': {
      const data = formOf('transfer-form');
      if (!data) return true;
      const p = DB.products.find((x) => x.id === fv(data, 'id'));
      const qty = Number(fv(data, 'qty')) || 0;
      if (!p || qty <= 0) { toast('Укажите корректное количество', 'error'); return true; }
      if (fv(data, 'direction') === 'to-hall') {
        if (qty > p.stockWarehouse) { toast('На складе недостаточно товара', 'error'); return true; }
        p.stockWarehouse -= qty; p.stockHall += qty;
      } else {
        if (qty > p.stockHall) { toast('В зале недостаточно товара', 'error'); return true; }
        p.stockHall -= qty; p.stockWarehouse += qty;
      }
      closeModal(); afterChange('Товар перемещён'); return true;
    }
  }
  return false;
}

function saveProductFromForm(form) {
  const data = new FormData(form);
  const name = fv(data, 'name');
  const price = Number(fv(data, 'price'));
  const type = fv(data, 'type');
  const step = Number(fv(data, 'step'));
  if (!name) { toast('Введите название товара', 'error'); return; }
  if (!price || price <= 0) { toast('Укажите цену товара', 'error'); return; }
  if (type === 'weight' && (!step || step <= 0)) { toast('Для весового товара укажите шаг продажи', 'error'); return; }
  const ndsRaw = fv(data, 'nds') || '0';
  if (!/^\d{1,3}(?:[.,]\d+)?%?$/.test(ndsRaw)) { toast('Укажите корректную ставку НДС', 'error'); return; }
  const id = fv(data, 'id');
  const payload = {
    name, type, categoryId: fv(data, 'categoryId') || 'cat-none',
    price, nds: ndsRaw.replace('%', ''), step,
    unit: type === 'weight' ? 'кг' : 'шт',
    orgId: fv(data, 'orgId') || 'org1',
    excise: data.get('excise') === 'on',
    age: fv(data, 'age') || '0+',
    weightBarcode: fv(data, 'weightBarcode'),
    photo: fv(data, 'photo') || 'default_image.png',
    photoName: fv(data, 'photoName') || 'default_image'
  };
  if (id) {
    const p = DB.products.find((x) => x.id === id);
    if (p) Object.assign(p, payload);
    toast('Товар сохранён');
  } else {
    DB.products.push(Object.assign({
      id: 'p' + Date.now(), barcode: '460' + String(Date.now()).slice(-10), emoji: '📦',
      stockWarehouse: 0, stockHall: 0
    }, payload));
    toast('Товар создан');
  }
  saveDb();
  const another = data.get('another') === 'on';
  go(another ? '#/products/new' : '#/products/all');
}
