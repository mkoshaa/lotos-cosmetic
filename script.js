/* ============ НАСТРОЙКИ ============ */
// Номер WhatsApp магазина: только цифры, с кодом страны, без «+» (для Казахстана: 7XXXXXXXXXX)
var DEFAULT_WHATSAPP_NUMBER = '77714503687';
var WHATSAPP_NUMBER = DEFAULT_WHATSAPP_NUMBER;
var SHOP_SETTINGS = { address: '[Гагарина 36/2]', hours: '[10:00 - 18:00]' };

// Товары. Замените названия, описания и цены на свои.
// cat: face | hair | body | makeup
var PRODUCTS = [
  { id: 'cream',      cat: 'face',   name: 'Увлажняющий крем для лица',    desc: 'Лёгкая текстура для ежедневного ухода',     price: 4000, tint: '#E7A8C6', cap: '#A8457A', bg: '#FBE8F1' },
  { id: 'serum',      cat: 'face',   name: 'Сыворотка с витамином C',      desc: 'Для ровного тона и сияния кожи',            price: 8500, tint: '#F2C48D', cap: '#B5702A', bg: '#FCEFDD' },
  { id: 'gel',        cat: 'face',   name: 'Гель для умывания',            desc: 'Мягко очищает кожу каждый день',            price: 3800, tint: '#9CCFC0', cap: '#1F4A3F', bg: '#E3F2EC' },
  { id: 'mask',       cat: 'hair',   name: 'Питательная маска для волос',  desc: 'Уход для сухих и окрашенных волос',         price: 5200, tint: '#C7B2E0', cap: '#5B3F85', bg: '#EEE6F7' },
  { id: 'shampoo',    cat: 'hair',   name: 'Восстанавливающий шампунь',    desc: 'Бережное очищение волос и кожи головы',     price: 4300, tint: '#A9C7E8', cap: '#2F5A8C', bg: '#E4EEF9' },
  { id: 'lotion',     cat: 'body',   name: 'Лосьон для тела',              desc: 'Увлажнение и комфорт на весь день',         price: 4600, tint: '#F1B5A5', cap: '#9A3F2D', bg: '#FBE9E3' },
  { id: 'foundation', cat: 'makeup', name: 'Тональный флюид',              desc: 'Естественное покрытие на каждый день',      price: 8000, tint: '#E8C9A8', cap: '#7A5230', bg: '#F8EDE0' },
  { id: 'balm',       cat: 'makeup', name: 'Помада-бальзам',               desc: 'Цвет и уход для губ в одном средстве',      price: 3200, tint: '#E27A9F', cap: '#7A1F45', bg: '#FADCE6' }
];
function loadShopData() {
  try {
    var raw = JSON.parse(localStorage.getItem('lotos-shop-data') || 'null');
    if (raw && typeof raw === 'object') {
      if (Array.isArray(raw.products) && raw.products.length) PRODUCTS = raw.products;
      if (raw.settings && typeof raw.settings === 'object') {
        WHATSAPP_NUMBER = String(raw.settings.phone || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
        SHOP_SETTINGS.address = raw.settings.address || SHOP_SETTINGS.address;
        SHOP_SETTINGS.hours = raw.settings.hours || SHOP_SETTINGS.hours;
      }
    }
  } catch (e) {}
}
function saveShopData() {
  try {
    localStorage.setItem('lotos-shop-data', JSON.stringify({
      products: PRODUCTS,
      settings: { phone: WHATSAPP_NUMBER, address: SHOP_SETTINGS.address, hours: SHOP_SETTINGS.hours }
    }));
  } catch (e) { alert('Не удалось сохранить данные. Возможно, память браузера заполнена.'); }
}
loadShopData();

var CATEGORIES = [
  { id: 'all',    label: 'Все' },
  { id: 'face',   label: 'Лицо' },
  { id: 'hair',   label: 'Волосы' },
  { id: 'body',   label: 'Тело' },
  { id: 'makeup', label: 'Макияж' },
  { id: 'clothes', label: 'Одежда' }
];
var CAT_LABELS = { face: 'Лицо', hair: 'Волосы', body: 'Тело', makeup: 'Макияж', 'clothes': 'Одежда" };

/* ============ СОСТОЯНИЕ ============ */
var state = { cat: 'all', cart: {} };
try {
  var saved = JSON.parse(localStorage.getItem('lotos-cart') || '{}');
  if (saved && typeof saved === 'object') { state.cart = saved; }
} catch (e) {}

function saveCart() {
  try { localStorage.setItem('lotos-cart', JSON.stringify(state.cart)); } catch (e) {}
}

/* ============ УТИЛИТЫ ============ */
function $(id) { return document.getElementById(id); }
function fmt(n) { return n.toLocaleString('ru-RU') + ' ₸'; }
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function number() { return String(WHATSAPP_NUMBER).replace(/\D/g, ''); }
function waUrl(text) { return 'https://wa.me/' + number() + '?text=' + encodeURIComponent(text); }
function findProduct(id) {
  for (var i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].id === id) { return PRODUCTS[i]; } }
  return null;
}
function bottle(p, w, h, full) {
  return '<svg viewBox="0 0 120 140" width="' + w + '" height="' + h + '" aria-hidden="true">' +
    '<rect x="44" y="6" width="32" height="18" rx="4" fill="' + p.cap + '"/>' +
    (full ? '<rect x="50" y="22" width="20" height="10" fill="' + p.tint + '"/>' : '') +
    '<rect x="26" y="30" width="68" height="100" rx="18" fill="' + p.tint + '"/>' +
    (full ? '<rect x="38" y="62" width="44" height="42" rx="6" fill="#fff" opacity=".88"/>' +
            '<path d="M60 70 C54 78 54 90 60 96 C66 90 66 78 60 70Z" fill="' + p.cap + '"/>' : '') +
    '</svg>';
}
var toastTimer = null;
function toast(msg) {
  var t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
}

