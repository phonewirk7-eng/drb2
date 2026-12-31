/* ============================================================
   متجر درب تقنية — منطق التطبيق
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

/* ================= رسومات المخططات (SVG خطية) ================= */
const ART_PATHS = {
  laptop: '<rect x="30" y="13" width="60" height="43" rx="3"/><path d="M38 21h44v27H38z"/><path d="M20 64h80l8 12H12z"/><path d="M52 70h16"/>',
  desktop: '<rect x="12" y="15" width="56" height="41" rx="3"/><path d="M21 24h38v23H21z"/><path d="M40 56v9M28 71h24"/><rect x="80" y="13" width="27" height="62" rx="3"/><circle cx="93.5" cy="26" r="3.2"/><path d="M87 40h13M87 49h13M87 58h9"/>',
  bullet: '<rect x="14" y="30" width="54" height="27" rx="8"/><circle cx="70" cy="43.5" r="12.5"/><circle cx="70" cy="43.5" r="5"/><path d="M34 57v13M22 76h34M22 70l-4 6M34 70v6M46 70l4 6"/><path d="M92 33a15 15 0 0 1 0 21M100 27a23 23 0 0 1 0 33"/>',
  dome: '<path d="M56 14v10"/><path d="M40 14h32"/><path d="M28 56a28 28 0 0 1 56 0"/><rect x="20" y="56" width="72" height="11" rx="3"/><circle cx="56" cy="51" r="8"/><path d="M20 77h72"/>',
  ptz: '<path d="M16 18h36"/><path d="M52 18v12"/><circle cx="56" cy="48" r="19"/><circle cx="56" cy="48" r="7.5"/><rect x="40" y="65" width="32" height="8" rx="2"/><path d="M86 34a15 15 0 0 1 0 28M95 28a23 23 0 0 1 0 40"/>',
  recorder: '<rect x="15" y="27" width="90" height="42" rx="4"/><circle cx="29" cy="48" r="5.5"/><path d="M45 39h48M45 49h30M45 59h40"/><path d="M25 69v7M95 69v7"/>',
  kit: '<rect x="14" y="15" width="32" height="17" rx="6"/><circle cx="48" cy="23.5" r="6.5"/><rect x="74" y="15" width="32" height="17" rx="6"/><circle cx="72" cy="23.5" r="6.5"/><rect x="22" y="50" width="76" height="28" rx="3"/><path d="M32 60h40M32 69h26"/><circle cx="90" cy="64" r="3"/>',
  screen: '<rect x="10" y="16" width="100" height="58" rx="4"/><path d="M24 62l18-18 12 12 16-20 26 26" opacity=".6"/><path d="M48 74v8M32 84h56"/>',
  gamepad: '<rect x="14" y="30" width="92" height="42" rx="21"/><path d="M34 44v14M27 51h14"/><circle cx="84" cy="46" r="3.4"/><circle cx="93" cy="56" r="3.4"/>',
  disc: '<circle cx="60" cy="45" r="30"/><circle cx="60" cy="45" r="9"/><path d="M40 26a30 30 0 0 1 16-9"/>',
  apps: '<rect x="24" y="14" width="28" height="28" rx="6"/><rect x="64" y="14" width="28" height="28" rx="6"/><rect x="24" y="52" width="28" height="28" rx="6"/><rect x="64" y="52" width="28" height="28" rx="6"/>',
  shield: '<path d="M60 12l30 10v24c0 18-12 30-30 38C42 76 30 64 30 46V22z"/><path d="M46 46l10 10 18-20"/>',
  code: '<rect x="16" y="20" width="88" height="52" rx="6"/><path d="M44 36l-14 10 14 10M76 36l14 10-14 10M66 32l-12 28"/>',
  sub: '<path d="M24 66l8-34 16 18 12-24 12 24 16-18 8 34z"/><path d="M24 78h72"/>',
};
const PART_PATHS = {
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.2" y="10.2" width="3.6" height="3.6"/><path d="M9.5 7V3.8M14.5 7V3.8M9.5 20.2V17M14.5 20.2V17M7 9.5H3.8M7 14.5H3.8M20.2 9.5H17M20.2 14.5H17"/>',
  board: '<rect x="3.5" y="4" width="17" height="16" rx="1"/><path d="M7 8.5h6M7 12h10M7 15.5h4"/><circle cx="17" cy="8.5" r="1.4"/>',
  ram: '<rect x="3" y="8.5" width="18" height="7.5"/><path d="M6 16v2.6M10 16v2.6M14 16v2.6M18 16v2.6"/><path d="M6.5 12.2h3.4M12.5 12.2h3.4"/>',
  gpu: '<rect x="3" y="8" width="18" height="8.5" rx="1"/><circle cx="9" cy="12.2" r="2.6"/><path d="M15 10.4h4M15 14h4M6.5 16.5v2M10 16.5v2"/>',
  ssd: '<rect x="4" y="6.5" width="16" height="10.5" rx="1"/><path d="M7.5 11.8h8"/><path d="M7 17v2.4M11 17v2.4M15 17v2.4"/>',
  psu: '<rect x="4" y="5.5" width="16" height="13" rx="1"/><path d="M13.2 8l-2.8 3.8h2.9L10.6 16"/>',
  case: '<rect x="7" y="3" width="10.5" height="18" rx="1"/><rect x="10" y="5.8" width="4.5" height="5.5"/><circle cx="12.2" cy="16.8" r="1.7"/>',
  cooling: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="1.9"/><path d="M12 10.2c.2-2.6 1.8-4.4 4.2-4.8M13.8 12c2.6-.2 4.4 1.8 4.8 4.2M12 13.8c-.2 2.6-1.8 4.4-4.2 4.8M10.2 12c-2.6.2-4.4-1.8-4.8-4.2"/>',
};
const PLUS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

