/* Shops screens: retail points, cash registers, organizations. */
function shopsHeader(active, actions) {
  return pageHead({
    title: 'Магазины',
    info: 'Торговые точки, кассы и организации вашего бизнеса.',
    tabs: pageTabsForShops(active),
    actions: actions || ''
  });
}

function pointsPage() {
  const cards = DB.stores.map((store) => {
    const org = DB.orgs.find((o) => o.id === store.orgId);
    return '<div class="list-card clickable" data-action="open-store" data-id="' + store.id + '">' +
      '<span class="list-icon">' + icon('store') + '</span>' +
      '<div class="list-main"><div class="list-title">' + esc(store.name) + '</div>' +
      '<div class="list-sub">Организация: ' + esc(org ? org.short : '—') + (store.verified ? ' · Адрес подтверждён' : '') + '</div></div>' +
      '<div class="list-end"><span class="text-muted text-small">' + esc(store.address) + '</span>' +
      '<button class="kebab" data-action="store-menu" data-id="' + store.id + '" aria-label="Действия">' + icon('more') + '</button></div>' +
      '</div>';
  }).join('');

  return shopsHeader('points', btn('НОВАЯ ТОРГОВАЯ ТОЧКА', { variant: 'btn-secondary', action: 'open-store-modal' })) + pageBody(
    '<div class="shops-list">' + (cards || emptyState({ icon: 'store', title: 'Пока нет торговых точек', text: 'Добавьте первую точку, чтобы начать работу с кассой.' })) + '</div>' +
    '<div class="pagination"><span>Страница 1</span></div>'
  );
}

function devicesPage() {
  let groups = '';
  DB.stores.forEach((store) => {
    const regs = DB.registers.filter((r) => r.storeId === store.id);
    if (!regs.length) return;
    groups += '<div class="group-title">' + esc(store.name) + '</div><div class="card-grid">' +
      regs.map((reg) => {
        const online = reg.status === 'online';
        const closed = !!reg.closed;
        const openButton = closed
          ? btn('КАССА ЗАКРЫТА', { variant: 'btn-secondary', disabled: true })
          : btn('ОТКРЫТЬ КАССУ', { variant: 'btn-secondary', action: 'open-register', data: { id: reg.id } });
        return '<div class="card register-card' + (closed ? ' register-closed' : '') + '">' +
          '<button class="kebab register-kebab" data-action="register-menu" data-id="' + reg.id + '" aria-label="Действия">' + icon('more') + '</button>' +
          '<span class="register-icon">' + icon('monitor') + '</span>' +
          '<div class="register-main"><div class="register-name">' + esc(reg.name) +
            (closed ? ' <span class="badge badge-red">Закрыта</span>' : '') + '</div>' +
          '<div class="register-statuses">' +
            (closed ? statusLine('Касса закрыта — использование запрещено', true) : statusLine(online ? 'В сети' : 'Не в сети', !online)) +
            statusLine('Актуальная версия') + '</div>' +
          '<div class="register-actions">' +
          (reg.bound ? openButton : btn('ЗАРЕГИСТРИРОВАТЬ', { variant: 'btn-primary', action: 'open-register-modal', data: { id: reg.id } })) +
          '</div>' +
          (reg.bound ? '<div class="text-small text-muted mt-8">Токен: ' + esc(reg.token || '—') + '</div>' : '') +
          '</div></div>';
      }).join('') + '</div>';
  });

  return shopsHeader('devices', btn('НОВАЯ КАССА', { variant: 'btn-secondary', action: 'open-register-modal' })) + pageBody(
    (groups || emptyState({ icon: 'monitor', title: 'Кассы не подключены', text: 'Привяжите кассу по коду, чтобы начать принимать оплату.' })) +
    '<div class="card card-pad mt-24"><div class="flex items-center justify-between gap-12"><div><div class="card-title">Пожизненный токен</div><div class="text-small text-muted mt-8">Токен действует бессрочно после привязки кассы. При включённой ротации он обновляется каждые 24 часа — для клиента это незаметно.</div></div>' +
    '<span class="badge badge-green">Активен</span></div></div>'
  );
}

function orgsPage() {
  const intro = '<div class="org-intro"><h2>Организации в кабинете</h2><p>Описание организаций в кабинете помогает экономить время: вам не придётся каждый раз вручную указывать в документах данные юридических лиц ваших магазинов и банковские реквизиты.</p></div>';
  const cards = DB.orgs.map((org) => '<div class="card org-card mb-12">' +
    '<span class="list-icon">' + icon('folder') + '</span>' +
    '<div class="list-main"><h3>' + esc(org.short) + '</h3>' +
    '<div class="org-meta">ИНН ' + esc(org.inn) + ' · КПП ' + esc(org.kpp) + '<br>' + esc(org.address) + '</div>' +
    (org.primary ? '<span class="badge badge-green">Основная организация</span>' : '<span class="badge badge-gray">Дополнительная</span>') + '</div>' +
    '<div class="list-end"><button class="kebab" data-action="org-menu" data-id="' + org.id + '" aria-label="Действия">' + icon('more') + '</button></div>' +
  '</div>').join('');

  return shopsHeader('orgs', btn('ДОБАВИТЬ ОРГАНИЗАЦИЮ', { variant: 'btn-secondary', action: 'open-org-modal' })) + pageBody(
    intro + cards
  );
}