/* ============ ОТРИСОВКА ============ */
function renderFilters() {
  $('filters').innerHTML = CATEGORIES.map(function (c) {
    return '<button type="button" class="pill" data-action="cat" data-cat="' + c.id + '" aria-pressed="' + (c.id === state.cat) + '">' + esc(c.label) + '</button>';
  }).join('');
}

function stepperHtml(p, qty) {
  return '<div class="stepper">' +
    '<button type="button" data-action="dec" data-id="' + p.id + '" aria-label="Убрать одну штуку: ' + esc(p.name) + '">−</button>' +
    '<span>' + qty + '</span>' +
    '<button type="button" data-action="inc" data-id="' + p.id + '" aria-label="Добавить ещё: ' + esc(p.name) + '">+</button>' +
    '</div>';
}

function renderCatalog() {
  var list = PRODUCTS.filter(function (p) { return state.cat === 'all' || p.cat === state.cat; });
  $('catalogGrid').innerHTML = list.map(function (p) {
    var qty = state.cart[p.id] || 0;
    var control = qty > 0
      ? stepperHtml(p, qty)
      : '<button type="button" class="btn btn-accent btn-sm" data-action="add" data-id="' + p.id + '" aria-label="Добавить в корзину: ' + esc(p.name) + '">В корзину</button>';
    return '<article class="card">' +
      '<div class="card-img" style="background:' + p.bg + '">' + (p.imageUrl ? '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.name) + '" style="width:100%;height:100%;object-fit:cover">' : bottle(p, 96, 112, true)) + '</div>' +
      '<div class="card-body">' +
        '<span class="card-cat">' + esc(CAT_LABELS[p.cat]) + '</span>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p class="card-desc">' + esc(p.desc) + '</p>' +
        '<div class="card-foot"><span class="price">' + fmt(p.price) + '</span>' + control + '</div>' +
      '</div></article>';
  }).join('');
}

function cartLines() {
  var lines = [];
  PRODUCTS.forEach(function (p) {
    var qty = state.cart[p.id] || 0;
    if (qty > 0) { lines.push({ p: p, qty: qty, sum: p.price * qty }); }
  });
  return lines;
}

function orderText(lines, total) {
  var text = 'Здравствуйте! Хочу сделать заказ в Lotos:\n' +
    lines.map(function (l, i) { return (i + 1) + '. ' + l.p.name + ' × ' + l.qty + ' — ' + fmt(l.sum); }).join('\n') +
    '\nИтого: ' + fmt(total);
  var name = $('custName').value.trim();
  var note = $('custNote').value.trim();
  if (name) { text += '\nИмя: ' + name; }
  if (note) { text += '\nКомментарий: ' + note; }
  return text;
}

function updateCheckoutLink() {
  var lines = cartLines();
  var total = lines.reduce(function (s, l) { return s + l.sum; }, 0);
  $('checkout').href = lines.length ? waUrl(orderText(lines, total)) : waUrl('Здравствуйте! Хочу узнать про косметику Lotos.');
}

function renderCart() {
  var lines = cartLines();
  var count = lines.reduce(function (s, l) { return s + l.qty; }, 0);
  var total = lines.reduce(function (s, l) { return s + l.sum; }, 0);

  $('cartEmpty').hidden = lines.length > 0;
  $('cartFull').hidden = lines.length === 0;
  $('cartBadge').hidden = count === 0;
  $('cartBadge').textContent = count;
  $('cartTotal').textContent = fmt(total);

  $('cartLines').innerHTML = lines.map(function (l) {
    var p = l.p;
    return '<div class="line">' +
      '<div class="line-img" style="background:' + p.bg + '">' + (p.imageUrl ? '<img src="' + esc(p.imageUrl) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:12px">' : bottle(p, 30, 35, false)) + '</div>' +
      '<div class="line-info"><strong>' + esc(p.name) + '</strong><span>' + fmt(p.price) + ' за штуку</span></div>' +
      stepperHtml(p, l.qty) +
      '<div class="line-sum">' + fmt(l.sum) + '</div>' +
      '<button type="button" class="link-btn" data-action="remove" data-id="' + p.id + '" aria-label="Удалить из корзины: ' + esc(p.name) + '">Удалить</button>' +
      '</div>';
  }).join('');

  updateCheckoutLink();
}

function renderAll() {
  renderFilters();
  renderCatalog();
  renderCart();
}

/* ============ СОБЫТИЯ ============ */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-action]');
  if (!el) { return; }
  var action = el.getAttribute('data-action');
  var id = el.getAttribute('data-id');

  if (action === 'cat') {
    state.cat = el.getAttribute('data-cat');
    renderFilters();
    renderCatalog();
    return;
  }
  if (action === 'add') {
    state.cart[id] = (state.cart[id] || 0) + 1;
    var p = findProduct(id);
    if (p) { toast('Добавлено в корзину: ' + p.name); }
  } else if (action === 'inc') {
    state.cart[id] = (state.cart[id] || 0) + 1;
  } else if (action === 'dec') {
    if ((state.cart[id] || 0) <= 1) { delete state.cart[id]; } else { state.cart[id] -= 1; }
  } else if (action === 'remove') {
    delete state.cart[id];
  } else if (action === 'clear') {
    state.cart = {};
  }
  saveCart();
  renderCatalog();
  renderCart();
});