function artSvg(key) {
  return `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART_PATHS[key] || ART_PATHS.laptop}</svg>`;
}
function partSvg(key) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PART_PATHS[key] || ''}</svg>`;
}
function svgIcon(key) {
  if (ART_PATHS[key]) return artSvg(key);
  if (PART_PATHS[key]) return partSvg(key);
  return `<span>${esc(key || '•')}</span>`; // توافق مع سلة قديمة مخزنة بإيموجي
}

/* ================= البيانات ================= */
const PRODUCTS = [
  { id: 'p1', name: 'حاسوب محمول HP Pavilion 15', group: 'device', cond: 'new', type: 'laptop', price: 2850, art: 'laptop', badge: 'الأكثر مبيعاً', desc: 'Intel Core i5 · رام 16GB · SSD 512GB · شاشة 15.6 بوصة FHD' },
  { id: 'p2', name: 'حاسوب محمول Lenovo IdeaPad Slim 3', group: 'device', cond: 'new', type: 'laptop', price: 2200, art: 'laptop', desc: 'AMD Ryzen 5 · رام 8GB · SSD 512GB · شاشة 15.6 بوصة FHD' },
  { id: 'p3', name: 'حاسوب مكتبي Dell OptiPlex 7010', group: 'device', cond: 'new', type: 'ready', price: 3100, art: 'desktop', badge: 'للأعمال', desc: 'Intel Core i5-12400 · رام 16GB · SSD 1TB — جاهز للشغل' },
  { id: 'p4', name: 'حاسوب مكتبي HP ProDesk 400 G7', group: 'device', cond: 'new', type: 'ready', price: 1650, art: 'desktop', desc: 'Intel Core i3 · رام 8GB · SSD 256GB — اختيار اقتصادي ذكي' },
  { id: 'p5', name: 'كاميرا IP خارجية 4K', group: 'security', cond: 'new', type: 'cam', price: 420, art: 'bullet', badge: 'جديد', desc: 'دقة 4K · رؤية ليلية بالألوان · مقاومة للماء IP67' },
  { id: 'p6', name: 'كاميرا لاسلكية WiFi داخلية', group: 'security', cond: 'new', type: 'cam', price: 260, art: 'dome', desc: 'اتصال WiFi · تطبيق جوال · كشف حركة وتنبيه فوري' },
  { id: 'p7', name: 'نظام مراقبة 4 كاميرات + جهاز DVR', group: 'security', cond: 'new', type: 'kit', price: 1850, art: 'kit', badge: 'عرض خاص', desc: '4 كاميرات 1080p · جهاز تسجيل 4 قنوات · هارد 1TB' },
  { id: 'p8', name: 'كاميرا PTZ متحركة 360°', group: 'security', cond: 'new', type: 'cam', price: 680, art: 'ptz', desc: 'دوران 360° · تقريب بصري · تتبع تلقائي للحركة' },
  { id: 'p9', name: 'جهاز تسجيل NVR — 8 قنوات', group: 'security', cond: 'new', type: 'rec', price: 1150, art: 'recorder', desc: 'تسجيل 8 قنوات IP · دعم حتى 4K · منفذ HDMI' },
  { id: 'p10', name: 'بلايستيشن 5 سليم — جديدة', group: 'device', cond: 'new', type: 'console', price: 2850, art: 'gamepad', badge: 'الأحدث', desc: 'ذاكرة 1TB · قارئ أقراص · يد تحكم لاسلكية · ضمان سنة' },
  { id: 'p11', name: 'إكس بوكس سيريس إكس — جديدة', group: 'device', cond: 'new', type: 'console', price: 2650, art: 'gamepad', desc: 'ذاكرة 1TB · أداء 4K حقيقي · يد تحكم لاسلكية' },
  { id: 'p12', name: 'بلايستيشن 4 برو — مستعملة', group: 'device', cond: 'used', type: 'console', price: 1150, art: 'gamepad', desc: 'حالة ممتازة · يد تحكم + لعبتين · مفحوصة بالكامل' },
  { id: 'p13', name: 'بلايستيشن 5 — مستعملة', group: 'device', cond: 'used', type: 'console', price: 2100, art: 'gamepad', desc: 'نسخة أقراص · حالة ممتازة · يد تحكم أصلية · ضمان فحص' },
  { id: 'p14', name: 'شاشة منحنية 27 بوصة — 165Hz', group: 'device', cond: 'new', type: 'screen', price: 950, art: 'screen', badge: '165Hz', desc: '27 بوصة QHD · معدل تحديث 165Hz · انحناء 1500R' },
  { id: 'p15', name: 'شاشة 24 بوصة FHD', group: 'device', cond: 'new', type: 'screen', price: 520, art: 'screen', desc: '24 بوصة · لوحة IPS · منفذ HDMI وDisplayPort' },
  { id: 'p16', name: 'شاشة 24 بوصة — مستعملة', group: 'device', cond: 'used', type: 'screen', price: 280, art: 'screen', desc: 'مستعملة بحالة جيدة جداً · ضمان تشغيل شهر' },
  { id: 'p17', name: 'تجميعة ألعاب جاهزة RTX 4060', group: 'device', cond: 'new', type: 'ready', price: 4200, art: 'desktop', badge: 'جاهزة للتشغيل', desc: 'Ryzen 5 · كرت RTX 4060 · رام 16GB · SSD 1TB' },
  { id: 'p18', name: 'تجميعة مستعملة للطلاب', group: 'device', cond: 'used', type: 'ready', price: 1450, art: 'desktop', desc: 'Core i5 · رام 8GB · SSD 256GB · للدراسة والألعاب الخفيفة' },
];

const OFFERS = [
  { id: 'p10', pct: 20, cat: 'season' },
  { id: 'p14', pct: 15, cat: 'season' },
  { id: 'p5', pct: 20, cat: 'season' },
  { id: 'p17', pct: 10, cat: 'occasion' },
  { id: 'p7', pct: 25, cat: 'occasion' },
];

const GAMES_APPS = [
  { id: 'g1', name: 'لعبة FC 26 — بلايستيشن 5', platform: 'console', price: 290, art: 'gamepad', badge: 'الأكثر طلباً', desc: 'الإصدار الكامل على قرص · تعليق عربي' },
  { id: 'g2', name: 'لعبة GTA VI — طلب مسبق', platform: 'console', price: 350, art: 'disc', badge: 'طلب مسبق', desc: 'يوصلك عند الإصدار · نسخة قرص كاملة' },
  { id: 'g3', name: 'اشتراك PlayStation Plus — 12 شهر', platform: 'console', price: 180, art: 'sub', desc: 'حساب رسمي · تفعيل فوري على حسابك' },
  { id: 'g7', name: 'اشتراك Game Pass Ultimate — 3 شهور', platform: 'console', price: 120, art: 'apps', desc: 'مكتبة ألعاب كاملة · تفعيل فوري على حسابك' },
  { id: 'g4', name: 'مايكروسوفت أوفيس 2024', platform: 'pc', price: 420, art: 'apps', badge: 'ترخيص دائم', desc: 'Word وExcel وPowerPoint · تثبيت عن بُعد' },
  { id: 'g5', name: 'ويندوز 11 برو — ترخيص أصلي', platform: 'pc', price: 480, art: 'code', desc: 'مفتاح رسمي · تفعيل مدى الحياة' },
  { id: 'g6', name: 'مضاد فيروسات Kaspersky — سنة', platform: 'pc', price: 140, art: 'shield', desc: 'جهاز واحد · حماية كاملة وتحديثات' },
  { id: 'g8', name: 'لعبة Elden Ring — PC', platform: 'pc', price: 230, art: 'disc', badge: 'جديد', desc: 'نسخة رقمية أصلية للكمبيوتر · مفتاح تفعيل فوري' },
];

const PART_CATEGORIES = [
  { key: 'cpu', label: 'المعالج', icon: 'cpu', options: [
    { id: 'cpu1', name: 'Intel Core i5-12400F', price: 850 },
    { id: 'cpu2', name: 'Intel Core i7-13700F', price: 1450 },
    { id: 'cpu3', name: 'AMD Ryzen 5 7600', price: 1100 },
    { id: 'cpu4', name: 'AMD Ryzen 7 7800X3D', price: 1950 },
  ]},
  { key: 'motherboard', label: 'اللوحة الأم', icon: 'board', options: [
    { id: 'mb1', name: 'B660M DDR4', price: 620 },
    { id: 'mb2', name: 'B760 Tomahawk DDR5', price: 890 },
    { id: 'mb3', name: 'X670E DDR5', price: 1350 },
  ]},
  { key: 'ram', label: 'الذاكرة (RAM)', icon: 'ram', options: [
    { id: 'ram1', name: '16GB DDR4 3200MHz', price: 280 },
    { id: 'ram2', name: '32GB DDR4 3200MHz', price: 520 },
    { id: 'ram3', name: '32GB DDR5 6000MHz', price: 780 },
  ]},
  { key: 'gpu', label: 'كرت الشاشة', icon: 'gpu', options: [
    { id: 'gpu1', name: 'RTX 3060 12GB', price: 1450 },
    { id: 'gpu2', name: 'RTX 4060 8GB', price: 1850 },
    { id: 'gpu3', name: 'RX 7700 XT 12GB', price: 2200 },
    { id: 'gpu4', name: 'RTX 4070 12GB', price: 2900 },
  ]},
  { key: 'storage', label: 'التخزين', icon: 'ssd', options: [
    { id: 'ssd1', name: 'SSD 500GB NVMe', price: 240 },
    { id: 'ssd2', name: 'SSD 1TB NVMe', price: 420 },
    { id: 'hdd1', name: 'HDD 2TB', price: 310 },
  ]},
  { key: 'psu', label: 'مزود الطاقة', icon: 'psu', options: [
    { id: 'psu1', name: '550W Bronze', price: 260 },
    { id: 'psu2', name: '650W Gold', price: 380 },
    { id: 'psu3', name: '750W Gold', price: 520 },
  ]},
  { key: 'case', label: 'الصندوق', icon: 'case', options: [
    { id: 'case1', name: 'صندوق زجاجي RGB', price: 290 },
    { id: 'case2', name: 'Mid-Tower أسود', price: 350 },
    { id: 'case3', name: 'Full-Tower فاخر', price: 550 },
  ]},
  { key: 'cooling', label: 'التبريد', icon: 'cooling', options: [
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

const MARQUEE_ITEMS = ['تجميعات PC مخصصة', 'كاميرات مراقبة 4K', 'تركيب وتشغيل في الموقع', 'صيانة وترقية الأجهزة', 'ضمان معتمد', 'توصيل لباب الحوش', 'عربون 20% فقط'];

/* ================= الحالة ================= */
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('تعذر الحفظ المحلي:', e); } },
};

let cart = store.get('darb_cart', []);
let currentUser = DEMO ? store.get('darb_user', null) : null;
let myReservations = DEMO ? store.get('darb_reservations', []) : [];
let receiptDataUrl = null;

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
const STORE_GROUPS = [
  { key: 'device', label: 'أجهزة' },
  { key: 'parts', label: 'قطع التجميعات' },
  { key: 'security', label: 'أنظمة الحماية' },
];
const DEVICE_CONDS = [
  { key: 'all', label: 'الكل' },
  { key: 'new', label: 'جديد' },
  { key: 'used', label: 'مستعمل' },
];
const DEVICE_TYPES = [
  { key: 'all', label: 'الكل' },
  { key: 'console', label: 'كونسول' },
  { key: 'ready', label: 'تجميعات جاهزة' },
  { key: 'screen', label: 'شاشات' },
  { key: 'laptop', label: 'حواسيب محمولة' },
];
const SECURITY_TYPES = [
  { key: 'all', label: 'الكل' },
  { key: 'cam', label: 'كاميرات مراقبة' },
  { key: 'rec', label: 'أجهزة تسجيل' },
  { key: 'kit', label: 'أطقم كاملة' },
];

let storeGroup = 'device';
let storeCond = 'all';
let storeType = 'all';
let offersCat = 'all';
let gamesPlatform = 'all';
let storeSearch = '';
let storeSort = 'def';

function cardHtml(o) {
  return `
    <article class="product-card" style="--d:${o.delay || 0}s">
      <div class="pc-art">
        ${o.art}
        ${o.badge ? `<span class="pc-badge">${esc(o.badge)}</span>` : ''}
        ${o.tag ? `<span class="pc-tag">${esc(o.tag)}</span>` : ''}
        <span class="pc-sku">${esc(o.sku)}</span>
      </div>
      <div class="pc-body">
        <h3>${esc(o.name)}</h3>
        <p class="pc-desc">${esc(o.desc)}</p>
        <div class="pc-foot">
          <strong class="price">${o.priceHtml}</strong>
          <button class="add-btn btn-primary" onclick="${o.action}">${PLUS_SVG} أضف للسلة</button>
        </div>
      </div>
    </article>`;
}

function tabsHtml(items, current, dataAttr, fn) {
  return items.map((it) => `<button class="tab${it.key === current ? ' active' : ''}" data-${dataAttr}="${it.key}" onclick="${fn}('${it.key}')">${it.label}</button>`).join('');
}

function renderStoreTabs() {
  el('groupTabs').innerHTML = tabsHtml(STORE_GROUPS, storeGroup, 'group', 'setStoreGroup');
  const condBox = el('condTabs');
  const typeBox = el('typeTabs');
  if (storeGroup === 'device') {
    condBox.style.display = '';
    condBox.innerHTML = tabsHtml(DEVICE_CONDS, storeCond, 'cond', 'setStoreCond');
    typeBox.innerHTML = tabsHtml(DEVICE_TYPES, storeType, 'type', 'setStoreType');
  } else if (storeGroup === 'security') {
    condBox.style.display = 'none';
    condBox.innerHTML = '';
    typeBox.innerHTML = tabsHtml(SECURITY_TYPES, storeType, 'type', 'setStoreType');
  } else {
    condBox.style.display = 'none';
    condBox.innerHTML = '';
    const cats = [{ key: 'all', label: 'الكل' }].concat(PART_CATEGORIES.map((c) => ({ key: c.key, label: c.label })));
    typeBox.innerHTML = tabsHtml(cats, storeType, 'type', 'setStoreType');
  }
}

function setStoreGroup(g) { storeGroup = g; storeCond = 'all'; storeType = 'all'; renderProducts(); }
function setStoreCond(c) { storeCond = c; renderProducts(); }
function setStoreType(t) { storeType = t; renderProducts(); }
function setStoreSearch(v) { storeSearch = v; renderProducts(); }
function setStoreSort(v) { storeSort = v; renderProducts(); }

function goStore(group, cond, type) {
  const g = group || 'device';
  const c = cond || 'all';
  const t = type || 'all';
  if (el('store')) {
    storeGroup = g; storeCond = c; storeType = t;
    storeSearch = ''; storeSort = 'def';
    const si = el('storeSearch'); if (si) si.value = '';
    const ss = el('storeSort'); if (ss) ss.value = 'def';
    renderProducts();
    const sec = el('store');
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth' });
  } else {
    window.location.href = 'store.html?group=' + encodeURIComponent(g) + '&cond=' + encodeURIComponent(c) + '&type=' + encodeURIComponent(t);
  }
}

function renderProducts() {
  const grid = el('productsGrid');
  if (!grid) return;
  renderStoreTabs();
  const q = storeSearch.trim();
  let html = '';
  let count = 0;
  if (storeGroup === 'parts') {
    let items = [];
    PART_CATEGORIES.forEach((cat) => {
      if (storeType !== 'all' && cat.key !== storeType) return;
      cat.options.forEach((o) => items.push({ cat, o }));
    });
    if (q) items = items.filter((it) => (it.o.name + ' ' + it.cat.label).includes(q));
    if (storeSort === 'low') items.sort((a, b) => a.o.price - b.o.price);
    if (storeSort === 'high') items.sort((a, b) => b.o.price - a.o.price);
    if (storeSort === 'name') items.sort((a, b) => a.o.name.localeCompare(b.o.name, 'ar'));
    count = items.length;
    html = items.map((it, i) => cardHtml({
      art: partSvg(it.cat.icon), badge: it.cat.label, sku: it.o.id.toUpperCase(),
      name: it.o.name, desc: it.cat.label + ' أصلية · بضمان الفرع',
      priceHtml: fmt(it.o.price), delay: (i % 4) * 0.07,
      action: `addPartToCart('${it.cat.key}','${it.o.id}')`,
    })).join('');
    if (!count) html = '<p class="empty-note">لا توجد قطع مطابقة لبحثك — جرّب كلمة أخرى.</p>';
  } else {
    let list = PRODUCTS.filter((p) =>
      p.group === storeGroup &&
      (storeGroup !== 'device' || storeCond === 'all' || p.cond === storeCond) &&
      (storeType === 'all' || p.type === storeType));
    if (q) list = list.filter((p) => (p.name + ' ' + p.desc).includes(q));
    if (storeSort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (storeSort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (storeSort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    count = list.length;
    html = list.map((p, i) => cardHtml({
      art: artSvg(p.art),
      badge: p.cond === 'used' ? 'مستعمل' : p.badge,
      sku: 'DT-' + (101 + PRODUCTS.findIndex((x) => x.id === p.id)),
      name: p.name, desc: p.desc, priceHtml: fmt(p.price), delay: (i % 4) * 0.07,
      action: `addToCart('${p.id}')`,
    })).join('');
    if (!count) html = '<p class="empty-note">' + (q ? 'لا نتائج مطابقة لـ«' + esc(q) + '» — جرّب كلمة أخرى.' : 'لا توجد منتجات مصنفة هنا حالياً — كلمنا ونجيبوهالك من الفرع.') + '</p>';
  }
  grid.innerHTML = html;
  const rc = el('resultCount');
  if (rc) rc.textContent = 'يظهر ' + count + (storeGroup === 'parts' ? ' قطعة' : ' منتج');
}
function addPartToCart(catKey, optId) {
  const cat = PART_CATEGORIES.find((c) => c.key === catKey);
  const o = cat && cat.options.find((x) => x.id === optId);
  if (!o) return;
  addCartItem('part-' + o.id, o.name, o.price, cat.icon, [cat.label + ' أصلية · بضمان الفرع']);
}

/* ================= العروض وألعاب وبرامج ================= */
function offerPrice(p, pct) { return Math.round((p.price * (1 - pct / 100)) / 5) * 5; }

function addCartItem(key, name, price, icon, details, msg) {
  const found = cart.find((i) => i.key === key);
  if (found) found.qty++;
  else cart.push({ key, name, price, qty: 1, icon, details: details || [] });
  saveCart(); renderCart();
  toast(msg || 'تمت الإضافة إلى السلة ✓');
}

function addOfferToCart(id) {
  const o = OFFERS.find((x) => x.id === id);
  const p = PRODUCTS.find((x) => x.id === id);
  if (!o || !p) return;
  addCartItem(id + '-offer', p.name, offerPrice(p, o.pct), p.art, [p.desc, 'سعر التخفيض — خصم ' + o.pct + '%']);
}

function addGameToCart(id) {
  const g = GAMES_APPS.find((x) => x.id === id);
  if (!g) return;
  addCartItem(g.id, g.name, g.price, g.art, [g.desc]);
}

function setOffersCat(c) {
  offersCat = c;
  document.querySelectorAll('#offersTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.cat === c));
  renderOffers();
}

function renderOffers() {
  const grid = el('offersGrid');
  if (!grid) return;
  const list = OFFERS.filter((o) => offersCat === 'all' || o.cat === offersCat);
  grid.innerHTML = list.map((o, i) => {
    const p = PRODUCTS.find((x) => x.id === o.id);
    return cardHtml({
      art: artSvg(p.art), badge: 'خصم ' + o.pct + '%', sku: 'OFFER-' + o.id.toUpperCase(),
      name: p.name, desc: p.desc,
      priceHtml: `<span class="old-price">${fmt(p.price)}</span>${fmt(offerPrice(p, o.pct))}`,
      delay: (i % 4) * 0.07, action: `addOfferToCart('${p.id}')`,
    });
  }).join('') || '<p class="empty-note">لا توجد تخفيضات في هذا التصنيف حالياً.</p>';
}

function setGamesPlatform(p) {
  gamesPlatform = p;
  document.querySelectorAll('#gamesTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.plat === p));
  renderGames();
}

function goGames(p) {
  if (el('games')) {
    setGamesPlatform(p);
    const sec = el('games');
    if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth' });
  } else {
    window.location.href = 'games.html?platform=' + encodeURIComponent(p || 'all');
  }
}

function renderGames() {
  const grid = el('gamesGrid');
  if (!grid) return;
  const list = GAMES_APPS.filter((g) => gamesPlatform === 'all' || g.platform === gamesPlatform);
  grid.innerHTML = list.map((g, i) => cardHtml({
    art: artSvg(g.art), badge: g.badge, sku: g.id.toUpperCase(),
    name: g.name, desc: g.desc, priceHtml: fmt(g.price), delay: (i % 4) * 0.07,
    action: `addGameToCart('${g.id}')`,
  })).join('');
}

/* ================= أحدث المنشورات (الرئيسية) ================= */
function renderLatest() {
  const grid = el('latestGrid');
  if (!grid) return;
  const spots = [
    { kind: 'offer', id: 'p10' },
    { kind: 'product', id: 'p11' },
    { kind: 'game', id: 'g1' },
    { kind: 'offer', id: 'p17' },
    { kind: 'product', id: 'p16' },
    { kind: 'game', id: 'g8' },
    { kind: 'product', id: 'p13' },
    { kind: 'product', id: 'p1' },
  ];
  grid.innerHTML = spots.map((sp, i) => {
    const delay = (i % 4) * 0.07;
    if (sp.kind === 'offer') {
      const o = OFFERS.find((x) => x.id === sp.id);
      const p = PRODUCTS.find((x) => x.id === sp.id);
      return cardHtml({
        art: artSvg(p.art), badge: 'خصم ' + o.pct + '%', tag: 'من العروض', sku: 'OFFER-' + p.id.toUpperCase(),
        name: p.name, desc: p.desc,
        priceHtml: `<span class="old-price">${fmt(p.price)}</span>${fmt(offerPrice(p, o.pct))}`,
        delay, action: `addOfferToCart('${p.id}')`,
      });
    }
    if (sp.kind === 'game') {
      const g = GAMES_APPS.find((x) => x.id === sp.id);
      return cardHtml({
        art: artSvg(g.art), badge: g.badge, tag: 'ألعاب وبرامج', sku: g.id.toUpperCase(),
        name: g.name, desc: g.desc, priceHtml: fmt(g.price),
        delay, action: `addGameToCart('${g.id}')`,
      });
    }
    const p = PRODUCTS.find((x) => x.id === sp.id);
    return cardHtml({
      art: artSvg(p.art), badge: p.cond === 'used' ? 'مستعمل' : p.badge, tag: 'من المتجر',
      sku: 'DT-' + (101 + PRODUCTS.findIndex((x) => x.id === p.id)),
      name: p.name, desc: p.desc, priceHtml: fmt(p.price),
      delay, action: `addToCart('${p.id}')`,
    });
  }).join('');
}

/* ================= تجميعة PC ================= */
function renderBuilder() {
  const wrap = el('builderParts');
  if (!wrap) return;
  wrap.innerHTML = PART_CATEGORIES.map((cat, idx) => `
    <div class="part-row" style="--d:${idx * 0.05}s">
      <div class="part-top">
        <span class="part-idx">${String(idx + 1).padStart(2, '0')}</span>
        <span class="part-ic">${partSvg(cat.icon)}</span>
        <label>${cat.label}</label>
      </div>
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
  const totalEl = el('buildTotal');
  totalEl.textContent = fmt(total);
  totalEl.classList.remove('pop');
  void totalEl.offsetWidth; // إعادة تشغيل حركة النبضة
  totalEl.classList.add('pop');
  el('buildSummaryList').innerHTML = Object.entries(sel).map(([k, o]) => {
    const cat = PART_CATEGORIES.find((c) => c.key === k);
    return `<li><span>${cat.label}: ${o.name}</span><b>${fmt(o.price)}</b></li>`;
  }).join('');
  return { sel, total };
}

