/* ============================================================
   متجر درب التقنيات — منطق التطبيق
   ------------------------------------------------------------
   وضعان للعمل:
   1) الوضع التجريبي (Demo): بدون Supabase — البيانات محلية
   2) وضع Supabase: عند تعبئة SUPABASE_URL و SUPABASE_ANON_KEY
      في config.js — تسجيل دخول Google حقيقي + قاعدة بيانات
   ============================================================ */

const CONFIG = window.DARB_CONFIG || {};
const IS_DEMO = !CONFIG.SUPABASE_URL || String(CONFIG.SUPABASE_URL).includes('YOUR_');

let supabaseClient = null;
if (!IS_DEMO && window.supabase) {
  try {
    supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  } catch (e) {
    console.warn('تعذر تهيئة Supabase، التبديل للوضع التجريبي:', e);
  }
}
const DEMO = IS_DEMO || !supabaseClient;

/* ================= البيانات ================= */
const PRODUCTS = [
  { id: 'p1', name: 'حاسوب محمول HP Pavilion 15', category: 'computers', price: 2850, icon: '💻', badge: 'الأكثر مبيعاً', desc: 'Intel Core i5 · رام 16GB · SSD 512GB · شاشة 15.6 بوصة FHD' },
  { id: 'p2', name: 'حاسوب محمول Lenovo IdeaPad Slim 3', category: 'computers', price: 2200, icon: '💻', desc: 'AMD Ryzen 5 · رام 8GB · SSD 512GB · شاشة 15.6 بوصة FHD' },
  { id: 'p3', name: 'حاسوب مكتبي Dell OptiPlex 7010', category: 'computers', price: 3100, icon: '🖥️', badge: 'للأعمال', desc: 'Intel Core i5-12400 · رام 16GB · SSD 1TB' },
  { id: 'p4', name: 'حاسوب مكتبي HP ProDesk 400 G7', category: 'computers', price: 1650, icon: '🖥️', desc: 'Intel Core i3 · رام 8GB · SSD 256GB' },
  { id: 'p5', name: 'كاميرا IP خارجية 4K', category: 'cameras', price: 420, icon: '📷', badge: 'جديد', desc: 'دقة 4K · رؤية ليلية بالألوان · مقاومة للماء IP67' },
  { id: 'p6', name: 'كاميرا لاسلكية WiFi داخلية', category: 'cameras', price: 260, icon: '📹', desc: 'اتصال WiFi · تطبيق جوال · كشف حركة وتنبيه فوري' },
  { id: 'p7', name: 'نظام مراقبة 4 كاميرات + جهاز DVR', category: 'cameras', price: 1850, icon: '🎥', badge: 'عرض خاص', desc: '4 كاميرات 1080p · جهاز تسجيل 4 قنوات · هارد 1TB' },
  { id: 'p8', name: 'كاميرا PTZ متحركة 360°', category: 'cameras', price: 680, icon: '📷', desc: 'دوران 360° · تقريب بصري · تتبع تلقائي للحركة' },
  { id: 'p9', name: 'جهاز تسجيل NVR — 8 قنوات', category: 'cameras', price: 1150, icon: '💾', desc: 'تسجيل 8 قنوات IP · دعم حتى 4K · منفذ HDMI' },
];

