/* Demo data and persistence. No backend is used. */
const STORAGE_KEY = 'kabinet_demo_v1';
const SEED_VERSION = 7;

function seedDb() {
  const categories = [
    { id: 'cat-none', name: 'Без категории', parentId: null, nds: '20', markup: 0, quick: false },
    { id: 'cat-toys', name: 'Игрушки', parentId: null, nds: '20', markup: 25, quick: true },
    { id: 'cat-grain', name: 'Крупы', parentId: null, nds: '10', markup: 18, quick: true },
    { id: 'cat-drinks', name: 'Напитки', parentId: null, nds: '20', markup: 30, quick: true },
    { id: 'cat-veg', name: 'Овощи', parentId: null, nds: '10', markup: 20, quick: false },
    { id: 'cat-fruit', name: 'Фрукты', parentId: null, nds: '10', markup: 22, quick: true },
    { id: 'cat-grain-fast', name: 'Быстрого приготовления', parentId: 'cat-grain', nds: '10', markup: 18, quick: false },
    { id: 'cat-juice', name: 'Соки', parentId: 'cat-drinks', nds: '20', markup: 28, quick: false }
  ];

  const productsSeed = [
    ['Пакет', 'cat-none', 'piece', 5, 20, '🛍️', 240, 60],
    ['Конструктор', 'cat-toys', 'piece', 1500, 20, '🧱', 7, 3],
    ['Кукла', 'cat-toys', 'piece', 890, 20, '🧸', 12, 4],
    ['Мяч', 'cat-toys', 'piece', 450, 20, '⚽', 18, 6],
    ['Машинка', 'cat-toys', 'piece', 620, 20, '🚗', 9, 2],
    ['Пазл', 'cat-toys', 'piece', 740, 20, '🧩', 5, 1],
    ['Погремушка', 'cat-toys', 'piece', 320, 20, '🪀', 22, 7],
    ['Настольная игра', 'cat-toys', 'piece', 1290, 20, '🎲', 3, 1],
    ['Гречка', 'cat-grain', 'weight', 200, 10, '🥣', 34, 6.2],
    ['Рис', 'cat-grain', 'weight', 100, 10, '🍚', 22, 4.5],
    ['Овсянка', 'cat-grain', 'weight', 95, 10, '🥣', 18, 3.8],
    ['Пшено', 'cat-grain', 'weight', 80, 10, '🌾', 12, 2.1],
    ['Булгур', 'cat-grain', 'weight', 140, 10, '🍚', 6, 1.2],
    ['Кускус', 'cat-grain-fast', 'weight', 160, 10, '🥣', 4.2, 0.8],
    ['Чечевица', 'cat-grain', 'weight', 150, 10, '🫘', 5, 0.9],
    ['Горох', 'cat-grain', 'weight', 90, 10, '🫛', 8, 1.5],
    ['Кола', 'cat-drinks', 'piece', 99, 20, '🥤', 48, 12],
    ['Монстр', 'cat-drinks', 'piece', 180, 20, '🥤', 24, 8],
    ['Вода', 'cat-drinks', 'piece', 55, 20, '💧', 60, 24],
    ['Сок', 'cat-juice', 'piece', 140, 20, '🧃', 18, 6],
    ['Чай', 'cat-drinks', 'piece', 260, 20, '🍵', 15, 5],
    ['Кофе', 'cat-drinks', 'piece', 390, 20, '☕', 10, 3],
    ['Огурцы', 'cat-veg', 'weight', 180, 10, '🥒', 4.5, 0.9],
    ['Помидоры', 'cat-veg', 'weight', 220, 10, '🍅', 5, 1.1],
    ['Картофель', 'cat-veg', 'weight', 55, 10, '🥔', 26, 5],
    ['Морковь', 'cat-veg', 'weight', 70, 10, '🥕', 12, 2.4],
    ['Лук', 'cat-veg', 'weight', 60, 10, '🧅', 9, 1.8],
    ['Капуста', 'cat-veg', 'weight', 45, 10, '🥬', 7, 1.2],
    ['Бананы', 'cat-fruit', 'weight', 130, 10, '🍌', 8, 1.7],
    ['Яблоки', 'cat-fruit', 'weight', 160, 10, '🍎', 11, 2.3],
    ['Апельсины', 'cat-fruit', 'weight', 190, 10, '🍊', 6.5, 1.4],
    ['Виноград', 'cat-fruit', 'weight', 260, 10, '🍇', 4.2, 0.9],
    ['Груши', 'cat-fruit', 'weight', 210, 10, '🍐', 3.8, 0.7],
    ['Киви', 'cat-fruit', 'weight', 240, 10, '🥝', 3.1, 0.6],
    ['Лимоны', 'cat-fruit', 'weight', 180, 10, '🍋', 2.6, 0.5]
  ];

  const products = productsSeed.map((p, i) => {
    const [name, categoryId, type, price, nds, emoji, warehouse, hall] = p;
    const code = String(4600000000000 + i * 137);
    return {
      id: 'p' + (i + 1),
      name,
      categoryId,
      type,
      unit: type === 'weight' ? 'кг' : 'шт',
      price,
      nds: String(nds),
      step: type === 'weight' ? 0.001 : 1,
      barcode: code,
      weightBarcode: type === 'weight' ? '22' + code.slice(2) : '',
      stockWarehouse: warehouse,
      stockHall: hall,
      emoji,
      photo: 'default_image.png',
      photoName: 'default_image',
      orgId: 'org1',
      excise: false,
      age: '0+'
    };
  });

  const docSeeds = [
    ['—', '25.11.2026', 'Кассовая смена', '1795599237463', '—', 14188.3],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603337459', 'ООО «Поставка»', 16120],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603306117', 'ООО «Продукт-Опт»', 115360],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603232856', 'ИП Соколов', 39140],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603180539', 'ООО «Фрукт-Логистик»', 65920],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603144352', 'ООО «Сладкий мир»', 811800],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603113954', 'ООО «Поставка»', 45320],
    ['25.11.2026', '25.11.2026', 'Списание', '1795603086618', '—', 0],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603077370', 'ИП Морозова', 3280],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603053823', 'ООО «Агро-М»', 34710],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795603015182', 'ООО «Продукт-Опт»', 6240],
    ['25.11.2026', '25.11.2026', 'Оприходование', '1795602988883', 'ООО «Поставка»', 74040],
    ['24.11.2026', '24.11.2026', 'Товарная накладная', '1795601543219', 'ООО «Ритейл-Сервис»', 128450],
    ['24.11.2026', '24.11.2026', 'Оприходование', '1795601456720', 'ООО «Фрукт-Логистик»', 38600],
    ['24.11.2026', '24.11.2026', 'Списание', '1795601388214', '—', 1200],
    ['23.11.2026', '23.11.2026', 'Товарная накладная', '1795600982431', 'ООО «Сладкий мир»', 51200],
    ['23.11.2026', '23.11.2026', 'Кассовая смена', '1795600744522', '—', 9877],
    ['22.11.2026', '22.11.2026', 'Оприходование', '1795599893021', 'ИП Соколов', 14990]
  ];
  const documents = docSeeds.map((d, i) => ({
    id: 'doc' + (i + 1), accepted: d[0], date: d[1], type: d[2], number: d[3], counterparty: d[4], amount: d[5]
  }));

  const clients = [
    ['cl1', 'Анна Смирнова', '+7 (999) 123-45-67', 'anna.s@example.com', '12.04.1992', '1000 0001', 1240, 300, '15.12.2026', 45200],
    ['cl2', 'Дмитрий Козлов', '+7 (999) 234-56-78', 'd.kozlov@example.com', '03.09.1988', '1000 0002', 320, 0, '', 18700],
    ['cl3', 'Елена Морозова', '+7 (999) 345-67-89', 'elena.m@example.com', '27.01.1995', '1000 0003', 580, 120, '01.12.2026', 26400],
    ['cl4', 'Сергей Волков', '+7 (999) 456-78-90', 's.volkov@example.com', '15.06.1983', '1000 0004', 1870, 0, '', 63200],
    ['cl5', 'Ольга Павлова', '+7 (999) 567-89-01', 'o.pavlova@example.com', '08.11.1990', '1000 0005', 95, 95, '05.12.2026', 9800],
    ['cl6', 'Игорь Новиков', '+7 (999) 678-90-12', 'i.novikov@example.com', '21.03.1979', '1000 0006', 430, 0, '', 22300],
    ['cl7', 'Мария Фёдорова', '+7 (999) 789-01-23', 'm.fedorova@example.com', '30.07.1997', '1000 0007', 760, 200, '20.12.2026', 31800],
    ['cl8', 'Алексей Орлов', '+7 (999) 890-12-34', 'a.orlov@example.com', '17.12.1986', '1000 0008', 0, 0, '', 5400]
  ].map((c) => ({
    id: c[0], name: c[1], phone: c[2], email: c[3], dob: c[4], card: c[5],
    bonus: c[6], expiring: c[7], expiringDate: c[8], spent: c[9], status: 'active'
  }));

  const stores = [
    { id: 'st1', name: 'ITTOR', orgId: 'org1', address: 'г. Москва, ул. Тверская, д. 12', verified: true },
    { id: 'st2', name: 'ITTOR на Арбате', orgId: 'org1', address: 'г. Москва, ул. Арбат, д. 5', verified: true }
  ];

  const registers = [
    { id: 'rg1', name: 'TEST', storeId: 'st1', status: 'offline', actualVersion: true, bound: false, token: '', closed: false },
    { id: 'rg2', name: 'Касса у входа', storeId: 'st1', status: 'online', actualVersion: true, bound: true, token: 'sk_live_•••• 21D7', closed: false },
    { id: 'rg3', name: 'Касса 2', storeId: 'st2', status: 'offline', actualVersion: true, bound: true, token: 'sk_live_•••• 44BE', closed: true }
  ];

  const promotions = [
    { id: 'pr1', name: '3 по цене 2', type: '3x2', status: 'active', period: '01.11.2026 — 30.11.2026', products: 'Игрушки', margin: '18,5%', bonusRule: 'accrue' },
    { id: 'pr2', name: 'Комплект «Завтрак»', type: 'set', status: 'scheduled', period: '01.12.2026 — 31.12.2026', products: 'Крупы, Напитки', margin: '22,1%', bonusRule: 'spend' },
    { id: 'pr3', name: 'Скидка от 5 кг', type: 'qty', status: 'ended', period: '01.10.2026 — 31.10.2026', products: 'Овощи, Фрукты', margin: '14,8%', bonusRule: 'none' }
  ];

  const cashiers = [
    { id: 'cs1', name: 'Анна Петрова', role: 'Старший кассир', storeId: 'st1', status: 'active' },
    { id: 'cs2', name: 'Мария Иванова', role: 'Кассир', storeId: 'st1', status: 'active' },
    { id: 'cs3', name: 'Иван Сидоров', role: 'Кассир', storeId: 'st2', status: 'active' },
    { id: 'cs4', name: 'Ольга Кузнецова', role: 'Кассир', storeId: 'st2', status: 'blocked' }
  ];

  const shifts = [
    { id: 'sh1', date: '25.11.2026', cashier: 'Анна Петрова', store: 'ITTOR', opened: '09:00', closed: '—', cash: 14188.3, status: 'open' },
    { id: 'sh2', date: '24.11.2026', cashier: 'Мария Иванова', store: 'ITTOR', opened: '09:02', closed: '21:05', cash: 9877, status: 'closed' },
    { id: 'sh3', date: '23.11.2026', cashier: 'Анна Петрова', store: 'ITTOR', opened: '08:58', closed: '21:12', cash: 16420, status: 'closed' }
  ];

  const receipts = [
    { id: 'rc1', number: 'ПР-1048', date: '25.11.2026', supplier: 'ООО «Поставка»', store: 'ITTOR', positions: 12, amount: 16120, status: 'processed' },
    { id: 'rc2', number: 'ПР-1047', date: '25.11.2026', supplier: 'ООО «Продукт-Опт»', store: 'ITTOR', positions: 26, amount: 115360, status: 'processed' },
    { id: 'rc3', number: 'ПР-1046', date: '24.11.2026', supplier: 'ООО «Фрукт-Логистик»', store: 'ITTOR на Арбате', positions: 9, amount: 38600, status: 'draft' }
  ];

  const priceTemplates = [
    { id: 'pt1', name: 'Стандартный ценник', fields: ['name', 'price', 'barcode'], fontSize: 14, width: 58, standard: true, positions: { name: [14, 14], price: [14, 54], barcode: [14, 132] } },
    { id: 'pt2', name: 'Акционный ценник', fields: ['name', 'price', 'unit', 'barcode'], fontSize: 16, width: 58, standard: false, positions: { name: [14, 14], price: [14, 54], unit: [14, 94], barcode: [14, 132] } },
    { id: 'pt3', name: 'Ценник для весов', fields: ['name', 'price', 'weightBarcode'], fontSize: 15, width: 58, standard: false, positions: { name: [14, 14], price: [14, 54], weightBarcode: [14, 132] } }
  ];

  const integrations = [
    { id: 'int1', code: 'Я', name: 'Яндекс Пэй', description: 'Оплата по QR-коду через СБП и Яндекс Пэй', color: '#ffdb4d', textColor: '#1f1f1f', connected: true },
    { id: 'int2', code: 'СБП', name: 'Система быстрых платежей', description: 'Приём оплаты по QR-коду СБП', color: '#4b6cf7', textColor: '#fff', connected: false },
    { id: 'int3', code: '1С', name: '1С:Бухгалтерия', description: 'Обмен документами и номенклатурой', color: '#f2d64b', textColor: '#6b5500', connected: false },
    { id: 'int4', code: 'TG', name: 'Telegram-уведомления', description: 'Отчёты и оповещения в мессенджере', color: '#2aa3e0', textColor: '#fff', connected: false }
  ];

  return {
    version: SEED_VERSION,
    user: { name: 'Дмитрий Перепичка', email: 'd.perepichka2905@gmail.com', phone: '+7 (999) 123-45-67', role: 'Владелец', emailVerified: true, phoneVerified: false },
    currentStore: 'ITTOR',
    orgs: [
      { id: 'org1', short: 'ООО «ИТТОР»', full: 'Общество с ограниченной ответственностью «ИТТОР»', inn: '7701234567', kpp: '770101001', ogrn: '1157746123456', address: 'г. Москва, ул. Тверская, д. 12', primary: true },
      { id: 'org2', short: 'ИП Смирнов А.А.', full: 'Индивидуальный предприниматель Смирнов Алексей Андреевич', inn: '770912345678', kpp: '—', ogrn: '316774600123456', address: 'г. Москва, ул. Арбат, д. 5', primary: false }
    ],
    stores,
    registers,
    categories,
    products,
    documents,
    clients,
    cashiers,
    shifts,
    receipts,
    priceTemplates,
    promotions,
    integrations,
    program: {
      type: 'bonus',
      discount: 5,
      period: 3,
      tiers: [
        { from: 0, to: 10000, discount: 3 },
        { from: 10000, to: 20000, discount: 5 },
        { from: 20000, to: null, discount: 7 }
      ],
      bonusPercent: 5,
      maxSpend: 50,
      lifetimeDays: 180,
      showExpiry: true
    },
    shift: { status: 'open', cashier: 'Анна Петрова', store: 'ITTOR', openedAt: '25.11.2026 09:00', cash: 14188.3 },
    salesRows: [
      { name: 'Бананы', emoji: '🍌', qty: '1,344 кг', amount: 672, category: 'cat-fruit', operation: 'Приход' },
      { name: 'Гречка', emoji: '🥣', qty: '1,338 кг', amount: 267.6, category: 'cat-grain', operation: 'Приход' },
      { name: 'Гречка', emoji: '🥣', qty: '1,34 кг', amount: 268, category: 'cat-grain', operation: 'Приход' },
      { name: 'Кола', emoji: '🥤', qty: '0,5 л', amount: 49.5, category: 'cat-drinks', operation: 'Приход' },
      { name: 'Конструктор', emoji: '🧱', qty: '1 шт', amount: 1500, category: 'cat-toys', operation: 'Приход' },
      { name: 'Монстр', emoji: '🥤', qty: '4 шт', amount: 720, category: 'cat-drinks', operation: 'Приход' },
      { name: 'Монстр', emoji: '🥤', qty: '1 шт', amount: 180, category: 'cat-drinks', operation: 'Приход' },
      { name: 'Рис', emoji: '🍚', qty: '0,312 кг', amount: 31.2, category: 'cat-grain', operation: 'Приход' },
      { name: 'Чечевица', emoji: '🫘', qty: '7 шт', amount: 1050, category: 'cat-grain', operation: 'Приход' }
    ]
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === SEED_VERSION && parsed.db) return parsed.db;
    }
  } catch (e) { /* storage may be unavailable */ }
  return seedDb();
}

function saveDb() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SEED_VERSION, db: DB })); } catch (e) { /* ignore */ }
}

function resetDb() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  DB = seedDb();
}

let DB = loadDb();
const CATEGORY_LABEL = (id) => (DB.categories.find((c) => c.id === id) || {}).name || 'Без категории';
const ORG_LABEL = (id) => (DB.orgs.find((o) => o.id === id) || {}).short || '—';
const STORE_LABEL = (id) => (DB.stores.find((s) => s.id === id) || {}).name || '—';