function addBuildToCart() {
  const { sel, total } = updateBuildTotal();
  const details = Object.entries(sel).map(([k, o]) => PART_CATEGORIES.find((c) => c.key === k).label + ': ' + o.name);
  const key = 'build-' + Object.values(sel).map((o) => o.id).join('-');
  const found = cart.find((i) => i.key === key);
  if (found) found.qty++;
  else cart.push({ key, name: 'تجميعة PC مخصصة', price: total, qty: 1, icon: 'desktop', details });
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
  else cart.push({ key: id, name: p.name, price: p.price, qty: 1, icon: p.art, details: [p.desc] });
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
    box.innerHTML = '<p class="empty">السلة فارغة — زيد حاجة من المعروض</p>';
  } else {
    box.innerHTML = cart.map((i) => `
      <div class="cart-item">
        <span class="cart-item-icon">${svgIcon(i.icon)}</span>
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
        <button class="btn-out" onclick="logout()">خروج</button>
      </div>`;
  } else {
    area.innerHTML = `<button class="btn-login" onclick="openAuth()">دخول عبر Google</button>`;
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
      <p class="auth-note">اختر حساب Google للمتابعة إلى درب تقنية <span class="demo-tag">وضع تجريبي</span></p>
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
        <button class="btn btn-ink btn-block" type="submit">متابعة</button>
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
  toast('أهلاً بك، ' + user.full_name);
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
  if (!box) return;
  if (!currentUser) {
    box.innerHTML = `
      <div class="empty-box">
        <p>سجّل الدخول عبر Google لعرض حجوزاتك ومتابعتها.</p>
        <button class="btn btn-ink" onclick="openAuth()">دخول عبر Google</button>
      </div>`;
    return;
  }
  const list = myReservations
    .filter((r) => r.user_id === currentUser.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (!list.length) {
    box.innerHTML = `<div class="empty-box"><p>لا توجد حجوزات بعد — ابدأ بالتسوق من المعروض</p></div>`;
    return;
  }
  box.innerHTML = list.map((r, i) => `
    <article class="res-card reservation-card" style="--d:${i * 0.08}s">
      <div class="res-main">
        <div class="res-head">
          <strong>طلب ${esc(r.order_number)}</strong>
          <span class="status status-${r.status}">${STATUS_LABELS[r.status] || r.status}</span>
        </div>
        <ul class="res-items">
          ${(r.items || []).map((it) => `<li><span class="ri-ic">${svgIcon(it.icon)}</span><span>${esc(it.name)} × ${it.qty} — ${fmt(it.price * it.qty)}</span></li>`).join('')}
        </ul>
        <div class="res-meta">
          <span>الإجمالي: <strong>${fmt(r.total_amount)}</strong></span>
          <span>العربون (20%): <strong>${fmt(r.deposit_amount)}</strong></span>
          <span>المتبقي: <strong>${fmt(r.total_amount - r.deposit_amount)}</strong></span>
        </div>
        ${r.receipt_url ? `<a class="receipt-link" href="${r.receipt_url}" target="_blank" rel="noopener">عرض إيصال التحويل المصرفي</a>` : ''}
      </div>
      <div class="res-stub">
        <span class="stub-num">${esc(r.order_number)}</span>
        <span class="stub-state">${new Date(r.created_at).toLocaleDateString('ar-LY')}</span>
      </div>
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
        { name: 'كاميرا IP خارجية 4K', price: 420, qty: 2, icon: 'bullet', details: [] },
        { name: 'جهاز تسجيل NVR — 8 قنوات', price: 1150, qty: 1, icon: 'recorder', details: [] },
      ],
      total_amount: 1990, deposit_amount: 398, receipt_url: null,
      status: 'confirmed', created_at: new Date(now - 86400000 * 2).toISOString(),
    },
    {
      order_number: 'DRB-DEMO002', user_id: userId,
      customer_name: currentUser.full_name, customer_phone: '0912345678',
      items: [
        { name: 'تجميعة PC مخصصة', price: 3420, qty: 1, icon: 'desktop', details: ['المعالج: Intel Core i5-12400F', 'كرت الشاشة: RTX 4060 8GB'] },
      ],
      total_amount: 3420, deposit_amount: 684, receipt_url: null,
      status: 'pending_deposit', created_at: new Date(now - 3600000 * 5).toISOString(),
    }
  );
  store.set('darb_reservations', myReservations);
}

/* ================= إتمام الحجز ================= */
function openCheckout() {
  if (!cart.length) { toast('السلة فارغة — أضف منتجات أولاً'); return; }
  if (!currentUser) {
    closeCart(); openAuth();
    toast('سجّل الدخول أولاً عبر Google');
    return;
  }
  const total = cartTotal();
  const deposit = round2(total * 0.2);
  el('checkoutSummary').innerHTML = `
    <ul>${cart.map((i) => `<li><span><span class="cs-ic">${svgIcon(i.icon)}</span>${esc(i.name)} × ${i.qty}</span><strong>${fmt(i.price * i.qty)}</strong></li>`).join('')}</ul>
    <div class="cs-row"><span>إجمالي القطع</span><strong>${fmt(total)}</strong></div>
    <div class="cs-row highlight"><span>العربون المطلوب (20%)</span><strong>${fmt(deposit)}</strong></div>
    <div class="cs-row"><span>المتبقي عند الاستلام</span><strong>${fmt(total - deposit)}</strong></div>`;
  el('customerName').value = currentUser.full_name || '';
  receiptDataUrl = null;
  el('receiptInput').value = '';
  el('receiptPreview').hidden = true;
  el('uploadHint').textContent = 'أرفق صورة إيصال التحويل المصرفي (العربون 20%)';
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
  if (!receiptDataUrl) { toast('أرفق صورة إيصال التحويل المصرفي أولاً'); return; }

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
  const resSec = document.getElementById('reservations');
  if (resSec && resSec.scrollIntoView) resSec.scrollIntoView({ behavior: 'smooth' });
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

/* ================= الشريط المتحرك والحركة ================= */
function buildMarquee() {
  const track = el('marqueeTrack');
  if (!track) return;
  const group = `<div class="mq-group">${MARQUEE_ITEMS.map((t) => `<span>${t}</span><span class="mq-star">✦</span>`).join('')}</div>`;
  track.innerHTML = group + group;
}

function initReveal() {
  const items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach((n) => n.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  items.forEach((n) => io.observe(n));
}

function animateCount(node) {
  const to = Number(node.dataset.to || 0);
  const render = (v) => { node.textContent = Math.round(v).toLocaleString('en-US'); };
  if (!('requestAnimationFrame' in window)) { render(to); return; }
  const dur = 1400;
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    render(to * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initCounters() {
  const nodes = document.querySelectorAll('.count');
  if (!('IntersectionObserver' in window)) { nodes.forEach(animateCount); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { animateCount(en.target); io.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  nodes.forEach((n) => io.observe(n));
}

function initHeaderScroll() {
  const header = el('mainHeader');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initTouchNav() {
  if (!window.matchMedia('(hover: none)').matches) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.has-drop > a, .has-fly > a');
    document.querySelectorAll('.nav-item.open').forEach((n) => { if (!a || !n.contains(a)) n.classList.remove('open'); });
    if (!a) return;
    const item = a.closest('.nav-item');
    if (item.classList.contains('open')) return; // الضغطة الثانية: تابع للرابط الطبيعي
    e.preventDefault();
    e.stopImmediatePropagation();
    item.classList.add('open');
  }, true);
}

/* ================= التهيئة ================= */
function init() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('group')) {
    storeGroup = params.get('group');
    storeCond = params.get('cond') || 'all';
    storeType = params.get('type') || 'all';
  }
  if (params.get('platform')) gamesPlatform = params.get('platform');
  renderProducts();
  renderOffers();
  setGamesPlatform(gamesPlatform);
  renderLatest();
  renderBuilder();
  renderCart();
  renderAuthArea();
  renderReservations();
  buildMarquee();
  initReveal();
  initCounters();
  initHeaderScroll();
  initTouchNav();

  el('cartBtn').addEventListener('click', openCart);
  el('closeCartBtn').addEventListener('click', closeCart);
  el('overlay').addEventListener('click', closeCart);
  el('checkoutBtn').addEventListener('click', openCheckout);
  const addBuildBtn = el('addBuildBtn');
  if (addBuildBtn) addBuildBtn.addEventListener('click', addBuildToCart);
  el('checkoutForm').addEventListener('submit', submitReservation);
  el('receiptInput').addEventListener('change', (e) => handleReceiptFile(e.target.files[0]));
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.close)));

  if (DEMO) {
    const demoNote = el('demoNote');
    if (demoNote) demoNote.textContent = 'وضع تجريبي: البيانات تُحفظ محلياً في المتصفح — لتفعيل Supabase املأ config.js';
  } else if (supabaseClient) {
    supabaseClient.auth.getSession().then(({ data }) => { if (data.session) syncSupabaseUser(data.session.user); });
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (session) syncSupabaseUser(session.user);
      else { currentUser = null; renderAuthArea(); renderReservations(); }
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