const PART_CATEGORIES = [
  { key: 'cpu', label: 'المعالج', icon: '🧠', options: [
    { id: 'cpu1', name: 'Intel Core i5-12400F', price: 850 },
    { id: 'cpu2', name: 'Intel Core i7-13700F', price: 1450 },
    { id: 'cpu3', name: 'AMD Ryzen 5 7600', price: 1100 },
    { id: 'cpu4', name: 'AMD Ryzen 7 7800X3D', price: 1950 },
  ]},
  { key: 'motherboard', label: 'اللوحة الأم', icon: '🔌', options: [
    { id: 'mb1', name: 'B660M DDR4', price: 620 },
    { id: 'mb2', name: 'B760 Tomahawk DDR5', price: 890 },
    { id: 'mb3', name: 'X670E DDR5', price: 1350 },
  ]},
  { key: 'ram', label: 'الذاكرة (RAM)', icon: '💾', options: [
    { id: 'ram1', name: '16GB DDR4 3200MHz', price: 280 },
    { id: 'ram2', name: '32GB DDR4 3200MHz', price: 520 },
    { id: 'ram3', name: '32GB DDR5 6000MHz', price: 780 },
  ]},
  { key: 'gpu', label: 'كرت الشاشة', icon: '🎮', options: [
    { id: 'gpu1', name: 'RTX 3060 12GB', price: 1450 },
    { id: 'gpu2', name: 'RTX 4060 8GB', price: 1850 },
    { id: 'gpu3', name: 'RX 7700 XT 12GB', price: 2200 },
    { id: 'gpu4', name: 'RTX 4070 12GB', price: 2900 },
  ]},
  { key: 'storage', label: 'التخزين', icon: '🗄️', options: [
    { id: 'ssd1', name: 'SSD 500GB NVMe', price: 240 },
    { id: 'ssd2', name: 'SSD 1TB NVMe', price: 420 },
    { id: 'hdd1', name: 'HDD 2TB', price: 310 },
  ]},
  { key: 'psu', label: 'مزود الطاقة', icon: '⚡', options: [
    { id: 'psu1', name: '550W Bronze', price: 260 },
    { id: 'psu2', name: '650W Gold', price: 380 },
    { id: 'psu3', name: '750W Gold', price: 520 },
  ]},
  { key: 'case', label: 'الصندوق', icon: '📦', options: [
    { id: 'case1', name: 'صندوق زجاجي RGB', price: 290 },
    { id: 'case2', name: 'Mid-Tower أسود', price: 350 },
    { id: 'case3', name: 'Full-Tower فاخر', price: 550 },
  ]},
  { key: 'cooling', label: 'التبريد', icon: '❄️', options: [
    { id: 'cool1', name: 'تبريد هوائي', price: 120 },
    { id: 'cool2', name: 'تبريد مائي 240mm', price: 450 },
  ]},
];

const DEMO_ACCOUNTS = [
  { name: 'أحمد بنغازي', email: 'ahmed.benghazi@gmail.com' },
  { name: 'سارة العربي', email: 'sara.alibrahim@gmail.com' },
];

const STATUS_LABELS = {
  pending_deposit: 'بانتظار العربون',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};

/* ================= الحالة ================= */
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('تعذر الحفظ المحلي:', e); } },
};

let cart = store.get('darb_cart', []);
let currentUser = DEMO ? store.get('darb_user', null) : null;
let myReservations = DEMO ? store.get('darb_reservations', []) : [];
let receiptDataUrl = null;
let activeFilter = 'all';