function storeModal(id) {
  const store = id ? DB.stores.find((s) => s.id === id) : null;
  const suggestions = [
    'г. Москва, ул. Тверская, д. 12',
    'г. Москва, ул. Арбат, д. 5',
    'г. Москва, Ленинский проспект, д. 42',
    'г. Санкт-Петербург, Невский проспект, д. 28'
  ];
  openModal({
    title: store ? 'Редактирование торговой точки' : 'Новая торговая точка',
    body: '<form data-form="store" id="store-form">' +
      '<input type="hidden" name="id" value="' + (store ? store.id : '') + '">' +
      '<div class="field"><label>Название <span class="req">*</span></label><input class="input" name="name" maxlength="256" required value="' + esc(store ? store.name : '') + '" placeholder="Например, ITTOR"></div>' +
      '<div class="field"><label>Организация</label><select class="select" name="orgId">' +
        DB.orgs.map((o) => '<option value="' + o.id + '"' + (store && store.orgId === o.id ? ' selected' : '') + '>' + esc(o.short) + '</option>').join('') +
      '</select></div>' +
      '<div class="field address-box"><label>Адрес <span class="req">*</span></label>' +
        '<input class="input" name="address" id="store-address" autocomplete="off" value="' + esc(store ? store.address : '') + '" placeholder="Начните вводить адрес">' +
        '<div class="address-suggestions" id="address-suggestions" style="display:none">' +
          suggestions.map((a) => '<button type="button" class="address-suggestion" data-action="pick-address" data-address="' + esc(a) + '">' + icon('store', 'icon-sm') + '<span>' + esc(a) + '</span></button>').join('') +
        '</div>' +
        '<div class="address-verified' + (store && store.verified ? '' : ' hidden') + '" id="address-verified">' + icon('check-circle', 'icon-sm') + 'Адрес подтверждён по ФИАС</div>' +
        '<div class="field-hint">Проверка адреса выполняется по базе ФИАС.</div>' +
      '</div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn(store ? 'СОХРАНИТЬ' : 'СОЗДАТЬ', { variant: 'btn-primary', action: 'submit-store' })
  });
}

function registerModal(reg) {
  openModal({
    title: reg ? 'Регистрация кассы «' + esc(reg.name) + '»' : 'Новая касса',
    body: '<form data-form="register" id="register-form">' +
      '<input type="hidden" name="id" value="' + (reg ? reg.id : '') + '">' +
      (reg ? '' : '<div class="field"><label>Название кассы <span class="req">*</span></label><input class="input" name="name" required value="Касса ' + (DB.registers.length + 1) + '"></div>' +
        '<div class="field"><label>Магазин</label><select class="select" name="storeId">' + DB.stores.map((s) => '<option value="' + s.id + '">' + esc(s.name) + '</option>').join('') + '</select></div>') +
      '<div class="field"><label>Код привязки <span class="req">*</span></label><div class="flex gap-8"><input class="input" name="code" id="register-code" placeholder="Например, 8F2A-21D7" required autocomplete="off"><button class="btn btn-secondary" type="button" data-action="generate-register-code">' + icon('refresh', 'icon-sm') + 'СГЕНЕРИРОВАТЬ</button></div><div class="field-hint">Код отображается на экране кассы в разделе «Настройки → Привязка». Можно сгенерировать код автоматически.</div></div>' +
      '<div class="transfer-info">' + icon('lock', 'icon-sm') + 'После привязки касса получит пожизненный токен. При необходимости токен можно обновлять каждые 24 часа.</div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('ПРИВЯЗАТЬ', { variant: 'btn-primary', action: 'submit-register' })
  });
}

function registerSuccessModal(reg, code) {
  openModal({
    title: 'Касса привязана',
    body: '<div class="field"><label>Название кассы</label><input class="input" id="reg-name" value="' + esc(reg.name) + '"></div>' +
      '<div class="field"><label>Токен кассы</label><div class="flex gap-8"><input class="input" readonly value="' + esc(reg.token) + '" id="reg-token"><button class="btn-icon" data-action="copy-token" data-token="' + esc(reg.token) + '" title="Скопировать">' + icon('copy') + '</button></div>' +
      '<div class="field-hint">Пожизненный токен. Ротация каждые 24 часа может быть включена в настройках — клиент этого не заметит.</div></div>' +
      '<div class="transfer-info">' + icon('check-circle', 'icon-sm') + 'Код ' + esc(code) + ' принят. Касса готова к работе.</div>',
    footer: btn('ЗАКРЫТЬ', { action: 'close-modal' }) + btn('СОХРАНИТЬ НАЗВАНИЕ', { variant: 'btn-primary', action: 'save-register-name', data: { id: reg.id } })
  });
}

function orgModal() {
  openModal({
    title: 'Добавление организации',
    body: '<form data-form="org" id="org-form">' +
      '<div class="field"><label>ИНН <span class="req">*</span></label><div class="flex gap-8"><input class="input" name="inn" id="org-inn" maxlength="12" placeholder="10 или 12 цифр" inputmode="numeric"><button class="btn btn-secondary" type="button" data-action="lookup-inn" id="inn-lookup-btn">НАЙТИ</button></div><div class="field-hint">Данные организации подтянутся из сервиса ФНС.</div></div>' +
      '<div id="org-lookup-fields">' +
        '<div class="field"><label>Краткое название <span class="req">*</span></label><input class="input" name="short" id="org-short" required></div>' +
        '<div class="field"><label>Полное название</label><input class="input" name="full" id="org-full"></div>' +
        '<div class="field-row"><div class="field"><label>КПП</label><input class="input" name="kpp" id="org-kpp"></div><div class="field"><label>ОГРН</label><input class="input" name="ogrn" id="org-ogrn"></div></div>' +
        '<div class="field"><label>Юридический адрес</label><input class="input" name="address" id="org-address"></div>' +
      '</div>' +
    '</form>',
    footer: btn('ОТМЕНА', { action: 'close-modal' }) + btn('СОХРАНИТЬ', { variant: 'btn-primary', action: 'submit-org' })
  });
}