$('custName').addEventListener('input', updateCheckoutLink);
$('custNote').addEventListener('input', updateCheckoutLink);

/* ============ СТАРТ ============ */
function refreshContacts() {
  var generalLink = waUrl('Здравствуйте! Хочу узнать про косметику Lotos.');
  Array.prototype.forEach.call(document.querySelectorAll('[data-wa="general"]'), function (a) { a.href = generalLink; });
  $('phoneText').textContent = '+' + number();
  var phoneEl = $('phoneText');
  if (phoneEl && phoneEl.parentElement) {
    var phoneLink = phoneEl.parentElement.querySelector('a');
    if (!phoneLink) {
      phoneLink = document.createElement('a');
      phoneLink.className = 'phone';
      phoneLink.target = '_blank';
      phoneLink.rel = 'noopener';
      phoneEl.replaceWith(phoneLink);
    }
    phoneLink.textContent = '+' + number();
    phoneLink.href = waUrl('Здравствуйте! Хочу узнать про косметику Lotos.');
  }
  var contactBlocks = document.querySelectorAll('.contacts-list > div');
  if (contactBlocks[1]) contactBlocks[1].querySelector('span').textContent = SHOP_SETTINGS.address;
  if (contactBlocks[2]) contactBlocks[2].querySelector('span').textContent = SHOP_SETTINGS.hours;
}
function openAdmin() {
  $('adminPhone').value = WHATSAPP_NUMBER;
  $('adminAddress').value = SHOP_SETTINGS.address;
  $('adminHours').value = SHOP_SETTINGS.hours;
  renderAdminProducts();
  $('adminPanel').classList.add('open');
  $('adminPanel').setAttribute('aria-hidden', 'false');
}
function closeAdmin() {
  $('adminPanel').classList.remove('open');
  $('adminPanel').setAttribute('aria-hidden', 'true');
}
function resetProductForm() {
  $('editProductId').value = '';
  $('productName').value = '';
  $('productPrice').value = '';
  $('productCategory').value = 'face';
  $('productImage').value = '';
  $('productDesc').value = '';
  $('productFormTitle').textContent = 'Добавить товар';
  $('saveProduct').textContent = 'Добавить товар';
  $('cancelProductEdit').hidden = true;
}
function renderAdminProducts() {
  $('adminProducts').innerHTML = PRODUCTS.map(function(p) {
    return '<div class="admin-product"><div><strong>' + esc(p.name) + '</strong><div class="admin-note">' + fmt(Number(p.price)||0) + ' · ' + esc(CAT_LABELS[p.cat] || p.cat) + '</div></div><div class="admin-actions"><button type="button" class="btn btn-outline btn-sm" data-admin-edit="' + esc(p.id) + '">Изменить</button><button type="button" class="btn btn-outline btn-sm" data-admin-delete="' + esc(p.id) + '">Удалить</button></div></div>';
  }).join('') || '<p class="admin-note">Пока нет товаров.</p>';
}
$('adminOpen').addEventListener('click', openAdmin);
$('adminClose').addEventListener('click', closeAdmin);
$('adminPanel').addEventListener('click', function(e) { if (e.target === $('adminPanel')) closeAdmin(); });
$('saveSettings').addEventListener('click', function() {
  var phone = $('adminPhone').value.replace(/\D/g, '');
  if (phone.length < 10 || phone.length > 15) { alert('Проверьте номер WhatsApp: введите код страны и номер, только цифры.'); return; }
  WHATSAPP_NUMBER = phone;
  SHOP_SETTINGS.address = $('adminAddress').value.trim() || 'Не указан';
  SHOP_SETTINGS.hours = $('adminHours').value.trim() || 'Не указаны';
  saveShopData();
  refreshContacts();
  updateCheckoutLink();
  toast('Контакты сохранены');
});
$('saveProduct').addEventListener('click', function() {
  var name = $('productName').value.trim();
  var price = Number($('productPrice').value);
  if (!name) { alert('Введите название товара.'); return; }
  if (!Number.isFinite(price) || price < 0) { alert('Введите корректную цену.'); return; }
  var id = $('editProductId').value || ('item-' + Date.now());
  var old = findProduct(id);
  var cat = $('productCategory').value;
  var tint = old ? old.tint : '#E7A8C6';
  var cap = old ? old.cap : '#A8457A';
  var bg = old ? old.bg : '#FBE8F1';
  var product = { id:id, cat:cat, name:name, desc:$('productDesc').value.trim(), price:price, tint:tint, cap:cap, bg:bg, imageUrl:$('productImage').value.trim() };
  if (old) {
    PRODUCTS = PRODUCTS.map(function(p) { return p.id === id ? product : p; });
  } else {
    PRODUCTS.push(product);
  }
  saveShopData();
  resetProductForm();
  renderAll();
  renderAdminProducts();
  toast(old ? 'Товар изменён' : 'Товар добавлен');
});
$('cancelProductEdit').addEventListener('click', resetProductForm);
$('adminProducts').addEventListener('click', function(e) {
  var editId = e.target.getAttribute('data-admin-edit');
  var deleteId = e.target.getAttribute('data-admin-delete');
  if (editId) {
    var p = findProduct(editId);
    if (!p) return;
    $('editProductId').value = p.id;
    $('productName').value = p.name;
    $('productPrice').value = p.price;
    $('productCategory').value = p.cat;
    $('productImage').value = p.imageUrl || '';
    $('productDesc').value = p.desc || '';
    $('productFormTitle').textContent = 'Изменить товар';
    $('saveProduct').textContent = 'Сохранить изменения';
    $('cancelProductEdit').hidden = false;
    $('productName').focus();
  }
  if (deleteId && confirm('Удалить этот товар из каталога?')) {
    PRODUCTS = PRODUCTS.filter(function(p) { return p.id !== deleteId; });
    delete state.cart[deleteId];
    saveShopData();
    saveCart();
    renderAll();
    renderAdminProducts();
    toast('Товар удалён');
  }
});
$('exportData').addEventListener('click', function() {
  var data = JSON.stringify({ products:PRODUCTS, settings:{phone:WHATSAPP_NUMBER,address:SHOP_SETTINGS.address,hours:SHOP_SETTINGS.hours} }, null, 2);
  var blob = new Blob([data], {type:'application/json'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'lotos-backup.json'; a.click();
  URL.revokeObjectURL(url);
});
$('importData').addEventListener('change', function(e) {
  var file = e.target.files && e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function() {
    try {
      var data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.products) || !data.settings) throw new Error('bad format');
      PRODUCTS = data.products;
      WHATSAPP_NUMBER = String(data.settings.phone || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
      SHOP_SETTINGS.address = data.settings.address || '';
      SHOP_SETTINGS.hours = data.settings.hours || '';
      saveShopData(); refreshContacts(); renderAll(); renderAdminProducts();
      toast('Резервная копия загружена');
    } catch(err) { alert('Не удалось загрузить файл. Выберите резервную копию Lotos.'); }
    e.target.value = '';
  };
  reader.readAsText(file);
});
refreshContacts();
renderAll();