/* ================= أدوات مساعدة ================= */
const el = (id) => document.getElementById(id);
const fmt = (n) => Number(n).toLocaleString('en-US') + ' د.ل';
const round2 = (n) => Math.round(n * 100) / 100;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = (name) => (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('');

let toastTimer;
function toast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ================= المتجر ================= */
function renderProducts() {
  const grid = el('productsGrid');
  const list = PRODUCTS.filter((p) => activeFilter === 'all' || p.category === activeFilter);
  grid.innerHTML = list.map((p) => `
    <article class="product-card">
      <div class="product-icon">${p.icon}${p.badge ? `<span class="badge">${p.badge}</span>` : ''}</div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-foot">
          <strong class="price">${fmt(p.price)}</strong>
          <button class="btn btn-primary btn-sm" onclick="addToCart('${p.id}')">أضف إلى السلة</button>
        </div>
      </div>
    </article>`).join('');
}

/* ================= تجميعة PC ================= */
function renderBuilder() {
  const wrap = el('builderParts');
  wrap.innerHTML = PART_CATEGORIES.map((cat) => `
    <div class="part-row">
      <label>${cat.icon} ${cat.label}</label>
      <select data-cat="${cat.key}">
        ${cat.options.map((o) => `<option value="${o.id}">${o.name} — ${fmt(o.price)}</option>`).join('')}
      </select>
    </div>`).join('');
  wrap.querySelectorAll('select').forEach((sel) => sel.addEventListener('change', updateBuildTotal));
  updateBuildTotal();
}

function getBuildSelection() {
  const sel = {};
  document.querySelectorAll('#builderParts select').forEach((s) => {
    const cat = PART_CATEGORIES.find((c) => c.key === s.dataset.cat);
    sel[cat.key] = cat.options.find((o) => o.id === s.value);
  });
  return sel;
}

function updateBuildTotal() {
  const sel = getBuildSelection();
  const total = Object.values(sel).reduce((a, o) => a + o.price, 0);
  el('buildTotal').textContent = fmt(total);
  el('buildSummaryList').innerHTML = Object.entries(sel).map(([k, o]) => {
    const cat = PART_CATEGORIES.find((c) => c.key === k);
    return `<li><span>${cat.label}: ${o.name}</span><strong>${fmt(o.price)}</strong></li>`;
  }).join('');
  return { sel, total };
}

function addBuildToCart() {
  const { sel, total } = updateBuildTotal();
  const details = Object.entries(sel).map(([k, o]) => PART_CATEGORIES.find((c) => c.key === k).label + ': ' + o.name);
  const key = 'build-' + Object.values(sel).map((o) => o.id).join('-');
  const found = cart.find((i) => i.key === key);
  if (found) found.qty++;
  else cart.push({ key, name: 'تجميعة PC مخصصة', price: total, qty: 1, icon: '🖥️', details });
  saveCart(); renderCart();
  toast('تمت إضافة التجميعة إلى السلة ✓');
  openCart();
}

/* ================= السلة ================= */
function saveCart() { store.set('darb_cart', cart); }
function cartTotal() { return cart.reduce((a, i) => a + i.price * i.qty, 0); }

function addToCart(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  const found = cart.find((i) => i.key === id);
  if (found) found.qty++;
  else cart.push({ key: id, name: p.name, price: p.price, qty: 1, icon: p.icon, details: [p.desc] });
  saveCart(); renderCart();
  toast('تمت الإضافة إلى السلة ✓');
}

function changeQty(key, delta) {
  const item = cart.find((i) => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.key !== key);
  saveCart(); renderCart();
}

function removeFromCart(key) {
  cart = cart.filter((i) => i.key !== key);
  saveCart(); renderCart();
}

function renderCart() {
  el('cartCount').textContent = cart.reduce((a, i) => a + i.qty, 0);
  const box = el('cartItems');
  if (!cart.length) {
    box.innerHTML = '<p class="empty">السلة فارغة 🛒</p>';
  } else {
    box.innerHTML = cart.map((i) => `
      <div class="cart-item">
        <span class="cart-item-icon">${i.icon}</span>
        <div class="cart-item-info">
          <strong>${esc(i.name)}</strong>
          <small>${fmt(i.price)}</small>
          ${i.details && i.details.length === 1 ? `<small>${esc(i.details[0])}</small>` : ''}
          ${i.details && i.details.length > 1 ? `<details><summary>تفاصيل القطع</summary><ul>${i.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>` : ''}
        </div>
        <div class="qty">
          <button onclick="changeQty('${i.key}',-1)" aria-label="إنقاص">−</button>
          <span>${i.qty}</span>
          <button onclick="changeQty('${i.key}',1)" aria-label="زيادة">+</button>
        </div>
        <button class="remove" onclick="removeFromCart('${i.key}')" aria-label="حذف">✕</button>
      </div>`).join('');
  }
  el('cartTotal').textContent = fmt(cartTotal());
}

function openCart() { el('cartDrawer').classList.add('open'); el('overlay').classList.add('show'); }
function closeCart() { el('cartDrawer').classList.remove('open'); el('overlay').classList.remove('show'); }

/* ================= النوافذ ================= */
function openModal(id) { el(id).classList.add('open'); el('overlay').classList.add('show'); }
function closeModal(id) {
  el(id).classList.remove('open');
  if (!el('cartDrawer').classList.contains('open')) el('overlay').classList.remove('show');
}

/* ================= تسجيل الدخول ================= */
function renderAuthArea() {
  const area = el('authArea');
  if (currentUser) {
    area.innerHTML = `
      <div class="user-chip">
        <span class="avatar">${esc(initials(currentUser.full_name))}</span>
        <span class="user-name">${esc(currentUser.full_name)}</span>
        <button class="btn btn-ghost btn-sm" onclick="logout()">خروج</button>
      </div>`;
  } else {
    area.innerHTML = `<button class="btn btn-light btn-sm" onclick="openAuth()">دخول عبر Google</button>`;
  }
}

async function loginGoogle() {
  if (DEMO) { openAuth(); return; }
  const { error } = await supabaseClient.auth.signInWithOAuth({ provider: 'google' });
  if (error) toast('تعذر الدخول: ' + error.message);
}

const GOOGLE_G = `<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5.1L1.3 17.2C3.3 21.2 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.9z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.9c.9-2.9 3.6-5 6.8-5z"/></svg>`;

function openAuth() {
  const body = el('authModalBody');
  if (DEMO) {
    body.innerHTML = `
      <p class="auth-note">اختر حساب Google للمتابعة إلى درب التقنيات <span class="demo-tag">وضع تجريبي</span></p>
      <div class="google-accounts">
        ${DEMO_ACCOUNTS.map((a) => `
          <button class="google-account" onclick="demoGoogleLogin('${a.email}')">
            <span class="avatar">${esc(initials(a.name))}</span>
            <span><strong>${esc(a.name)}</strong><small dir="ltr">${esc(a.email)}</small></span>
          </button>`).join('')}
      </div>
      <div class="auth-divider">أو</div>
      <form id="customAccountForm">
        <label>الاسم الكامل<input id="demoName" required placeholder="اسمك"></label>
        <label>البريد الإلكتروني<input id="demoEmail" type="email" required placeholder="name@gmail.com" dir="ltr"></label>
        <button class="btn btn-primary btn-block" type="submit">متابعة</button>
      </form>`;
    el('customAccountForm').addEventListener('submit', (e) => {
      e.preventDefault();
      demoGoogleLogin(el('demoEmail').value.trim(), el('demoName').value.trim());
    });
  } else {
    body.innerHTML = `
      <p class="auth-note">تسجيل الدخول متاح عبر حسابات Google فقط — بدون كلمات مرور.</p>
      <button class="btn btn-google btn-block" onclick="loginGoogle()">${GOOGLE_G} المتابعة عبر Google</button>`;
  }
  openModal('authModal');
}

function demoGoogleLogin(email, name) {
  const acc = DEMO_ACCOUNTS.find((a) => a.email === email);
  const user = {
    id: 'demo-' + email,
    full_name: name || (acc ? acc.name : email.split('@')[0]),
    email,
    avatar_url: null,
  };
  currentUser = user;
  store.set('darb_user', user);
  seedDemoReservationsIfNeeded(user.id);
  closeModal('authModal');
  renderAuthArea(); renderReservations();
  toast('مرحباً ' + user.full_name + ' 👋');
}

function logout() {
  if (!DEMO && supabaseClient) supabaseClient.auth.signOut();
  currentUser = null;
  store.set('darb_user', null);
  renderAuthArea(); renderReservations();
  toast('تم تسجيل الخروج');
}

/* ================= الحجوزات ================= */
function renderReservations() {
  const box = el('reservationsList');
  if (!currentUser) {
    box.innerHTML = `
      <div class="empty-box">
        <p>سجّل الدخول عبر Google لعرض حجوزاتك ومتابعتها.</p>
        <button class="btn btn-primary" onclick="openAuth()">دخول عبر Google</button>
      </div>`;
    return;
  }
  const list = myReservations
    .filter((r) => r.user_id === currentUser.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (!list.length) {
    box.innerHTML = `<div class="empty-box"><p>لا توجد حجوزات بعد — ابدأ بالتسوق من المتجر 🛍️</p></div>`;
    return;
  }
  box.innerHTML = list.map((r) => `
    <article class="reservation-card">
      <div class="res-head">
        <strong>طلب ${esc(r.order_number)}</strong>
        <span class="status status-${r.status}">${STATUS_LABELS[r.status] || r.status}</span>
      </div>
      <ul class="res-items">
        ${(r.items || []).map((i) => `<li>${i.icon || '•'} ${esc(i.name)} × ${i.qty} — ${fmt(i.price * i.qty)}</li>`).join('')}
      </ul>
      <div class="res-meta">
        <span>الإجمالي: <strong>${fmt(r.total_amount)}</strong></span>
        <span>العربون (20%): <strong>${fmt(r.deposit_amount)}</strong></span>
        <span>المتبقي: <strong>${fmt(r.total_amount - r.deposit_amount)}</strong></span>
        <span>التاريخ: ${new Date(r.created_at).toLocaleDateString('ar-LY')}</span>
      </div>
      ${r.receipt_url ? `<a class="receipt-link" href="${r.receipt_url}" target="_blank" rel="noopener">🧾 عرض إيصال التحويل المصرفي</a>` : ''}
    </article>`).join('');
}

function seedDemoReservationsIfNeeded(userId) {
  if (myReservations.some((r) => r.user_id === userId)) return;
  const now = Date.now();
  myReservations.push(
    {
      order_number: 'DRB-DEMO001', user_id: userId,
      customer_name: currentUser.full_name, customer_phone: '0912345678',
      items: [
        { name: 'كاميرا IP خارجية 4K', price: 420, qty: 2, icon: '📷', details: [] },
        { name: 'جهاز تسجيل NVR — 8 قنوات', price: 1150, qty: 1, icon: '💾', details: [] },
      ],
      total_amount: 1990, deposit_amount: 398, receipt_url: null,
      status: 'confirmed', created_at: new Date(now - 86400000 * 2).toISOString(),
    },
    {
      order_number: 'DRB-DEMO002', user_id: userId,
      customer_name: currentUser.full_name, customer_phone: '0912345678',
      items: [
        { name: 'تجميعة PC مخصصة', price: 3420, qty: 1, icon: '🖥️', details: ['المعالج: Intel Core i5-12400F', 'كرت الشاشة: RTX 4060 8GB'] },
      ],
      total_amount: 3420, deposit_amount: 684, receipt_url: null,
      status: 'pending_deposit', created_at: new Date(now - 3600000 * 5).toISOString(),
    }
  );
  store.set('darb_reservations', myReservations);
}

/* ================= إتمام الحجز ================= */
function openCheckout() {
  if (!cart.length) { toast('السلة فارغة — أضف منتجات أولاً 🛒'); return; }
  if (!currentUser) {
    closeCart(); openAuth();
    toast('سجّل الدخول أولاً عبر Google');
    return;
  }
  const total = cartTotal();
  const deposit = round2(total * 0.2);
  el('checkoutSummary').innerHTML = `
    <ul>${cart.map((i) => `<li><span>${i.icon} ${esc(i.name)} × ${i.qty}</span><strong>${fmt(i.price * i.qty)}</strong></li>`).join('')}</ul>
    <div class="cs-row"><span>إجمالي القطع</span><strong>${fmt(total)}</strong></div>
    <div class="cs-row highlight"><span>العربون المطلوب (20%)</span><strong>${fmt(deposit)}</strong></div>
    <div class="cs-row"><span>المتبقي عند الاستلام</span><strong>${fmt(total - deposit)}</strong></div>`;
  el('customerName').value = currentUser.full_name || '';
  receiptDataUrl = null;
  el('receiptInput').value = '';
  el('receiptPreview').hidden = true;
  el('uploadHint').textContent = '📎 أرفق صورة إيصال التحويل المصرفي (العربون 20%)';
  closeCart();
  openModal('checkoutModal');
}

function handleReceiptFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      // ضغط الصورة قبل الحفظ حتى لا يتجاوز حجم التخزين المحلي
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 1000 / img.width);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      receiptDataUrl = canvas.toDataURL('image/jpeg', 0.82);
      const prev = el('receiptPreview');
      prev.src = receiptDataUrl;
      prev.hidden = false;
      el('uploadHint').textContent = '✓ تم إرفاق الإيصال — اضغط للاستبدال';
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

async function submitReservation(e) {
  e.preventDefault();
  if (!receiptDataUrl) { toast('أرفق صورة إيصال التحويل المصرفي أولاً 🧾'); return; }

  const total = cartTotal();
  const reservation = {
    order_number: 'DRB-' + Date.now().toString(36).toUpperCase(),
    user_id: currentUser.id,
    customer_name: el('customerName').value.trim(),
    customer_phone: el('customerPhone').value.trim(),
    items: cart.map((i) => ({ name: i.name, price: i.price, qty: i.qty, icon: i.icon, details: i.details || [] })),
    total_amount: total,
    deposit_amount: round2(total * 0.2),
    receipt_url: receiptDataUrl,
    status: 'pending_deposit',
    created_at: new Date().toISOString(),
  };

  if (DEMO) {
    myReservations.push(reservation);
    store.set('darb_reservations', myReservations);
  } else {
    // وضع Supabase: رفع الإيصال ثم إدراج الحجز
    let receiptUrl = null;
    try {
      const blob = await (await fetch(receiptDataUrl)).blob();
      const path = `${currentUser.id}/${reservation.order_number}.jpg`;
      const { error: upErr } = await supabaseClient.storage.from('receipts').upload(path, blob, { upsert: true });
      if (!upErr) receiptUrl = supabaseClient.storage.from('receipts').getPublicUrl(path).data.publicUrl;
    } catch (err) { console.warn('تعذر رفع الإيصال:', err); }
    reservation.receipt_url = receiptUrl;

    const { error } = await supabaseClient.from('reservations').insert({
      order_number: reservation.order_number,
      user_id: reservation.user_id,
      customer_name: reservation.customer_name,
      customer_phone: reservation.customer_phone,
      items: reservation.items,
      total_amount: reservation.total_amount,
      deposit_amount: reservation.deposit_amount,
      receipt_url: reservation.receipt_url,
      status: reservation.status,
    });
    if (error) { toast('تعذر حفظ الحجز: ' + error.message); return; }
    myReservations.push(reservation);
  }

  cart = []; saveCart(); renderCart();
  closeModal('checkoutModal');
  renderReservations();
  toast('تم إنشاء الحجز ' + reservation.order_number + ' ✓');
  document.getElementById('reservations').scrollIntoView({ behavior: 'smooth' });
}

/* ================= مزامنة Supabase (الوضع الحقيقي) ================= */
async function syncSupabaseUser(u) {
  currentUser = {
    id: u.id,
    full_name: u.user_metadata?.full_name || u.email,
    email: u.email,
    avatar_url: u.user_metadata?.avatar_url || null,
  };
  const { data } = await supabaseClient.from('reservations').select('*').eq('user_id', u.id).order('created_at', { ascending: false });
  if (data) myReservations = data;
  renderAuthArea(); renderReservations();
}

/* ================= التهيئة ================= */
function init() {
  renderProducts();
  renderBuilder();
  renderCart();
  renderAuthArea();
  renderReservations();

  el('categoryTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderProducts();
  });

  el('cartBtn').addEventListener('click', openCart);
  el('closeCartBtn').addEventListener('click', closeCart);
  el('overlay').addEventListener('click', closeCart);
  el('checkoutBtn').addEventListener('click', openCheckout);
  el('addBuildBtn').addEventListener('click', addBuildToCart);
  el('checkoutForm').addEventListener('submit', submitReservation);
  el('receiptInput').addEventListener('change', (e) => handleReceiptFile(e.target.files[0]));
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));

  if (DEMO) {
    el('demoNote').textContent = 'وضع تجريبي: البيانات تُحفظ محلياً في المتصفح — لتفعيل Supabase املأ config.js';
  } else if (supabaseClient) {
    supabaseClient.auth.getSession().then(({ data }) => { if (data.session) syncSupabaseUser(data.session.user); });
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (session) syncSupabaseUser(session.user);
      else { currentUser = null; renderAuthArea(); renderReservations(); }
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
