/* مكتبة الأيقونات (icons.js): لو ما اتحملتش الموقع بيشتغل عادي من غير أيقونات الأقسام */
window.TMI = window.TMI || { key: () => '', svg: () => '', labels: {}, keys: [] };
/* حماية التصميم: لو ملفات الـCSS ما اتحملتش (نت ضعيف أو لحظة الرفع) بنعيد التحميل تلقائي، والصفحة مخفية لحد ما التصميم يجهز */
(function cssGuard() {
  const root = document.documentElement, ready = () => root.classList.add('tm-ready');
  const ok = () => { try { const c = getComputedStyle(root); return c.getPropertyValue('--tm-css').trim() === '1'; } catch (e) { return true; } };
  if (ok()) { ready(); return; }
  let tries = 0, guard_n = 0;
  const retry = () => { tries++; ['style.css'].forEach(n => { const old = document.querySelector('link[rel=stylesheet][href^="' + n + '"]'); if (!old) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = n + '?r=' + Date.now() + tries; old.after(l); }); };
  const t = setInterval(() => {
    if (ok()) { clearInterval(t); ready(); return; }
    const sec = (++guard_n) * 0.4;
    if (sec >= 1.2 && tries === 0) retry();
    if (sec >= 3.6 && tries === 1) retry();
    if (sec >= 8) { clearInterval(t); ready(); const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#FFF3CD;color:#333;padding:10px;text-align:center;font:16px sans-serif;direction:rtl'; bar.textContent = 'التصميم ما اتحملش كويس (النت ضعيف غالبًا). '; const b = document.createElement('button'); b.textContent = 'تحديث الصفحة'; b.style.cssText = 'padding:6px 14px;font-size:15px'; b.addEventListener('click', () => location.reload()); bar.appendChild(b); document.body.appendChild(bar); }
  }, 400);
})();
/* شاشة التحميل (سلة ترولي ماركت): رسايل بتتغير لو النت بطيء أو فصل، وزر إعادة المحاولة لو فشل التحميل */
(function loaderWatch() {
  const g = () => document.getElementById('gl-msg'), m = t => { const e = g(); if (e) e.textContent = t; };
  const retryBtn = () => { const box = document.getElementById('global-loading'); if (!box || document.getElementById('gl-retry')) return; const b = document.createElement('button'); b.id = 'gl-retry'; b.textContent = 'حاول تاني'; b.style.cssText = 'margin-top:16px;padding:10px 22px;font:700 16px Cairo,Tahoma,sans-serif;background:#DE5718;color:#FCFAF5;border:0;border-radius:12px'; b.addEventListener('click', () => location.reload()); box.appendChild(b); };
  let failed = false;
  window.__tmLoadFail = t => { failed = true; m(t); retryBtn(); };
  setTimeout(() => { if (!window.__tmLoaded && !failed) m('النت بطيء شوية... لحظات ونكمل'); }, 6000);
  setTimeout(() => { if (!window.__tmLoaded && !failed) window.__tmLoadFail('فيه مشكلة في الاتصال بالإنترنت. اتأكد من النت وبعدها اضغط «حاول تاني»'); }, 25000);
  let bar = null, reloaded = false;
  window.addEventListener('offline', () => {
    if (!window.__tmLoaded) { m('مفيش إنترنت دلوقتي... هنكمل أول ما يرجع'); return; }
    if (bar) return; bar = document.createElement('div'); bar.textContent = 'مفيش إنترنت دلوقتي — الموقع هيكمل أول ما النت يرجع';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;background:#5A3114;color:#FCFAF5;padding:8px;text-align:center;font:700 14px Cairo,Tahoma,sans-serif;direction:rtl'; document.body.appendChild(bar);
  });
  window.addEventListener('online', () => {
    if (bar) { bar.remove(); bar = null; }
    if (!window.__tmLoaded) { m('جاري تحميل المتجر...'); if (!reloaded) { reloaded = true; setTimeout(() => { if (!window.__tmLoaded) location.reload(); }, 800); } }
  });
})();
try { ['tm_data_v1', 'tm_data_v2', 'tm_data_v3', 'tm_data_v4', 'tm_data_v5', 'tm_data_v6', 'tm_data_v7', 'tm_data_v8', 'tm_data_v9', 'tm_data_v10', 'tm_data_v11', 'tm_data_v12', 'tm_data_v13', 'tm_data_v14', 'tm_data_v15'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
/* ترولي ماركت — النسخة المدمجة. كل البيانات تتحكم فيها من data.xlsx */
(() => {
'use strict';

/* ---------- الحالة ---------- */
let allOffers = [], allProducts = [], CATEGORIES = [];
let sliderData = [], quickLinksData = [], bannersData = {}, catalogData = [], bundlesData = [], readyData = [], readyGroups = [], deliveryData = [], S = {};
let sortMode = 'default';
let catMeta = {};
/* الصور: كل صورة بتتسحب من فولدر images بالاسم المكتوب في الإكسل. أي مكان ملوش صورة (خانة فاضية أو ملف مش موجود) الكود بيرسم بديل بنفسه: سلة للمنتجات وخلفية بألوان الموقع للباقي. مفيش صور أساسية لازم تترفع (غير tm-icon.png وtm-share.png: أيقونة التطبيق وصورة معاينة الواتساب) */
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="rgba(16,20,26,.14)"/><path d="M60 130l25-30 20 22 15-17 20 25z" fill="rgba(16,20,26,.14)"/><circle cx="75" cy="75" r="12" fill="rgba(16,20,26,.14)"/></svg>');
const EXCLUDED = ['مصادر الأسعار', 'السلايدر', 'البنرات', 'عروض اليوم', 'مجلة العروض', 'الإعدادات', 'أقسام سريعة', 'دليل الاستخدام', 'فهرس', 'قوائم', 'إدارة الأقسام', 'باقات العروض', 'عام', 'الألوان', 'التواصل والفوتر', 'الطلب والدفع', 'الهيرو والرئيسية', 'المنتجات', 'صفحة الجاهز', 'الطلبات الجاهزة', 'طرق التوصيل'];
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- أدوات ---------- */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (v) => (v === undefined || v === null) ? '' : String(v).trim();
const num = (v) => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return isNaN(n) ? 0 : n; };
const fmt = (n) => String(+Number(n).toFixed(2));
const cur = () => S['رمز العملة'] || 'ج';
const norm = (s) => str(s).toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const isNo = (v) => str(v) === 'لا';
const isYes = (v) => str(v) === 'نعم';
const ltr = (t) => '<bdi dir="ltr">' + esc(t) + '</bdi>';
/* مصدر صورة آمن: ملف نسبي أو http(s) أو data:image — غير كده يتشال */
function safeSrc(v) {
    let r = str(v); if (!r) return '';
    if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif);/i.test(r)) return r;
    if (/^\s*(javascript|vbscript|data|file|blob):/i.test(r) || r.slice(0, 2) === '//') return '';
    try { if (!/^https?:$/.test(new URL(r, location.href).protocol)) return ''; } catch (e) { return ''; }
    if (!/^https?:/i.test(r)) { r = r.replace(/\\/g, '/').replace(/^(\.?\/)+/, ''); if (r.indexOf('/') < 0) r = 'images/' + r; }   // «tomato.jpg» أو «\images\tomato.jpg» بيتحوّلوا لـ images/tomato.jpg (كل صورك في فولدر images)
    return r;
}
/* رابط آمن: # أو نسبي أو http(s) أو tel: أو mailto: */
function safeLink(v) {
    const r = str(v); if (!r) return '';
    if (r[0] === '#') return r;
    try { const u = new URL(r, location.href); return /^(https?:|tel:|mailto:)$/.test(u.protocol) ? r : ''; } catch (e) { return ''; }
}
/* تنضيف بيانات الإكسل قبل ما تدخل الصفحة */
function sanitizeData(data) {
    Object.keys(data.sheets).forEach(n => data.sheets[n].forEach(r => {
        if ('صورة' in r) r['صورة'] = safeSrc(r['صورة']);
        for (let i = 1; i <= 10; i++) { const k = 'صورة نوع ' + i; if (k in r) r[k] = safeSrc(r[k]); }
        if ('الإعداد' in r && 'القيمة' in r) {
            const k = str(r['الإعداد']);
            if (/^(صورة|أيقونة الموقع)/.test(k)) r['القيمة'] = safeSrc(r['القيمة']);
            else if (k.indexOf('رابط') > -1) r['القيمة'] = safeLink(r['القيمة']);
        }
    }));
}
const ORDER_API = /^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec\/?$/;   // رابط Web App الحقيقي بس (/macros/s/…/exec)
function getOrderApiUrl() { const u = str(S['رابط تسجيل الطلبات']); return ORDER_API.test(u) ? u : ''; }
function getCleanPhone(raw) {
    let c = str(raw).replace(/[+\-\s()]/g, '');
    if (!c) return '';
    c = c.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    if (c.startsWith('0020')) c = c.slice(2);
    if (c.startsWith('200') && c.length === 13) c = '20' + c.slice(3);   // +20 010xxxxxxxx
    if (c.startsWith('01') && c.length === 11) c = '2' + c;
    return c;
}
function shade(hex, amt) {
    const m = /^#?([0-9a-f]{6})$/i.exec(str(hex)); if (!m) return null;
    const n = parseInt(m[1], 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) * amt : v * amt))));
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join('');
}
let toastTimer;
function toast(msg) {
    const t = $('toast-msg'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}
// صفوف ظاهرة فقط ومرتبة حسب عمود الترتيب (الصفوف اللي من غير ترتيب بتفضل بترتيبها في الشيت)
const visibleRows = (rows) => rows.map((r, i) => ({ r, i })).filter(x => !isNo(x.r['ظاهر']))
    .sort((a, b) => ((num(a.r['الترتيب']) || 1e6) - (num(b.r['الترتيب']) || 1e6)) || (a.i - b.i)).map(x => x.r);
const catHref = (cat) => '#categories/' + encodeURIComponent(cat);
const dec = (x) => { try { return decodeURIComponent(x); } catch (e) { return x; } };   // فك ترميز آمن: اسم قسم فيه % ما يوقفش الصفحة
/* رابط واتساب للطلب. الطلب الكبير جدًا (رابط أطول من 8000 حرف) ممكن ما يفتحش، فبنفتح المحادثة فاضية والنص بيتنسخ للحافظة */
function copyText(txt) {
    const legacy = () => { try { const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return !!ok; } catch (e) { return false; } };
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(() => true, () => legacy()); } catch (e) { }
    return Promise.resolve(legacy());
}
function waUrl(txt) {
    const base = 'https://wa.me/' + getCleanPhone(S['رقم الواتساب']), u = base + '?text=' + encodeURIComponent(txt);
    if (u.length <= 8000) return u;
    copyText(txt).then(ok => setTimeout(() => toast(ok ? 'الطلب كبير: اتنسخ نصه — الصقه في محادثة واتساب' : 'الطلب كبير ومعرفتش أنسخ نصه — قسّمه على طلبين أو كلمنا على واتساب'), 400));   // الرسالة بتتقال بس لو النسخ نجح فعلًا
    return base;
}

/* فتح واتساب في تبويب جديد من غير ما التبويب الجديد يقدر يتحكم في صفحتنا (opener) */
function openTab(u) { const w = window.open(u, '_blank'); try { if (w) w.opener = null; } catch (e) { } return w; }

/* أيقونات مرسومة (SVG): سلة بشكل سلة اللوجو + سكوتر */
const ICON_CART = '<svg class="tmc" viewBox="-8 -8 1016 802" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M391 598l-10 0-8-3-6-6-4-9-152-510-10-2-174-20-10-2-7-3-4-4-4-6-2-5 0-7 1-5 3-6 4-5 6-3 5-2 9 0 201 24 9 2 8 6 5 7 28 92 2 5 1 1 684-18 6 0 5 1 5 3 4 4 4 5 1 5 1 6-1 6-47 289-4 10-4 6-5 3-5 2zM641 491l5-2 4-3 3-4 3-4 1-6 0-31 1-2 221-35 7-2 5-3 4-6 2-7-1-9-4-7-7-5-4-1-6-1-217 34-1-1 0-6 0-21 1-2 231-27 7-3 4-4 4-6 1-6-1-9-2-4-3-3-3-3-4-2-7-1-227 25-1-1 0-2 0-28 6-1 237-15 6-3 4-2 3-4 3-5 0-5 0-5-2-6-3-4-4-4-4-2-4-1-4 0-204 12-33 1-1-2 0-58-1-7-2-6-5-5-6-3-8-1-6 1-6 4-4 4-3 7 0 6 0 60 0 2-2 1-253 17-8 2-7 5-3 5-1 5 0 5 1 6 3 5 5 5 4 2 5 1 255-15 1 3 0 29-2 3-233 27-5 1-4 3-5 5-2 7 0 7 2 8 4 5 7 4 8 1 228-26 2 2 0 23 0 5-2 2-210 34-8 3-5 5-3 8 0 9 3 6 5 5 5 4 7 1 206-32 1 1 1 26 3 8 4 5 6 3 6 2zM929 733l-16 0-14-3-11-4-15-9-10-10-12-17-5-13-3-15 0-16 2-14 6-15 8-12 9-9 13-10 16-7 15-3 19 0 9 2 15 5 15 9 9 9 10 14 7 15 3 13 0 19-2 11-5 14-9 15-9 10-14 10-17 7zM448 785l-19 0-10-2-14-5-14-8-5-5-9-9-7-11-7-15-3-14 0-14 2-14 5-14 9-15 9-10 13-9 15-7 17-4 15 0 16 3 12 4 14 9 10 9 10 15 7 16 3 13 0 14-2 15-6 14-8 14-10 11-14 9-15 7z"/></svg>';
const ICON_SCOOTER = '<svg class="tms" viewBox="0 0 48 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="28" r="5.2" stroke-width="2.6"/><circle cx="38" cy="28" r="5.2" stroke-width="2.6"/><path d="M10 28c4.4 0 6.4-4 8.6-6.2H30l3.6 6.2" stroke-width="2.8"/><path d="M8.6 18.4h12c1.6 0 2.2 1.2 2.2 2.6" stroke-width="3.6"/><path d="M33.6 28L30.4 9.4h-5.2" stroke-width="3"/><circle cx="34.6" cy="13" r="1.7" fill="currentColor" stroke="none"/></g></svg>';

/* ---------- تحميل الإكسيل ---------- */
/* ---------- تحميل البيانات: عرض فوري من الكاش + تحديث في الخلفية ---------- */
const CACHE_KEY = 'tm_data_v16', FRESH_MS = 10 * 60 * 1000, MAX_AGE_MS = 12 * 3600 * 1000;   // الكاش يخلص بعد 12 ساعة
function readCache() { try { return JSON.parse(ls.get(CACHE_KEY)); } catch (e) { return null; } }
function writeCache(obj) { try { ls.set(CACHE_KEY, JSON.stringify(obj)); } catch (e) {} }
const XLSX_SRCS = ['xlsx.full.min.js', 'xlsx.full.min.js?retry=1'];   // الملف محلي (الـCSP بتمنع أي CDN)
function loadXLSXLib() {
    if (window.XLSX) return Promise.resolve();
    const tryLoad = (i) => new Promise((res, rej) => {
        if (i >= XLSX_SRCS.length) return rej(new Error('xlsx lib failed'));
        const sc = document.createElement('script');
        sc.src = XLSX_SRCS[i]; sc.onload = res;
        sc.onerror = () => { sc.remove(); tryLoad(i + 1).then(res, rej); };
        document.head.appendChild(sc);
    });
    return tryLoad(0);
}
async function fetchFresh() {
    await loadXLSXLib();
    const v = Math.floor(Date.now() / 300000);
    const r = await fetch('data.xlsx?v=' + v);
    if (!r.ok) throw new Error('data.xlsx not found');
    const wb = XLSX.read(await r.arrayBuffer(), { type: 'array' }), sheets = {};
    wb.SheetNames.forEach(n => { sheets[n] = XLSX.utils.sheet_to_json(wb.Sheets[n]); });
    const out = { t: Date.now(), names: wb.SheetNames, sheets };
    return out;
}
/* تحديث صامت: من غير أي رسالة للزبون. بيتطبق فوراً لو الزبون في أول الصفحة والسلة فاضية، وإلا في الزيارة الجاية */
function canReload() {
    // أمان: ريفريش تلقائي مرة واحدة كحد أقصى كل 30 دقيقة، عشان ما يحصلش تكرار أبداً
    try { const t = +(sessionStorage.getItem('tm_rl') || 0); if (Date.now() - t < 1800000) return false; sessionStorage.setItem('tm_rl', String(Date.now())); } catch (e) { return false; }
    return true;
}
function silentRefresh() {
    try {
        const busy = cart.length || window.scrollY > 80 || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || document.body.classList.contains('modal-open') || document.hidden;
        if (!busy && canReload()) location.reload();
    } catch (e) { }
}
/* بيانات صالحة = فيها منتج واحد على الأقل ليه اسم وسعر. ملف تالف أو فاضي ماينفعش يتخزّن ولا يتعرض: الزبون يكمّل بآخر نسخة سليمة عنده */
function dataUsable(d) {
    try {
        if (!d || !d.sheets || !Array.isArray(d.names)) return false;
        return d.names.some(n => !EXCLUDED.includes(String(n).trim()) && Array.isArray(d.sheets[n]) && d.sheets[n].some(r => str(r['الاسم']) && (num(r['السعر الأساسي']) > 0 || num(r['السعر بعد الخصم']) > 0 || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some(k => num(r['سعر ' + k]) > 0))));
    } catch (e) { return false; }
}
const OLD_OK_MS = 7 * 864e5;   // أقدم نسخة بيانات نرضى نعرضها لو الجديدة مش متاحة أو تالفة: أسبوع
async function loadExcelData() {
    const cached = readCache();
    if (cached && !dataUsable(cached)) ls.del(CACHE_KEY);
    if (cached && dataUsable(cached) && Date.now() - (cached.t || 0) < MAX_AGE_MS) {
        let ok = true;
        try { initFromData(cached); } catch (e) { console.error(e); ok = false; ls.del(CACHE_KEY); }
        if (ok && Date.now() - (cached.t || 0) < FRESH_MS) return;       // الكاش لسه جديد
        if (!ok) { try { const f = await fetchFresh(); if (dataUsable(f)) { writeCache(f); if (canReload()) location.reload(); } } catch (e) {} return; }
        try {
            const fresh = await fetchFresh();
            if (!dataUsable(fresh)) throw new Error('data.xlsx unusable');   // ملف تالف: نكمّل بالكاش السليم
            if (JSON.stringify(fresh.sheets) !== JSON.stringify(cached.sheets)) { writeCache(fresh); silentRefresh(); }
            else { cached.t = Date.now(); writeCache(cached); }
        } catch (e) { /* مفيش نت: نكمل بالكاش */ }
        return;
    }
    let fresh = null, why = 'net';
    try { fresh = await fetchFresh(); if (!dataUsable(fresh)) { fresh = null; why = 'bad'; } } catch (err) { console.error('Error loading Excel:', err); }
    if (fresh) { writeCache(fresh); try { initFromData(fresh); return; } catch (err) { console.error(err); ls.del(CACHE_KEY); window.__tmLoadFail && window.__tmLoadFail('المتجر بيتحدّث دلوقتي. جرّب تاني بعد دقيقة.'); return; } }
    const old = readCache();   // الجديد مش متاح أو تالف: آخر نسخة سليمة (لحد أسبوع) أحسن من متجر فاضي
    if (old && dataUsable(old) && Date.now() - (old.t || 0) < OLD_OK_MS) { try { initFromData(old); return; } catch (err) { console.error(err); } }
    window.__tmLoadFail && window.__tmLoadFail(why === 'bad' ? 'المتجر بيتحدّث دلوقتي. جرّب تاني بعد دقيقة.' : 'مقدرناش نحمّل بيانات المتجر. اتأكد من النت وجرّب تاني.');
}
function initFromData(data) {
    sanitizeData(data);
    const rowsOf = (name) => data.sheets[name] || [];
    // الإعدادات: أي شيت فيه عمودي «الإعداد» و«القيمة» (الإعدادات متقسمة على أكتر من شيت)
    Object.keys(data.sheets).forEach(n => { const rs = data.sheets[n]; if (rs.some(r => 'الإعداد' in r) && rs.some(r => 'القيمة' in r)) rs.forEach(r => { if (str(r['الإعداد']) && r['القيمة'] !== undefined) S[str(r['الإعداد'])] = r['القيمة']; }); });
    // قيم احتياطية: لو ملف data.xlsx ما اتحمّلش أو الخانة فاضية، الموقع يستخدم رقم المتجر ده
    const DEFAULTS = {
        // إعدادات اتشالت من الإكسل (الاسم، الألوان، أسماء الصفحات…): قيمها ثابتة هنا. لو رجّعت الصف في شيت «الإعدادات» قيمته هي اللي بتتطبق
        "اسم المتجر": "ترولي ماركت",
        "الاسم الإنجليزي": "TROLLEY MARKET",
        "مدة تبديل اسم المتجر بالثواني": "4",
        "وقفة السلة عند كل طرف بالثواني": "3.5",
        "رمز العملة": "ج",
        "وصف الموقع": "كل طلبات البيت لحد البيت",
        "أيقونة الموقع": "images/tm-icon.png",
        "اسم صفحة الرئيسية": "الرئيسية",
        "اسم صفحة الأقسام": "الأقسام",
        "اسم صفحة المجلة": "العروض",
        "اسم صفحة الجاهز": "الطلبات الجاهزة",
        "إظهار صفحة الأقسام": "نعم",
        "إظهار صفحة المجلة": "نعم",
        "إظهار صفحة الجاهز": "نعم",
        "شكل البحث": "كبسولة",
        "نص خانة البحث": "ابحث عن منتج...",
        "شكل شريط التنقل السفلي": "ملتصق",
        "إظهار البنر السفلي": "لا",
        "إظهار اسم القسم على السلايدر": "لا",
        "إظهار باقات العروض": "نعم",
        "إظهار اقتراحات البحث": "نعم",
        "عنوان قسم العروض": "عروض اليوم",
        "نص زر إضافة للسلة": "إضافة للسلة",
        "اللون الرئيسي": "#DE5718",
        "اللون الثانوي": "#5A3114",
        "لون الخلفية": "#FFFFFF",
        "لون البطاقات": "#F4F1E9",
        "لون النص": "#3B2410",
        "تلوين الأقسام بألوانها": "لا",
        "لون عروض اليوم": "#DE5718",
        "لون خصم المنتجات": "#F9B914",
        "هالات الألوان": "لا",
        "قوة الهالات": "متوسطة",
        "لون زر السلة": "#DE5718",
        "لون الخطوط والأيقونات (بني)": "#5A3114",
        "لون الإبراز (برتقالي)": "#DE5718",
        "لمسة فاتحة 1 (بيج غامق)": "#E6DCC8",
        "لمسة فاتحة 2 (بيج)": "#F4F1E9",
        "درجة البرتقالي": "#DE5718",
        "درجة الأصفر": "#F9B914",
        "درجة الأحمر": "#C8381F",
        "درجة الكريمي الفاتح": "#FCFAF5",
        "درجة الكريمي": "#F4F1E9"
    };
    Object.keys(DEFAULTS).forEach(k => { if (!str(S[k])) S[k] = DEFAULTS[k]; });
    // جملة نطاق التوصيل بتتبني من «مناطق التوصيل» (مصدر واحد). تقدر تكتب جملة بإيدك في «نطاق التوصيل» لو عايز صياغة تانية
    if (!str(S['نطاق التوصيل']) && str(S['مناطق التوصيل'])) S['نطاق التوصيل'] = 'بنوصّل في ' + str(S['مناطق التوصيل']).split(/[،,\n]/).map(x => x.trim()).filter(Boolean).join(' و');
    sliderData = visibleRows(rowsOf('السلايدر')).filter(r => str(r['صورة']) || str(r['العنوان']) || str(r['الاسم'])).map(normT);   // صورة فاضية: الشريحة تظهر بالصورة الاحتياطية
    quickLinksData = visibleRows(rowsOf('أقسام سريعة')).filter(r => str(r['الاسم']) || str(r['يودّي على'])).map(normT);
    rowsOf('البنرات').filter(r => !isNo(r['ظاهر'])).forEach(r => { bannersData[str(r['مكان_البانر'])] = { img: str(r['صورة']), type: tgtOf(r).type, value: tgtOf(r).value, title: str(r['العنوان']), sub: str(r['العنوان الفرعي']), btn: str(r['نص الزر']) }; });
    catalogData = rowsOf('مجلة العروض').filter(r => (str(r['صورة']) || str(r['رقم_الصفحة'])) && !isNo(r['ظاهر']));
    bundlesData = rowsOf('باقات العروض').filter(r => str(r['الباقة']) && !isNo(r['ظاهر']) && num(r['سعر الباقة']) > 0);
    readyGroups = readyRows(rowsOf('الطلبات الجاهزة')); readyData = [].concat.apply([], readyGroups);
    deliveryData = deliveryRows(rowsOf('طرق التوصيل'));

    let n = 0;
    const showSold = isYes(S['إظهار المنتجات غير المتوفرة']);
    const byOrder = (arr) => arr.map((p, i) => ({ p, i, o: num(p['الترتيب']) })).sort((a, b) => ((a.o > 0 ? a.o : 1e9) - (b.o > 0 ? b.o : 1e9)) || (a.i - b.i)).map(x => x.p);   // «الترتيب» (اختياري): رقم أصغر = يظهر الأول، والفاضي بعد المرقّمين بترتيب الصفوف
    const hasPrice = r => num(r['السعر الأساسي']) > 0 || num(r['السعر بعد الخصم']) > 0 || variantsOf(r).some(v => v.p > 0);   // منتج من غير أي سعر ما يظهرش للزبون (ولا يظهر «0 ج»)
    const clean = (rows, prefix, off) => rows.filter(r => str(r['الاسم']) && hasPrice(r) && (off || showSold || !isNo(r['متوفر']))).map(r => ({ ...r, soldOut: !!off || isNo(r['متوفر']), id: prefix + (n++) }));
    // التحكم في الأقسام من شيت "إدارة الأقسام": إخفاء وترتيب (الأقسام الجديدة اللي مش مكتوبة هناك بتظهر في الآخر)
    const hideCats = new Set(), offCats = new Set(), blockedNames = new Set(), catOrder = {}; catMeta = {};
    rowsOf('إدارة الأقسام').forEach(r => { const k = str(r['القسم']); if (!k) return; { const vis = str(r['ظاهر']); if (/غير متوفر|نفد|موقوف|متوقف/.test(vis)) offCats.add(k); else if (isNo(vis)) hideCats.add(k); } if (num(r['الترتيب'])) catOrder[k] = num(r['الترتيب']); catMeta[k] = { color: SEC_COLORS[str(r['لون الكروت'])] || str(r['لون الكروت']), icon: str(r['أيقونة']), label: str(r['الاسم المعروض']) }; });
    allOffers = clean(rowsOf('عروض اليوم'), 'off_');
    // تغيير اسم شيت قسم: لو صف واحد في «إدارة الأقسام» ملوش شيت وشيت واحد ملوش صف، يبقى هو نفس القسم بعد تغيير الاسم فبنكمّل بإعداداته (الترتيب والظهور واللون والأيقونة)
    {
        const sh = data.names.map(x => x.trim()).filter(x => !EXCLUDED.includes(x)), mg = rowsOf('إدارة الأقسام').map(r => str(r['القسم'])).filter(Boolean);
        const orphanRows = mg.filter(k => !sh.includes(k)), orphanSheets = sh.filter(n => !mg.includes(n));
        if (orphanRows.length === 1 && orphanSheets.length === 1) {
            const a = orphanRows[0], b = orphanSheets[0];
            if (hideCats.delete(a)) hideCats.add(b); if (offCats.delete(a)) offCats.add(b);
            if (a in catOrder) { catOrder[b] = catOrder[a]; delete catOrder[a]; }
            if (catMeta[a]) { catMeta[b] = catMeta[a]; if (!catMeta[b].label || catMeta[b].label === a) catMeta[b].label = b; delete catMeta[a]; }
            window.__tmRenamed = [a, b];
        }
    }
    data.names.filter(s => !EXCLUDED.includes(s.trim())).forEach(cat => {
        const rows = rowsOf(cat);
        if (rows.length && isNo(rows[0]['عرض القسم'])) return;
        if (hideCats.has(cat.trim()) || offCats.has(cat.trim())) rows.forEach(r => blockedNames.add(str(r['الاسم'])));
        if (hideCats.has(cat.trim())) return;
        const off = offCats.has(cat.trim()), prods = byOrder(clean(rows, 'prod_', off));
        prods.forEach(p => {
            p['القسم'] = cat;
            const flag = p['عروض اليوم'] !== undefined ? p['عروض اليوم'] : p['الصفحة الرئيسية'];
            if (!off && isYes(flag) && !allOffers.some(o => o.src === p.id)) allOffers.push({ ...p, id: 'off_' + (n++), src: p.id });
        });
        if (prods.length) { allProducts = allProducts.concat(prods); CATEGORIES.push(cat); }
    });

    // هوية كل منتج (sku): الاسم نفسه لو فريد (فالسلة والطلبات القديمة تفضل شغالة). لو الاسم متكرر بأسعار مختلفة (بيك رولز 15 / 10 / 5) كل واحد ياخد «الاسم ‹السعر›» عشان السلة والبحث والطلبات ما يتلخبطوش
    const cnt = {}; allProducts.forEach(p => { const k = str(p['الاسم']); cnt[k] = (cnt[k] || 0) + 1; });
    const taken = {}, skuBySrc = {}, firstSku = {};
    allProducts.forEach(p => {
        const k = str(p['الاسم']); let sk = k;
        if (cnt[k] > 1) { sk = k + ' ‹' + (priceInfo(p).oldP || priceInfo(p).price) + '›'; if (taken[sk]) sk += ' #' + (taken[sk] + 1); }
        taken[sk] = (taken[sk] || 0) + 1; p.sku = sk; skuBySrc[p.id] = sk; if (!firstSku[k]) firstSku[k] = sk;
    });
    allOffers.forEach(o => { o.sku = skuBySrc[o.src] || firstSku[str(o['الاسم'])] || str(o['الاسم']); });
    const liveNames = new Set(allProducts.map(p => str(p['الاسم'])));
    allOffers = allOffers.filter(o => !blockedNames.has(str(o['الاسم'])) || liveNames.has(str(o['الاسم'])));
    window.TM_DISABLED = Array.from(offCats);
    CATEGORIES = CATEGORIES.map((c, i) => ({ c, i })).sort((a, b) => ((catOrder[a.c] || 1e6) - (catOrder[b.c] || 1e6)) || (a.i - b.i)).map(x => x.c);
    allOffers = allOffers.map((o, i) => ({ o, i, k: CATEGORIES.indexOf(o['القسم']) })).sort((a, b) => (a.k - b.k) || (a.i - b.i)).map(x => x.o);
    // أي رابط (سلايدر / أقسام سريعة / بنر / باقة) بيشاور على قسم مخفي أو ملغي أو منتج مش موجود = يختفي هو كمان
    const alive = (type, value) => {
        value = str(value); type = str(type) || 'قسم';
        if (!value) return true;
        if (type === 'قسم') return value === 'عروض اليوم' ? allOffers.length > 0 : PAGE_TARGETS[value] ? true : CATEGORIES.includes(value);
        if (type === 'منتج') { const q = norm(value); return allProducts.some(p => norm(p['الاسم']).includes(q)); }
        return true;
    };
    window.__tmAlive = alive;
    sliderData = sliderData.filter(r => alive(r['نوع الاستهداف'], r['القسم_المستهدف']));
    quickLinksData = quickLinksData.filter(r => alive(r['نوع الاستهداف'], r['القسم_المستهدف']));
    const hiddenOnly = new Set(Array.from(blockedNames).filter(x => !liveNames.has(x)));
    bundlesData = bundlesData.filter(r => !parseBundleNames(r).some(x => hiddenOnly.has(x)));
    applySettings(); applyUI();
    window.__tmLoaded = true; $('global-loading').style.display = 'none';
    $('app-content').style.display = 'block';
    const step = (f) => { try { f(); } catch (e) { console.error(e); } };   // خطأ في جزء واحد ما يوقفش باقي الصفحة
    [renderTodayOffers, buildSlider, renderQuickLinks, applyBanners, initCategoryFilterBar, renderReady, renderCatalog, loadCustomerFields, repriceCart, updateCartUI].forEach(step);
    if (!allProducts.length) step(() => {   // مفيش ولا منتج ظاهر (كله مخفي أو غير متوفر): رسالة واضحة بدل صفحة فاضية
        const wa = getCleanPhone(S['رقم واتساب التواصل'] || S['رقم الواتساب']);
        $('home-sections').innerHTML = `<div style="text-align:center;padding:40px 20px"><h3 style="color:var(--primary)">المنتجات بتتحدّث دلوقتي</h3><p style="margin:10px 0">ارجع بعد شوية${wa ? ' أو كلمنا على واتساب' : ''}.</p>${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener" class="btn-primary" style="display:inline-block;width:auto;margin-top:10px">كلمنا على واتساب</a>` : ''}</div>`;
    });
    setTimeout(flushOutbox, 2500);
    step(route);
    if (/[?&]check\b/.test(location.search)) runCheck(data);
}

/* ---------- فحص البيانات: افتح الموقع بـ  ?check  وهيظهر لك أي غلطة في الإكسل ---------- */
async function runCheck(data) {
    const bad = [], warn = [], rowsOf = (n) => data.sheets[n] || [];
    const mgmt = rowsOf('إدارة الأقسام').map(r => str(r['القسم'])).filter(Boolean);
    const catSheets = data.names.filter(s => !EXCLUDED.includes(s.trim()));
    catSheets.forEach(c => { if (!mgmt.includes(c.trim())) warn.push(`شيت «${c}» في data.xlsx مش مكتوب في «إدارة الأقسام» (هيظهر في آخر الأقسام)`); });
    mgmt.forEach(c => { if (!catSheets.map(x => x.trim()).includes(c)) bad.push(`القسم «${c}» مكتوب في «إدارة الأقسام» ومفيش له شيت بنفس الاسم في data.xlsx`); });
    const seen = Object.create(null), imgs = new Set();
    catSheets.forEach(c => rowsOf(c).forEach((r, i) => {
        const nm = str(r['الاسم']); if (!nm) return;
        const w = `${c} — ${nm}`, a = num(r['السعر الأساسي']), d = num(r['السعر بعد الخصم']);
        if (a <= 0 && d <= 0 && !variantsOf(r).some(v => v.p > 0)) { bad.push(`${w}: مفيش سعر (المنتج ده مش هيظهر للزبون)`); }
        else if (d > 0 && a > 0 && d >= a) warn.push(`${w}: «السعر بعد الخصم» (${d}) مش أقل من الأساسي (${a}) فالخصم مش هيظهر`);
        if (!str(r['الوحدة'])) warn.push(`${w}: الوحدة فاضية`);
        for (let i = 1; i <= MAXV; i++) { const vn = str(r['نوع ' + i]), vp = num(r['سعر ' + i]); if (!vn && vp) bad.push(`${w}: «سعر ${i}» مكتوب من غير «نوع ${i}»`); else if (vn && !vp && !num(r['السعر الأساسي'])) bad.push(`${w}: «نوع ${i}» من غير سعر ومفيش سعر أساسي`); }
        if (variantsOf(r).length && num(r['السعر بعد الخصم']) && num(r['السعر بعد الخصم']) < num(r['السعر الأساسي'])) warn.push(`${w}: «${str(r['الاسم'])}» عليه أنواع، فالخصم مش بيتطبق عليها (اكتب سعر كل نوع بعد الخصم)`);
        const sig = [nm, a, d, variantsOf(r).map(v => v.n + ':' + v.p).join('|')].join('~');
        (seen[nm] = seen[nm] || []).push({ c, a, sig });
        if (str(r['صورة'])) imgs.add(str(r['صورة']));
        for (let i = 1; i <= MAXV; i++) { const vi = str(r['صورة نوع ' + i]); if (vi) { if (!str(r['نوع ' + i])) warn.push(`${w}: «صورة نوع ${i}» مكتوبة من غير «نوع ${i}»`); else imgs.add(vi); } }
    }));
    rowsOf('الطلبات الجاهزة').forEach(r => {
        const nm = str(r['الاسم']); if (!nm) return; const w = `الطلبات الجاهزة — ${nm}`;
        if (readyRaw(r) <= 0) bad.push(`${w}: مفيش «سعر المنتج للكيلو» (الصنف ده مش هيظهر للزبون)`);
        if (str(r['صورة'])) imgs.add(str(r['صورة']));
    });
    Object.keys(seen).forEach(nm => { const L = seen[nm]; if (L.length < 2) return;
        const same = L.some((x, i) => L.some((y, j) => j > i && x.sig === y.sig));
        warn.push(`«${nm}» مكتوب ${L.length} مرات (${L.map(x => x.c + ' بسعر ' + (x.a || '؟')).join('، ')}) — مسموح: كل سطر كارت مستقل بسلته وسعره${same ? ' | ⚠ فيه سطرين متطابقين تمامًا (نفس السعر ونفس الأنواع) — لو مش مقصود احذف واحد' : ''}`); });
    bundlesData.concat(rowsOf('باقات العروض').filter(r => str(r['الباقة']))).forEach(r => parseBundleNames(r).forEach(x => { if (seen[x] && seen[x].length > 1) warn.push(`باقة «${str(r['الباقة'])}»: المنتج «${x}» مكتوب ${seen[x].length} مرات في الأقسام — الباقة هتاخد أول واحد`); if (!seen[x]) warn.push(`باقة «${str(r['الباقة'])}»: المنتج «${x}» مش موجود في أي قسم ظاهر`); }));
    if (window.__tmRenamed) warn.push(`شيت «${window.__tmRenamed[1]}» اتفهم إنه القسم «${window.__tmRenamed[0]}» بعد تغيير الاسم (الموقع كمّل بإعداداته). عشان يثبت: اكتب «${window.__tmRenamed[1]}» في عمود «القسم» في «إدارة الأقسام»`);
    { const dr = rowsOf('طرق التوصيل').filter(r => str(r['الاسم'])), seenD = {};
      if (rowsOf('طرق التوصيل').length && !dr.length) warn.push('شيت «طرق التوصيل» مفيهوش أي اسم — الموقع هيشتغل بالرسوم القديمة في «الإعدادات»');
      dr.forEach(r => { const k = str(r['الاسم']); if (seenD[k]) bad.push(`طرق التوصيل: الاسم «${k}» مكتوب مرتين`); seenD[k] = 1; if (str(r['السعر']) === '') warn.push(`طرق التوصيل — ${k}: «السعر» فاضي (هيتحسب 0 يعني مجاني)`); else if (num(r['السعر']) < 0) bad.push(`طرق التوصيل — ${k}: «السعر» رقم سالب`); });
      if (dr.length && dr.every(r => isNo(r['تفعيل']))) warn.push('طرق التوصيل: كل الطرق «تفعيل = لا» — مفيش رسوم توصيل هتتحسب'); }
    { const rg = {}; rowsOf('الطلبات الجاهزة').forEach(r => { const nm = str(r['الاسم']), tp = str(r['النوع']); if (!nm || !tp) return; const k = nm + ' ' + tp; if (rg[k]) bad.push(`الطلبات الجاهزة: «${nm}» نوع «${tp}» مكتوب مرتين`); rg[k] = 1; rg['#' + nm] = (rg['#' + nm] || 0) + 1; if (rg['#' + nm] === RD_MAXT + 1) warn.push(`الطلبات الجاهزة: «${nm}» ليه أكتر من ${RD_MAXT} أنواع — الموقع بيعرض أول ${RD_MAXT} بس`); }); }
    if (!allOffers.length) warn.push('مفيش أي منتج في «عروض اليوم» (اكتب نعم في عمود عروض اليوم)');
    if (!getCleanPhone(S['رقم الواتساب'])) bad.push('رقم الواتساب فاضي في الإعدادات — الطلبات مش هتتبعت');
    ['رابط فيسبوك', 'رابط إنستجرام', 'رابط تيك توك', 'رابط يوتيوب', 'رابط تيليجرام', 'رابط تويتر', 'رابط الخريطة'].forEach(k => { const v = str(S[k]); if (v && !/^https?:\/\//i.test(v)) warn.push(`«${k}» مكتوب بس مش بيبدأ بـ https:// فأيقونته مش هتظهر في الفوتر`); });
    { const ph = str(S['رقم التليفون المعروض']); if (ph && ph.replace(/\D/g, '').length < 7) warn.push('«رقم التليفون المعروض» مش رقم تليفون صالح — هيظهر سطر عادي من غير زرار اتصال أو نسخ'); }
    const httpImgs = []; ['السلايدر', 'أقسام سريعة', 'البنرات', 'مجلة العروض', 'الطلبات الجاهزة'].concat(catSheets).forEach(n => rowsOf(n).forEach(r => { Object.keys(r).forEach(h => { if (/^صورة/.test(h) && /^http:\/\//i.test(str(r[h]))) httpImgs.push(`${n}: ${str(r[h]).slice(0, 60)}`); }); }));
    httpImgs.slice(0, 8).forEach(x => bad.push(`رابط صورة بيبدأ بـ http:// (المتصفح بيمنعه، لازم https://) — ${x}`));
    ['السلايدر', 'أقسام سريعة', 'البنرات', 'مجلة العروض'].forEach(n => rowsOf(n).forEach(r => { if (str(r['صورة']) && !/^https?:/.test(str(r['صورة']))) imgs.add(str(r['صورة'])); }));
    ['أيقونة الموقع', 'صورة الهيرو', 'صورة الهيرو (موبايل)', 'صورة المنتج الافتراضية'].forEach(k => { if (str(S[k]) && str(S[k]) !== 'images/tm-icon.png') imgs.add(str(S[k])); });   // الأساسية بتتفحص تحت كتحذير
    const exists = (u) => fetch(u, { method: 'HEAD' }).then(r => r.ok && !/text\/html/i.test(r.headers.get('content-type') || '')).catch(() => false);   // لو الاستضافة رجّعت صفحة الموقع (HTML) بدل الصورة يبقى الصورة ناقصة
    await Promise.all(Array.from(imgs).filter(u => !/^(https?:|data:)/i.test(u)).map(u => exists(u).then(ok => { if (!ok) bad.push(`الصورة مش موجودة: ${u}`); })));
    const base = ['images/tm-icon.png', 'images/tm-share.png'];   // الوحيدين اللي اسمهم ثابت (أيقونة التطبيق + معاينة واتساب): ما بيترسموش بالكود
    await Promise.all(base.map(u => exists(u).then(ok => { if (!ok) warn.push(`الملف ${u} مش موجود في فولدر images — ${u.includes('icon') ? 'أيقونة التطبيق والتبويب (512×512): لحد ما ترفعها بيظهر رمز بديل مرسوم بالكود في تبويب المتصفح بس' : 'صورة معاينة الواتساب وجوجل (1200×630): لحد ما ترفعها اللينك بيتبعت من غير صورة'}`); })));
    const li = (a, c) => a.length ? a.map(x => `<li style="color:${c};margin:4px 0">${esc(x)}</li>`).join('') : '<li style="color:#DE5718">✔ مفيش مشاكل</li>';
    const m = document.createElement('div');
    m.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Cairo,sans-serif';
    m.innerHTML = `<div style="background:#fff;color:#3B2410;max-width:720px;width:100%;max-height:90vh;overflow:auto;border-radius:16px;padding:20px"><h2 style="margin:0 0 6px">🔎 فحص البيانات</h2><p style="margin:0 0 10px;opacity:.7">${allProducts.length} منتج • ${CATEGORIES.length} قسم • ${allOffers.length} في عروض اليوم</p><h3>❌ لازم تتصلح (${bad.length})</h3><ul>${li(bad, '#DE5718')}</ul><h3>⚠️ تنبيهات (${warn.length})</h3><ul>${li(warn, '#DE5718')}</ul><button style="padding:10px 22px;border:0;border-radius:10px;background:#DE5718;color:#fff;font:inherit;font-weight:800;cursor:pointer" data-x="close">إغلاق</button></div>`;
    m.querySelector('[data-x=close]').addEventListener('click', () => m.remove());
    document.body.appendChild(m);
    window.__tmCheck = { bad, warn };
}

function applySettings() {
    const name = str(S['اسم المتجر']) || 'ترولي ماركت';
    document.title = name + ' | Trolley Market — سوبر ماركت أونلاين وتوصيل لحد البيت';   // نفس العنوان اللي في index.html (جوجل بيشوف الاتنين)
    $('logo-name').textContent = name;
    $('logo-en').textContent = str(S['الاسم الإنجليزي']) || 'TROLLEY MARKET';
    applySEO(name);
    applyLogoTiming();
    // الألوان من الإكسيل (أي لون ناقص أو غلط بيتجاهل ويفضل الافتراضي)
    const hex = (v) => { const m = /^#?([0-9a-f]{6})$/i.exec(str(v)); return m ? '#' + m[1] : null; };
    const root = document.documentElement.style;
    const primary = hex(S['اللون الرئيسي']), secondary = hex(S['اللون الثانوي']);
    const bg = hex(S['لون الخلفية']), card = hex(S['لون البطاقات']), txt = hex(S['لون النص']);
    if (primary) {
        root.setProperty('--primary', primary); root.setProperty('--primary-dark', shade(primary, -0.2));
        root.setProperty('--primary-dm', shade(primary, 0.2)); root.setProperty('--primary-dark-dm', primary);
        const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = primary;
    }
    if (secondary) {
        root.setProperty('--secondary', secondary); root.setProperty('--secondary-dark', shade(secondary, -0.25));
        root.setProperty('--secondary-dm', shade(secondary, 0.15)); root.setProperty('--secondary-dark-dm', secondary);
    }
    [['لون السطر الملوّن في الهيرو', '--hero-accent'], ['لون زر الهيرو 1', '--hero-btn1'], ['لون زر الهيرو 2', '--hero-btn2'], ['لون شارة الهيرو', '--hero-badge'],
     ['لون خصم المنتجات', '--disc'], ['لون زر السلة العائمة', '--fab'], ['لون أيقونات نقاط الثقة', '--trust-ic']]
        .forEach(([k, v]) => { const c = hex(S[k]); if (c) root.setProperty(v, c); });
    if (bg) root.setProperty('--bg-color', bg);
    if (card) root.setProperty('--card-bg', card);
    if (txt) root.setProperty('--text-color', txt);
    const ann = str(S['شريط إعلان']);
    if (ann) { const b = $('announce-bar'); b.textContent = ann; b.style.display = 'block'; }
    if (str(S['أيقونة الموقع'])) {
        let link = document.querySelector("link[rel~='icon']");
        if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
        const vv = ((document.querySelector('script[src*="app.js"]') || {}).src || '').match(/[?&]v=([\w]+)/);   // نفس رقم النسخة عشان الأيقونة تتحدث عند الزائر
        link.href = S['أيقونة الموقع'] + (vv && /^images\//.test(S['أيقونة الموقع']) && !/\?/.test(S['أيقونة الموقع']) ? '?v=' + vv[1] : '');
        const pr = new Image(); pr.onerror = () => { link.type = 'image/svg+xml'; link.href = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#DE5718"/><g fill="none" stroke="#F4F1E9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 18h6l5 22h21l4-15H21"/></g><circle cx="27" cy="48" r="3.6" fill="#F4F1E9"/><circle cx="42" cy="48" r="3.6" fill="#F4F1E9"/></svg>'); }; pr.src = link.href;   // الملف مش مرفوع: رمز بديل مرسوم بالكود
    }
}

function applyUI() {
    const labels = { home: 'اسم صفحة الرئيسية', categories: 'اسم صفحة الأقسام', catalog: 'اسم صفحة المجلة', ready: 'اسم صفحة الجاهز' };
    const show = { catalog: 'إظهار صفحة المجلة', ready: 'إظهار صفحة الجاهز', categories: 'إظهار صفحة الأقسام' };
    Object.keys(labels).forEach(pg => {
        const name = str(S[labels[pg]]);
        const hide = show[pg] && isNo(S[show[pg]]);
        if (hide) HIDDEN_PAGES.add(pg);
        $$(`[data-target="${pg}"]`).forEach(a => {
            if (hide) { a.style.display = 'none'; return; }
            if (!name) return;
            const tn = Array.from(a.childNodes).reverse().find(n => n.nodeType === 3);
            if (tn) tn.textContent = name; else a.textContent = name;
        });
    });
    if (str(S['اسم صفحة المجلة'])) $('catalog-title').textContent = ' ' + str(S['اسم صفحة المجلة']);
    if (str(S['وصف الموقع'])) {
        let m = document.querySelector('meta[name="description"]');
        if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
        m.content = str(S['وصف الموقع']);
    }
    const ft = str(S['نص أسفل الموقع']);
    if (ft) { const f = $('site-footer'); f.innerHTML = esc(ft).replace(/\n/g, '<br>'); f.style.display = 'block'; }
    if (isYes(S['إظهار زر واتساب العائم']) && getCleanPhone(S['رقم واتساب التواصل'] || S['رقم الواتساب'])) {
        const w = $('wa-float'); w.href = 'https://wa.me/' + getCleanPhone(S['رقم واتساب التواصل'] || S['رقم الواتساب']) + '?text=' + encodeURIComponent(str(S['رسالة زر واتساب العائم']) || 'مرحباً، عندي استفسار');
        w.style.display = 'flex';
    }
}

/* ---------- التنقل (روابط # تدعم زر الرجوع) ---------- */
const PAGES = ['home', 'categories', 'catalog', 'ready', 'orders'];
let currentRoute = 'home';
try { history.scrollRestoration = 'manual'; } catch (e) { }
try {
    const nav0 = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    const isReload = nav0.type === 'reload' || nav0.type === 'back_forward';
    sessionStorage.removeItem('tm_route');
    if (isReload) { if (location.hash) history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0, 0); }
    else currentRoute = dec(location.hash.replace(/^#/, '')) || 'home';
} catch (e) { } const HIDDEN_PAGES = new Set();
// التنقل بدون تغيير الرابط: الرابط يفضل نظيف (الدومين فقط) وزر الرجوع شغال
function goHref(href) {
    if (/^https?:\/\//i.test(href)) { window.open(href, '_blank', 'noopener'); return; }   // رابط خارجي (من السلايدر): يتفتح في تبويب جديد بدل ما يرجّع للرئيسية
    const h = dec(href.replace(/^#/, ''));
    if (h.startsWith('search=')) {
        toggleSearch(true); const nm = h.slice(7); $('search-input').value = nm; performSearch();
        const ex = allProducts.filter(p => str(p['الاسم']) === nm.trim());          // رابط «منتج» من السلايدر/البنر/الأقسام السريعة: يفتح المنتج نفسه (ولو الاسم متكرر بيفتح كلهم)
        if (ex.length) $('search-results').innerHTML = gridHTML(ex);
    }
    else navigate(h);
}
function navigate(r) {
    r = r.replace(/^#/, '');
    history.pushState({ r }, '', location.pathname + location.search);
    route(r);
}
function route(r) {
    if (r !== undefined) currentRoute = r;
    const parts = String(currentRoute).split('/');   // currentRoute متخزن مفكوك الترميز دايمًا (فك تاني كان بيكسر أسماء فيها %)
    const page = PAGES.includes(parts[0]) && !HIDDEN_PAGES.has(parts[0]) ? parts[0] : 'home';
    const sub = parts.slice(1).join('/');
    $$('.page-view').forEach(el => el.style.display = 'none');
    $('page-' + page).style.display = 'block';
    $$('.nav-links a, .mobile-top-nav a').forEach(a => a.classList.toggle('active', a.dataset.target === page));
    if (page === 'categories') renderCategories(sub || 'الكل');
    if (page === 'orders') renderOrdersPage();
    closeOverlays();
    if (page === 'home' && sub === 'offers' && $('today-offers')) $('today-offers').scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ---------- السلايدر: scroll-snap أصلي + لف دائري حقيقي (نسخة من أول وآخر شريحة بتتبدّل بعد ما السحب يقف، فمفيش رجوع للأول) ---------- */
function buildSlider() {
    const wrap = $('slider-wrap'), el = $('main-swipe-slider');
    const N = sliderData.length;
    if (!N) { wrap.style.display = 'none'; return; }
    const slideHTML = (s, i, clone) => {
        const type = str(s['نوع الاستهداف']) || 'قسم', cat = str(s['القسم_المستهدف']), href = targetHref(type, cat);
        const ov = ovHTML(str(s['العنوان']), str(s['العنوان الفرعي']), str(s['نص الزر']));
        const badge = ov || ((cat && type === 'قسم' && !isNo(S['إظهار اسم القسم على السلايدر'])) ? `<div class="glass-badge">${esc(cat)}</div>` : '');
        return `<div class="slide-item" data-i="${i}"${clone ? ' data-clone="1" aria-hidden="true"' : ''}${href ? ` data-href="${esc(href)}"` : ''}><img src="${esc(s['صورة'] || artSvg(1200, 600, i))}" data-seed="${i}" alt="${esc(s['الاسم'] || '')}" draggable="false" decoding="async">${badge}</div>`;
    };
    const real = sliderData.map((s, i) => slideHTML(s, i, false)).join('');
    el.innerHTML = N > 1 ? slideHTML(sliderData[N - 1], N - 1, true) + real + slideHTML(sliderData[0], 0, true) : real;
    $('slider-dots').innerHTML = N > 1 ? sliderData.map((_, i) => `<button data-dot="${i}" aria-label="شريحة ${i + 1}"></button>`).join('') : '';
    $$('.slider-arrow').forEach(b => b.style.display = N > 1 ? '' : 'none');
    if (N < 2) return;

    const gen = window.__slGen = (window.__slGen || 0) + 1;
    const kids = () => Array.from(el.children), reals = () => kids().filter(c => !c.dataset.clone);
    const delta = (c) => { const r = c.getBoundingClientRect(), b = el.getBoundingClientRect(); return (r.left + r.width / 2) - (b.left + b.width / 2); };
    const nearest = () => kids().reduce((best, c) => Math.abs(delta(c)) < Math.abs(delta(best)) ? c : best, el.children[0]);
    const goTo = (c, smooth = true) => {
        if (!c) return;
        if (smooth) { el.scrollBy({ left: delta(c), behavior: 'smooth' }); return; }
        el.classList.add('anim'); el.scrollLeft += delta(c); void el.offsetWidth; el.classList.remove('anim');   // قفزة فورية: بنوقف الـsnap لحظة عشان المتصفح ما يوقفنا في نص الطريق
    };
    const setDots = () => { const i = +nearest().dataset.i; $$('#slider-dots button').forEach((d, k) => d.classList.toggle('active', k === i)); };
    let pauseUntil = 0, rafT = 0, idleT = 0, dragging = false, touching = false, startX = 0, startScroll = 0, moved = 0;

    /* لما السحب يقف وإحنا على نسخة، نقفز لنفس الشريحة الحقيقية (الشكل واحد فمش بيبان) */
    const settle = () => {
        if (window.__slGen !== gen || dragging || touching) return;
        const c = nearest();
        if (c.dataset.clone) { const r = reals().find(x => x.dataset.i === c.dataset.i); if (r) goTo(r, false); }
    };
    el.addEventListener('scroll', () => {
        if (!rafT) rafT = requestAnimationFrame(() => { rafT = 0; setDots(); });
        clearTimeout(idleT); idleT = setTimeout(settle, 110);
    }, { passive: true });
    el.addEventListener('touchstart', () => { touching = true; pauseUntil = Date.now() + 3000; }, { passive: true });
    const tEnd = () => { touching = false; pauseUntil = Date.now() + 3000; clearTimeout(idleT); idleT = setTimeout(settle, 160); };
    el.addEventListener('touchend', tEnd, { passive: true });
    el.addEventListener('touchcancel', tEnd, { passive: true });

    /* سحب بالماوس (الكمبيوتر) */
    el.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        dragging = true; moved = 0; startX = e.clientX; startScroll = el.scrollLeft; pauseUntil = Date.now() + 3000;
        el.classList.add('dragging');
    });
    window.addEventListener('mousemove', (e) => {
        if (window.__slGen !== gen || !dragging) return;
        const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx)); el.scrollLeft = startScroll - dx;
    });
    window.addEventListener('mouseup', () => {
        if (window.__slGen !== gen || !dragging) return;
        dragging = false; const c = nearest(); el.classList.remove('dragging'); goTo(c); pauseUntil = Date.now() + 3000;
    });
    el.addEventListener('click', (e) => { if (moved > 5) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);

    /* الأسهم والنقاط */
    const step = (dir) => { const c = nearest(), n = dir > 0 ? c.nextElementSibling : c.previousElementSibling; goTo(n || c); };
    $$('.slider-arrow').forEach(b => b.addEventListener('click', () => { pauseUntil = Date.now() + 3000; settle(); step(b.dataset.slider === 'next' ? 1 : -1); }));
    $('slider-dots').addEventListener('click', (e) => {
        const d = e.target.closest('[data-dot]'); if (!d) return;
        pauseUntil = Date.now() + 3000; goTo(reals()[+d.dataset.dot]);
    });

    /* تشغيل تلقائي */
    const inView = () => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    const every = Math.max(2, num(S['مدة الانتقال بالثواني']) || 3) * 1000;
    if (window.__sliderTimer) clearInterval(window.__sliderTimer);
    if (!isNo(S['تشغيل السلايدر تلقائياً'])) window.__sliderTimer = setInterval(() => {
        if (document.hidden || !inView() || dragging || touching || Date.now() < pauseUntil || wrap.offsetParent === null) return;
        settle(); step(1);
    }, every);

    let lastW = el.clientWidth, rt;
    window.addEventListener('resize', () => { if (window.__slGen !== gen) return; clearTimeout(rt); rt = setTimeout(() => { if (el.clientWidth !== lastW) { lastW = el.clientWidth; goTo(nearest(), false); } }, 150); });
    requestAnimationFrame(() => { goTo(reals()[0], false); setDots(); });   // نبدأ على أول شريحة حقيقية (بعد النسخة)
}

/* ---------- الأقسام السريعة: مربعات بصور من غير أسماء، شريط دائري بيلف لوحده ناحية الشمال (بنفس اتجاه السلايدر)، أول مربع على اليمين.
   الشريط transform مش scroll: اللفّة متصلة من الاتجاهين (نسخ في الآخر بس)، وتتسحب بالماوس أو الصباع، وعجلة الماوس الأفقية، وأسهم على الكمبيوتر. بتقف لما الماوس عليها أو الزبون ماسكها وبتكمّل لوحدها بعد ثواني. ---------- */
const PAGE_ICO = { 'الرئيسية': 'home', 'كل الأقسام': 'all', 'كل المنتجات': 'grocery', 'عروض اليوم': 'tag', 'الطلبات الجاهزة': 'box' };
function qlArt(item) {   // مربع من غير صورة: أيقونة القسم أو الصفحة، أو صورة المنتج (لو الهدف منتج وله صورة)
    const type = str(item['نوع الاستهداف']), v = str(item['القسم_المستهدف']);
    if (type === 'قسم') return { k: PAGE_ICO[v] || catIconKey(v) };
    if (type === 'منتج') { const p = allProducts.find(x => str(x['الاسم']) === v); return p ? { k: catIconKey(catOfP(p)), img: p.soldOut ? '' : str(p['صورة']) } : { k: 'grocery' }; }
    return { k: 'grocery' };
}
const phIco = (k) => `<div class="ph-frame">${window.TMI ? TMI.use(k, 'ph-ic') : ''}</div>`;
function renderQuickLinks() {
    const wrap = $('quick-wrap'), c = $('quick-links-container'), bPrev = $('ql-prev'), bNext = $('ql-next');
    if (c.__qlStop) c.__qlStop();
    const n = quickLinksData.length;
    if (!n) { wrap.style.display = 'none'; return; }
    wrap.style.display = '';
    const mk = (item, i, clone) => {
        const href = targetHref(item['نوع الاستهداف'], item['القسم_المستهدف']), a = qlArt(item);
        const off = (window.TM_DISABLED || []).includes(str(item['القسم_المستهدف']));
        const own = str(item['صورة']), img = own || a.img || '';
        const nm = CATEGORIES.includes(str(item['الاسم'])) ? catLabel(str(item['الاسم'])) : str(item['الاسم']);
        return `<a class="ql-tile${off ? ' off' : ''}${!own && a.img ? ' prod' : ''}" data-i="${i}" data-ico="${a.k}"${clone ? ' data-clone="1" aria-hidden="true" tabindex="-1"' : ''} aria-label="${esc(nm)}" title="${esc(nm)}" draggable="false"${href ? ` href="${esc(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : ''}` : ''}>${img ? `<img class="ql-img" src="${esc(img)}" alt="" draggable="false" decoding="async">` : phIco(a.k)}${off ? '<em class="ql-off">غير متوفر حاليًا</em>' : ''}</a>`;
    };
    c.innerHTML = `<div class="ql-track">${quickLinksData.map((q, i) => mk(q, i, false)).join('')}</div>`;
    const track = c.firstChild, gen = window.__qlGen = (window.__qlGen || 0) + 1, ac = new AbortController(), sg = { signal: ac.signal };
    let raf = 0, ro = null, P = 0, step = 0, speed = 0, off = 0, vel = 0, tween = null, pauseUntil = 0, hovering = false, dragging = false, blockClick = false, kClones = 0;
    c.__qlStop = () => { cancelAnimationFrame(raf); ac.abort(); if (ro) ro.disconnect(); bPrev.hidden = bNext.hidden = true; };
    const secPerTile = Math.max(0.4, num(S['مدة حركة الأقسام السريعة بالثواني']) || 2.0);
    const auto = !isNo(S['تحريك الأقسام السريعة']), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const apply = () => { track.style.transform = P ? `translate3d(${off}px,0,0)` : ''; };   // off موجبة = الشريط بيتزحلق يمين وبتظهر مربعات جديدة من الشمال
    const wrapOff = () => { off = ((off % P) + P) % P; };
    const pause = (ms) => { pauseUntil = Math.max(pauseUntil, Date.now() + ms); };
    const setClones = (k) => {
        if (k === kClones) return; kClones = k;
        track.querySelectorAll('[data-clone]').forEach(x => x.remove());
        if (k) track.insertAdjacentHTML('beforeend', Array.from({ length: k }, (_, i) => mk(quickLinksData[i % n], i % n, true)).join(''));
    };
    const layout = () => {                                   // بيتنادى لما الحجم يتغيّر أو الصفحة تظهر (الرئيسية ممكن تكون مخفية وقت الرسم)
        if (window.__qlGen !== gen || !c.isConnected) return;
        const vw = c.clientWidth, t0 = track.querySelector('.ql-tile');
        if (!vw || !t0) return;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        step = t0.offsetWidth + gap;
        const full = n * step - gap;
        if (full <= vw + 2) {                                // كلهم ظاهرين: ساكنين في النص من غير سحب
            setClones(0); P = 0; off = 0; vel = 0; apply(); c.classList.add('still'); bPrev.hidden = bNext.hidden = true; return;
        }
        c.classList.remove('still');
        setClones(Math.ceil(vw / step) + 1);
        const old = P; P = n * step; speed = step / secPerTile;
        if (old) off = off / old * P; wrapOff(); apply();    // لو المقاس اتغيّر نحافظ على نفس المكان
        bPrev.hidden = bNext.hidden = false;
    };
    const inView = () => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
    let last = 0;
    const frame = (ts) => {
        if (window.__qlGen !== gen || !c.isConnected) return;
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.1, (ts - (last || ts)) / 1000); last = ts;
        if (!P || dragging) return;
        if (tween) {
            const p = Math.min(1, (ts - tween.t0) / tween.dur), e = 1 - Math.pow(1 - p, 3);
            off = tween.from + (tween.to - tween.from) * e; wrapOff(); apply();
            if (p >= 1) tween = null;
        } else if (Math.abs(vel) > 10) {                     // كمّل بعد ما سيب السحب وهدّي تدريجي
            off += vel * dt; vel *= Math.pow(0.02, dt); wrapOff(); apply();
        } else if (auto && !reduce && !document.hidden && !hovering && Date.now() >= pauseUntil && inView()) {
            off += speed * dt; wrapOff(); apply();
        }
    };
    /* سحب: ماوس وصباع وقلم بنفس الكود. أقل من 6 بكسل = ضغطة عادية تفتح اللينك */
    let pid = null, sx = 0, sOff = 0, moved = false, samples = [];
    c.addEventListener('pointerdown', (e) => {
        if (!P || (e.pointerType === 'mouse' && e.button !== 0)) return;
        pid = e.pointerId; sx = e.clientX; sOff = off; moved = false; vel = 0; tween = null; samples = [[e.timeStamp, e.clientX]]; pause(3000);
    }, sg);
    c.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pid) return;
        const dx = e.clientX - sx;
        if (!moved) { if (Math.abs(dx) < 6) return; moved = true; dragging = true; c.classList.add('drag'); try { c.setPointerCapture(pid); } catch (_) { } }
        off = sOff + dx; wrapOff(); apply();   // الشريط بيمشي مع الإصبع/الماوس
        samples.push([e.timeStamp, e.clientX]); if (samples.length > 6) samples.shift();
    }, sg);
    const up = (e) => {
        if (e.pointerId !== pid) return;
        pid = null; pause(3000);
        if (!moved) return;
        dragging = false; c.classList.remove('drag'); blockClick = true; setTimeout(() => { blockClick = false; }, 120);
        const a = samples[0], b = samples[samples.length - 1], dt = (b[0] - a[0]) / 1000;
        vel = e.type === 'pointerup' && dt > 0.01 && (e.timeStamp - b[0]) < 80 ? Math.max(-2500, Math.min(2500, (b[1] - a[1]) / dt)) : 0;
    };
    c.addEventListener('pointerup', up, sg); c.addEventListener('pointercancel', up, sg);
    c.addEventListener('click', (e) => { if (blockClick) { e.preventDefault(); e.stopPropagation(); } }, { signal: ac.signal, capture: true });
    c.addEventListener('dragstart', (e) => e.preventDefault(), sg);
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; }, sg);
    c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovering = false; pause(700); } }, sg);
    c.addEventListener('wheel', (e) => {                      // سحبة أفقية بالتاتش باد أو Shift + العجلة. العجلة العادية بتنزّل الصفحة زي ما هي
        if (!P) return;
        let dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
        if (!dx) return;
        if (e.deltaMode === 1) dx *= 16;
        e.preventDefault(); off -= dx; wrapOff(); apply(); vel = 0; tween = null; pause(3000);
    }, { signal: ac.signal, passive: false });
    c.addEventListener('scroll', () => { c.scrollLeft = 0; }, sg);   // المتصفح ممكن يحرّك الحاوية لوحده لما تركّز بالكيبورد: بنرجّعها ونتحكّم إحنا
    c.addEventListener('focusin', (e) => {
        const t = e.target.closest && e.target.closest('.ql-tile'); if (!t || !P) return;
        const pos = (+t.dataset.i) * step, tw = t.offsetWidth, vw = c.clientWidth;
        let d = 0; const rel = ((pos - off) % P + P) % P;    // مكان المربع من حافة اليمين المرئية
        if (rel > P - tw) d = rel - P - 8; else if (rel + tw > vw) d = rel + tw - vw + 8;
        if (d) { off += d; wrapOff(); apply(); }
        pause(3000);
    }, sg);
    const go = (dir) => { if (!P) return; vel = 0; tween = { from: off, to: off + dir * step * 2, t0: performance.now(), dur: 480 }; pause(3500); };
    bPrev.onclick = () => go(-1); bNext.onclick = () => go(1);
    if ('ResizeObserver' in window) { ro = new ResizeObserver(() => layout()); ro.observe(c); } else window.addEventListener('resize', layout, sg);
    layout();
    raf = requestAnimationFrame(frame);
}

/* ---------- البنرات ---------- */
// «يودّي على» (قايمة اختيار) + «منتج أو رابط» (للمنتج المعيّن والرابط الخارجي بس) ← نوع + قيمة
const PAGE_TARGETS = { 'الرئيسية': '#home', 'كل الأقسام': '#categories', 'كل المنتجات': '#catalog', 'عروض اليوم': '#home/offers', 'الطلبات الجاهزة': '#ready' };
function tgtOf(r) {
    const k = str(r['يودّي على']), x = str(r['منتج أو رابط']);
    if (k === 'منتج معيّن') return { type: 'منتج', value: x };
    if (k === 'رابط خارجي') return { type: 'رابط', value: x };
    return { type: 'قسم', value: k };
}
const normT = r => { const t = tgtOf(r); r['نوع الاستهداف'] = t.type; r['القسم_المستهدف'] = t.value; return r; };   // الباقي في الكود بيقرا الاتنين دول
function targetHref(type, value) {
    value = str(value); type = str(type) || 'قسم';
    if (!value) return null;
    if (type === 'قسم') return PAGE_TARGETS[value] || catHref(value);
    if (type === 'منتج') return '#search=' + encodeURIComponent(value);
    if (type === 'رابط') return /^(https?:\/\/|#)/i.test(value) ? value : null;
    return null;
}
const ovHTML = (t, s2, b) => (t || s2 || b) ? `<div class="ban-ov">${t ? `<b>${esc(t)}</b>` : ''}${s2 ? `<span>${esc(s2)}</span>` : ''}${b ? `<em>${esc(b)}</em>` : ''}</div>` : '';
function applyBanners() {
    [['رئيسي_علوي', 'banner-top', 'sec-banner-top'], ['مقسم_يمين', 'banner-split1'], ['مقسم_يسار', 'banner-split2'], ['مقسم_يمين_2', 'banner-split3'], ['مقسم_يسار_2', 'banner-split4'], ['رئيسي_ثابت', 'banner-main', 'sec-banner-main']].forEach(([key, id, sec], bi) => {
        const a = $(id), b = bannersData[key], holder = sec ? $(sec) : a.parentElement;
        if (key === 'رئيسي_ثابت' && isNo(S['إظهار البنر السفلي'])) { holder.style.display = 'none'; return; }
        if (!b || (!b.img && !b.title && !b.sub && !b.btn && !b.value) || (window.__tmAlive && !window.__tmAlive(b.type, b.value))) { holder.style.display = 'none'; return; }
        { const bim = a.querySelector('img'); bim.dataset.seed = bi + 3; bim.src = b.img || artSvg(1200, 600, bi + 3); } a.insertAdjacentHTML('beforeend', ovHTML(b.title, b.sub, b.btn));
        let href = targetHref(b.type, b.value);
        if (href) { a.setAttribute('href', href); a.style.cursor = 'pointer'; if (/^https?:/.test(href)) a.setAttribute('target', '_blank'); }
    });
    const okB = (k) => bannersData[k] && (!window.__tmAlive || window.__tmAlive(bannersData[k].type, bannersData[k].value));
    if (!['مقسم_يمين', 'مقسم_يسار', 'مقسم_يمين_2', 'مقسم_يسار_2'].some(okB)) $('sec-banner-split').style.display = 'none';
}

/* ---------- المجلة ---------- */
const parseBundleNames = (r) => str(r['المنتجات']).split(/[,،\n]+/).map(x => x.trim()).filter(Boolean).map(x => { const m2 = x.match(/^(.*?)\s*[x×*:]\s*(\d+)$/i); return m2 ? m2[1].trim() : x; });
function parseBundle(r) {
    const items = str(r['المنتجات']).split(/[,،\n]+/).map(x => x.trim()).filter(Boolean).map(x => { const m2 = x.match(/^(.*?)\s*[x×*:]\s*(\d+)$/i); return m2 ? { name: m2[1].trim(), qty: +m2[2] } : { name: x, qty: 1 }; });
    let old = 0, ok = items.length > 0;
    items.forEach(it => { const p = allProducts.find(z => str(z['الاسم']) === it.name); if (!p || p.soldOut) ok = false; else { it.price = priceInfo(p).price; old += it.price * it.qty; } });
    return { name: str(r['الباقة']), desc: str(r['وصف']), items, old, price: num(r['سعر الباقة']), ok };
}
function bundlesHTML() {
    if (isNo(S['إظهار باقات العروض']) || !bundlesData.length) return '';
    const c = esc(cur());
    return `<section class="bundles"><div class="section-header sh-offer" data-pt="1">${TMI.svg('gift','fx-cico-i')}<h3>باقات العروض</h3></div><div class="bundles-grid">${bundlesData.map((r, i) => { const b = parseBundle(r), save = Math.round(b.old - b.price);
        return `<article class="bundle"><div class="bundle-top"><h3>${esc(b.name)}</h3>${save > 0 ? `<span class="bundle-save">وفّر ${fmt(save)} ${c}</span>` : ''}</div>${b.desc ? `<p class="bundle-desc">${esc(b.desc)}</p>` : ''}<ul>${b.items.map(it => `<li><span>${esc(it.name)}</span><b>× ${it.qty}</b></li>`).join('')}</ul><div class="bundle-foot"><div>${save > 0 ? `<s>${fmt(b.old)} ${c}</s>` : ''}<strong>${fmt(b.price)} ${c}</strong></div><button class="bundle-add" data-bundle="${i}" ${b.ok ? '' : 'disabled'}>${b.ok ? 'أضف الباقة للسلة' : 'غير متاحة حالياً'}</button></div></article>`; }).join('')}</div></section>`;
}
document.addEventListener('click', (e) => {
    const bt = e.target.closest('.bundle-add'); if (!bt) return;
    const b = parseBundle(bundlesData[+bt.dataset.bundle]); if (!b.ok) return;
    const inc = b.items.map(it => it.name + '×' + it.qty).join('، '), base = /^باقة/.test(b.name) ? b.name : 'باقة ' + b.name, key = cartKey(base, inc), ex = cart.find(x => x.key === key);
    if (ex) ex.qty = Math.min(maxQ(), ex.qty + 1); else if (cart.length >= 100) return toast('الحد الأقصى 100 صنف في الطلب الواحد'); else cart.push({ key, base, variant: inc, name: `${base} (${inc})`, price: b.price, qty: 1 });
    saveCart(); updateCartUI(); toast('✓ تمت إضافة الباقة للسلة');
});
function renderCatalog() {
    const c = $('catalog-pages-container'), bh = bundlesHTML();
    if (!catalogData.length) { c.innerHTML = bh || '<p>لا توجد صور في مجلة العروض حالياً.</p>'; return; }
    const rows = catalogData.slice().sort((a, b) => num(a['رقم_الصفحة']) - num(b['رقم_الصفحة']));
    c.innerHTML = `<div class="mag2">
        <div class="section-header sh-offer" data-pt="1">${TMI.svg('tag','fx-cico-i')}<h3>${esc(str(S['اسم صفحة المجلة']) || 'العروض')}</h3></div>
        <div class="mag-stack">${rows.map((p, i) => `<figure class="mag2-page"><img src="${esc(p['صورة'] || artSvg(800, 1130, i))}" data-seed="${i}" alt="صفحة ${i + 1}" data-action="lightbox" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></figure>`).join('')}</div>
    </div>` + bh;
}

/* ---------- بيانات جوجل (JSON-LD): محل بقالة بيوصّل لمناطق. المناطق من شيت الإعدادات «مناطق التوصيل» (غيّرها براحتك: فيصل ← الجيزة ← مصر) ---------- */
const SITE_URL = 'https://trolley-market.page';
/* حركة السلة في اللوجو: بتمشي بسرعة ثابتة (مدة المشوار = 0.9375 × «مدة تبديل اسم المتجر بالثواني»، يعني 3.75 ث) وبعدين بتقف وتلف «وقفة السلة عند كل طرف» (افتراضي 3.5 ث) وترجع. الدورة = مشوارين + وقفتين، وكل الـkeyframes بتتبني هنا بالنسب الصح */
function applyLogoTiming() {
    const sw = Math.max(2, num(S['مدة تبديل اسم المتجر بالثواني']) || 4), pv = str(S['وقفة السلة عند كل طرف بالثواني']);
    const P = pv === '' ? 3.5 : Math.min(10, Math.max(0, parseFloat(pv.replace(',', '.')) || 0)), M = sw * 0.9375, T = 2 * M + 2 * P;
    document.documentElement.style.setProperty('--swap', T.toFixed(2) + 's');
    const pc = (t) => (Math.min(100, Math.max(0, t / T * 100))).toFixed(3) + '%';
    const R = 'translate(calc(-50% + var(--dx,0px)),-50%)', Lf = 'translate(-50%,-50%)';
    const t0 = Math.min(0.05, P * 0.1), t1 = Math.min(0.22, P * 0.4);   // لفّة العربة (أقل من ربع ثانية) في أول كل وقفة
    const cart = [[0, R + ' scaleX(1)'], [t0, R + ' scaleX(1)'], [t1, R + ' scaleX(-1)'], [P, R + ' scaleX(-1)'], [P + M, Lf + ' scaleX(-1)'], [P + M + t0, Lf + ' scaleX(-1)'], [P + M + t1, Lf + ' scaleX(1)'], [2 * P + M, Lf + ' scaleX(1)'], [T, R + ' scaleX(1)']];
    const kf = (name, stops, prop) => `@keyframes ${name}{${stops.map(([t, v]) => `${pc(t)}{${prop}:${v}}`).join('')}}`;
    const hide = 'inset(0 0 0 100%)', show = 'inset(0 0 0 0)', hideE = 'inset(0 100% 0 0)';
    const man = [[0, '#DE5718'], [P + M * 0.147, '#DE5718'], [P + M * 0.232, '#5A3114'], [2 * P + M - Math.min(0.3, P), '#5A3114'], [2 * P + M + M * 0.061, '#DE5718'], [T, '#DE5718']];
    let el = document.getElementById('lg-kf'); if (!el) { el = document.createElement('style'); el.id = 'lg-kf'; document.head.appendChild(el); }
    el.textContent = kf('lgCart2', cart, 'transform') + kf('lgClipA', [[0, hide], [P, hide], [P + M, show], [2 * P + M, show], [T, hide]], 'clip-path') + kf('lgClipE', [[0, show], [P, show], [P + M, hideE], [2 * P + M, hideE], [T, show]], 'clip-path') + kf('manCol', man, 'color');
}
function applySEO(name) {
    try {
        const old = document.getElementById('ld-store'); if (old) old.remove();
        const areas = str(S['مناطق التوصيل']).split(/[،,\n]/).map(x => x.trim()).filter(Boolean);
        const d = getCleanPhone(S['رقم التليفون المعروض']);
        const same = ['رابط فيسبوك', 'رابط إنستجرام', 'رابط تيك توك', 'رابط يوتيوب', 'رابط تيليجرام', 'رابط تويتر'].map(k => str(S[k])).filter(u => /^https:\/\//i.test(u));
        const ld = { '@context': 'https://schema.org', '@type': 'GroceryStore', name, alternateName: 'Trolley Market', url: SITE_URL + '/',
            image: SITE_URL + '/images/tm-share.png', logo: SITE_URL + '/images/tm-icon.png', description: 'سوبر ماركت أونلاين: اطلب من واتساب وبنوصّل لحد البيت.' };
        if (/^20\d{10}$/.test(d)) ld.telephone = '+' + d;
        if (areas.length) ld.areaServed = areas.map(a => ({ '@type': 'AdministrativeArea', name: a }));
        if (same.length) ld.sameAs = same;
        const el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'ld-store'; el.textContent = JSON.stringify(ld);
        document.head.appendChild(el);
    } catch (e) {}
}
/* ---------- صفحة الطلبات الجاهزة (خضار مجهّز): كل صف في شيت «الطلبات الجاهزة» = كارت كبير. السعر النهائي للكيلو = سعر الكيلو قبل التجهيز + سعر التجهيز، والزبون بيطلب بالكيلو قبل التجهيز ---------- */
const RD_PFX = 'جاهز: ';
const isReadySku = (v) => String(v || '').startsWith(RD_PFX);
const RD_MAXT = 3;   // أقصى عدد أنواع للصنف الواحد (كبيرة / وسط / صغيرة)
const readyRaw = (r) => num(str(r['سعر المنتج للكيلو']) !== '' ? r['سعر المنتج للكيلو'] : r['سعر الكيلو قبل التجهيز']);
/* كل صف = صنف. صفوف بنفس الاسم وليها «النوع» (كبيرة / وسط / صغيرة، لحد 3) = كارت واحد بمربعات صغيرة، تحت كل نوع سعره. اسم الصنف في السلة والفاتورة = الاسم + النوع (كوسة متقورة كبيرة) */
function readyRows(rows) {
    const used = Object.create(null), items = [];
    rows.filter(r => str(r['الاسم']) && !isNo(r['متوفر'])).forEach(r => {
        const group = str(r['الاسم']), type = str(r['النوع']).slice(0, 40), name = type ? group + ' ' + type : group, raw = readyRaw(r), prep = Math.max(0, num(r['سعر التجهيز للكيلو'])), pn = str(r['اسم التجهيز']) || 'التجهيز';
        used[name] = (used[name] || 0) + 1;
        items.push({ name, group, type, sku: RD_PFX + name + (used[name] > 1 ? ' #' + used[name] : ''), desc: str(r['الوصف']), img: str(r['صورة']), badge: str(r['شارة']).slice(0, 30), eta: str(r['مدة التجهيز']), raw, prep, pn, price: Math.round((raw + prep) * 100) / 100, variant: 'الكيلو قبل ' + pn });
    });
    const groups = [], by = Object.create(null);
    items.filter(x => x.raw > 0).forEach(x => { if (!x.type) { groups.push([x]); return; } if (by[x.group]) { if (by[x.group].length < RD_MAXT) by[x.group].push(x); } else { by[x.group] = [x]; groups.push(by[x.group]); } });
    return groups;
}
function readyCardHTML(g, i, gi) {
    const x = g[i], multi = g.length > 1, c = esc(cur()), pn = esc(x.pn), inCart = cart.some(k => k.sku === x.sku), title = multi ? x.group : x.name;
    const img = x.img || (g.find(y => y.img) || {}).img || '';
    const types = multi ? `<div class="rd-types" style="--n:${g.length}" role="radiogroup" aria-label="اختار النوع">${g.map((y, k) => `<button type="button" class="rd-type${k === i ? ' on' : ''}${cart.some(z => z.sku === y.sku) ? ' inc' : ''}" role="radio" aria-checked="${k === i}" data-rt="${k}" data-sku="${esc(y.sku)}"><span>${esc(y.type)}</span><b>${fmt(y.price)} ${c}</b></button>`).join('')}</div>` : `<p class="rd-price"><b>${fmt(x.price)} ${c}</b> <small>للكيلو</small></p>`;
    const calc = x.prep > 0 ? `<p class="rd-calc"><span>سعر المنتج <b>${fmt(x.raw)}</b></span><span>سعر ${pn} <b>${fmt(x.prep)}</b></span>${multi ? `<span>الإجمالي <b>${fmt(x.price)} ${c}</b></span>` : ''}</p>` : '';
    const eta = x.eta ? `<p class="rd-eta"><i class="fas fa-clock" aria-hidden="true"></i><span>مدة التجهيز</span><b>${esc(x.eta)}</b></p>` : '';
    return `<div class="product-card rd-card${inCart ? ' in-cart' : ''}" data-g="${gi}" data-name="${esc(x.name)}" data-sku="${esc(x.sku)}" data-price="${x.price}" data-variant="${esc(x.variant)}" data-frac="1">`
        + `<div class="pimg rd-img"><div class="in-cart-badge"><i class="fas fa-check"></i> مضاف</div>${x.badge ? `<span class="rd-badge">${esc(x.badge)}</span>` : ''}<img class="rd-photo" src="${esc(img || artSvg(1200, 900, gi))}" data-seed="${gi}" alt="${esc(title + (multi ? ' ' + x.type : ''))}" loading="lazy" decoding="async"></div>`
        + `<div class="rd-body"><h3 class="rd-title">${esc(title)}</h3>${types}${x.desc ? `<p class="rd-text">${esc(x.desc)}</p>` : ''}${calc}${eta}</div>`
        + `<div class="rd-qlbl">الكمية بالكيلو</div>`
        + `<div class="rd-actions"><div class="qty-controls"><button class="qty-btn" data-q="1" aria-label="زيادة">+</button><input type="number" class="qty-input" value="1" step="any" readonly><button class="qty-btn" data-q="-1" aria-label="نقص">-</button></div><button class="add-to-cart-btn">${esc(str(S['نص زر إضافة للسلة']) || 'إضافة للسلة')}</button></div></div>`;
}
function renderReady() {
    const g = $('rd-grid'); if (!g) return;
    $('rd-title').textContent = str(S['عنوان صفحة الجاهز']) || 'الطلبات الجاهزة';
    const put = (id, v, icon) => { const el = $(id), t = str(v); el.style.display = t ? '' : 'none'; el.innerHTML = t ? (icon ? `<i class="${icon}" aria-hidden="true"></i><span>${esc(t)}</span>` : esc(t)) : ''; };
    put('rd-desc', S['وصف صفحة الجاهز']); put('rd-notice', S['تنبيه الطلب المسبق'], 'fas fa-clock'); put('rd-foot', S['تنبيه الأوزان']);
    const st = $('rd-steps'), steps = [1, 2, 3].map(k => str(S['خطوة الجاهز ' + k])).filter(Boolean);
    if (st) { st.style.display = steps.length ? '' : 'none'; st.innerHTML = steps.map((t, k) => `<li><b>${k + 1}</b><span>${esc(t)}</span></li>`).join(''); }
    g.innerHTML = readyGroups.length ? readyGroups.map((grp, gi) => readyCardHTML(grp, 0, gi)).join('') : '<div class="rd-empty">' + TMI.svg('box') + '<p>مفيش أصناف جاهزة متاحة دلوقتي، جرّب تاني بعد شوية.</p></div>';
}
/* مربعات النوع: الضغط على نوع بيبدّل الكارت كله (السعر والتجهيز والصورة والوصف) */
document.addEventListener('click', (e) => {
    const b = e.target.closest('.rd-type'); if (!b) return;
    const card = b.closest('.rd-card'), gi = +card.dataset.g, k = +b.dataset.rt, g = readyGroups[gi]; if (!g || !g[k]) return;
    const tmp = document.createElement('div'); tmp.innerHTML = readyCardHTML(g, k, gi);
    const nc = tmp.firstElementChild; card.replaceWith(nc);
    const on = nc.querySelector('.rd-type.on'); if (on) on.focus({ preventScroll: true });
});

/* ---------- المنتجات ---------- */
/* الأنواع: أعمدة «نوع 1» و«سعر 1» و«صورة نوع 1» ... لحد 10. صورة النوع بتتحمّل بس لما الزبون يختاره. النوع من غير سعر بياخد السعر الأساسي. مفيش أنواع = مفيش قايمة */
const MAXV = 10;
function variantsOf(p) {
    const vs = [];
    for (let i = 1; i <= MAXV; i++) { const n = str(p['نوع ' + i]); if (!n) continue; const pr = num(p['سعر ' + i]), im = str(p['صورة نوع ' + i]); const o = pr > 0 ? { n, p: pr } : { n }; if (im) o.i = im; vs.push(o); }
    return vs;
}
function priceInfo(p, vn) {
    const vs = variantsOf(p), v = vs[Math.max(0, vs.findIndex(x => x.n === vn))] || {};
    const oldP = v.p != null ? v.p : num(p['السعر الأساسي']); const newP = v.d != null ? v.d : (v.p != null ? 0 : num(p['السعر بعد الخصم']));
    const hasOffer = newP > 0 && oldP > newP;
    return { oldP, newP, hasOffer, price: hasOffer ? newP : (oldP || newP), pct: hasOffer ? Math.round((oldP - newP) / oldP * 100) : 0 };
}
const SEC_COLORS = { 'برتقالي': '#DE5718', 'بني': '#5A3114' };
const CAT_PALETTE = ['#DE5718', '#DE5718', '#DE5718', '#DE5718'];
const catOfP = (p) => str(p['القسم']) || str((allProducts.find(x => str(x['الاسم']) === str(p['الاسم'])) || {})['القسم']);
function catColorOf(p, cat) {
    const m = catMeta[cat] || {};
    if (/^#[0-9a-f]{3,8}$/i.test(m.color || '')) return m.color;
    const i = CATEGORIES.indexOf(cat);
    return i < 0 ? '' : CAT_PALETTE[i % CAT_PALETTE.length];
}
/* أيقونة القسم (icons.js): اللي مكتوبة في «إدارة الأقسام» عمود «أيقونة»، ولو فاضية أو اسم FontAwesome بنخمّنها من اسم القسم */
const catIconKey = (cat) => { const T = window.TMI; if (!T) return 'grocery'; return T.key(str((catMeta[cat] || {}).icon)) || T.guess(cat); };
/* منتج من غير صورة (أو صورته وقعت): إطار برتقالي/بني بأيقونة قسمه في النص */
const phHTML = (k, name) => `<div class="product-img ph-frame" role="img" aria-label="${esc(name)}">${window.TMI ? TMI.use(k, 'ph-ic') : ''}</div>`;
function setCardImg(card, src) {
    const cur = card.querySelector('.product-img'); if (!cur) return;
    if (!src) { if (cur.tagName === 'IMG') cur.outerHTML = phHTML(card.dataset.ico, card.dataset.name); return; }
    if (cur.tagName === 'IMG') { if (cur.getAttribute('src') !== src) { delete cur.dataset.fb; cur.src = src; } return; }
    const im = document.createElement('img'); im.className = 'product-img'; im.alt = card.dataset.name || ''; im.decoding = 'async'; im.src = src; cur.replaceWith(im);
}
const priceHtml = (price, oldP, hasOffer) => { const c = esc(cur()); return hasOffer ? `<span class="new-price">${fmt(price)} ${c}</span> <span class="old-price">${fmt(oldP)} ${c}</span>` : `<span class="new-price">${fmt(price)} ${c}</span>`; };
function productHTML(p) {
    const { oldP, hasOffer, price, pct } = priceInfo(p);
    const c = esc(cur());
    const priceHTML = priceHtml(price, oldP, hasOffer);
    const noImg = !!p.soldOut;   // غير متوفر: صورته ما بتتحملش ولا بتتخزن، بنستخدم الصورة الافتراضية بس
    const vInfo = variantsOf(p).map(v => Object.assign({ n: v.n, i: noImg ? '' : (v.i || '') }, priceInfo(p, v.n))), variants = vInfo.map(v => v.n);
    const mainImg = (noImg ? '' : str(p['صورة'])) || str(S['صورة المنتج الافتراضية']);   // فاضية = إطار بأيقونة القسم
    const firstImg = (vInfo[0] && vInfo[0].i) || mainImg;   // نوع 1 هو الافتراضي: لو ليه صورة بتظهر من الأول
    const multi = new Set(vInfo.map(v => v.price)).size > 1;   // لو الأسعار مختلفة نكتب السعر جنب كل نوع في القايمة
    const variantHTML = variants.length ? `<div class="custom-select-wrapper"><div class="custom-select-display"><span>${esc(variants[0])}</span></div><div class="custom-select-options">${vInfo.map(v => `<div class="custom-option" data-v="${esc(v.n)}" data-pr="${v.price}" data-op="${v.hasOffer ? v.oldP : ''}" data-pct="${v.pct}"${v.i ? ` data-img="${esc(v.i)}"` : ''}>${esc(v.n)}${multi ? ` <small>— ${fmt(v.price)} ${c}</small>` : ''}</div>`).join('')}</div></div>` : '';
    const sold = !!p.soldOut;
    const badge = (hasOffer ? `<div class="discount-badge">خصم ${pct}%</div>` : '') + (str(p['شارة']) ? `<div class="discount-badge tag-badge${hasOffer ? '' : ' tag-solo'}">${esc(p['شارة'])}</div>` : '');
    const cat = catOfP(p), cc = catColorOf(p, cat), ico = catIconKey(cat);
    const inCart = cart.some(i => (i.sku || i.base) === p.sku);
    return `<div class="product-card${sold ? ' sold-out' : ''}${inCart ? ' in-cart' : ''}"${cc ? ` style="--cc:${esc(cc)}"` : ''} data-name="${esc(p['الاسم'])}" data-sku="${esc(p.sku || p['الاسم'])}" data-price="${price}" data-variant="${esc(variants[0] || '')}" data-frac="${fracOf(p) ? 1 : 0}" data-ico="${ico}" data-img0="${esc(mainImg)}"><div class="pimg">${badge}<div class="in-cart-badge"><i class="fas fa-check"></i> مضاف</div>${firstImg ? `<img src="${esc(firstImg)}" class="product-img" alt="${esc(p['الاسم'])}" loading="lazy" decoding="async">` : phHTML(ico, p['الاسم'])}</div><div class="product-title">${esc(p['الاسم'])}</div>${variantHTML}<div class="price-container">${priceHTML}${variants.length ? '' : ' / ' + esc(p['الوحدة'] || 'وحدة')}</div><div class="card-actions"><div class="qty-controls"><button class="qty-btn" data-q="1" aria-label="زيادة">+</button><input type="number" class="qty-input" value="1" step="any" readonly><button class="qty-btn" data-q="-1" aria-label="نقص">-</button></div><button class="add-to-cart-btn"${sold ? ' disabled' : ''}>${sold ? 'غير متوفر' : esc(str(S['نص زر إضافة للسلة']) || 'إضافة للسلة')}</button></div></div>`;
}
const gridHTML = (list) => `<div class="products-grid">${list.map(productHTML).join('')}</div>`;
function sorted(list) {
    const l = list.slice();
    if (sortMode === 'asc') l.sort((a, b) => priceInfo(a).price - priceInfo(b).price);
    else if (sortMode === 'desc') l.sort((a, b) => priceInfo(b).price - priceInfo(a).price);
    else if (sortMode === 'disc') l.sort((a, b) => priceInfo(b).pct - priceInfo(a).pct);
    return l;
}
function renderTodayOffers() {
    $('home-sections').innerHTML = allOffers.length ? `<div class="section-header" id="today-offers"><h3>${esc(str(S['عنوان قسم العروض']) || 'عروض اليوم')}</h3></div>${gridHTML(allOffers)}` : '';
}
const catLabel = (c) => str((catMeta[c] || {}).label) || c;
function initCategoryFilterBar() {
    $('category-filter-bar').innerHTML = ['الكل', ...CATEGORIES].map(c => `<a class="cat-filter-btn" href="${catHref(c)}" data-cat="${esc(c)}">${esc(catLabel(c))}</a>`).join('');
}
let fillObs = null;
function renderCategories(selected) {
    if (selected !== 'الكل' && !CATEGORIES.includes(selected)) selected = 'الكل';
    $$('.cat-filter-btn').forEach(b => {
        const on = b.dataset.cat === selected; b.classList.toggle('active', on);
        if (on) b.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
    const box = $('categories-sections'); box.innerHTML = '';
    if (selected === 'الكل') box.innerHTML = '<div class="section-header sh-offer sh-all" data-pt="1">' + TMI.svg('all', 'fx-cico-i') + '<h3>الكل</h3></div>';
    if (fillObs) fillObs.disconnect();
    const queues = [];
    (selected === 'الكل' ? CATEGORIES : [selected]).forEach(cat => {
        const items = sorted(allProducts.filter(p => p['القسم'] === cat)); if (!items.length) return;
        const sec = document.createElement('div'); sec.className = 'category-section';
        sec.innerHTML = `<div class="section-header" data-cat="${esc(cat)}"><h3>${esc(catLabel(cat))}</h3></div><div class="products-grid"></div>`;
        queues.push({ sec, grid: sec.lastElementChild, items, i: 0 });
    });
    const sentinel = document.createElement('div'); sentinel.className = 'sentinel'; box.appendChild(sentinel);
    // عرض المنتجات على دفعات عشان الموقع يفضل خفيف مهما كان عدد المنتجات
    const fill = (n) => {
        for (const q of queues) {
            if (n <= 0) break;
            if (q.i >= q.items.length) continue;
            if (q.i === 0) box.insertBefore(q.sec, sentinel);
            const chunk = q.items.slice(q.i, q.i + n);
            q.grid.insertAdjacentHTML('beforeend', chunk.map(productHTML).join(''));
            q.i += chunk.length; n -= chunk.length;
        }
        return queues.some(q => q.i < q.items.length);
    };
    if (!fill(24)) return;
    if (!('IntersectionObserver' in window)) { fill(1e6); return; }
    fillObs = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        if (fill(24)) { fillObs.unobserve(sentinel); fillObs.observe(sentinel); } else fillObs.disconnect();
    }, { rootMargin: '900px' });
    fillObs.observe(sentinel);
}

/* ---------- البحث ---------- */
let searchT;
function toggleSearch(force) {
    const m = $('search-modal');
    const open = force === undefined ? !m.classList.contains('open') : force;
    m.classList.toggle('open', open);
    if (open) { $('search-input').focus(); }
    else { $('search-input').value = ''; $('search-results').innerHTML = ''; }
}
function performSearch() {
    const q = norm($('search-input').value); const box = $('search-results');
    if (!q) { box.innerHTML = ''; return; }
    const words = q.split(/\s+/).filter(Boolean);
    if (!window.__sIdx || window.__sIdxN !== allProducts.length) { window.__sIdx = allProducts.map(p => ({ p, nm: norm(str(p['الاسم'])), hay: norm(`${p['الاسم']} ${p['القسم']} ${catLabel(p['القسم'])} ${variantsOf(p).map(v => v.n).join(' ')}`) })); window.__sIdxN = allProducts.length; }
    /* الترتيب: اسم المنتج بيبدأ بالكلمة (لبن جهينة) ثم كلمة في الاسم ثم جزء من كلمة (بالبندق) ثم الباقي (قسم أو نوع) */
    const rank = (e) => words.reduce((s, w) => s + (e.nm.startsWith(w) ? 0 : e.nm.split(/\s+/).some(t => t.startsWith(w)) ? 1 : e.nm.includes(w) ? 2 : 3), 0);
    let results = window.__sIdx.filter(e => words.every(w => e.hay.includes(w))).map(e => ({ e, r: rank(e) })).sort((x, y) => x.r - y.r).map(x => x.e.p);
    if (!results.length) {   // مفيش نتيجة بالظبط: نسامح في غلطة حرف واحد (برتقان ← برتقال)
        const near = (w, t) => { if (Math.abs(w.length - t.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < w.length && j < t.length) { if (w[i] === t[j]) { i++; j++; continue; } if (++e > 1) return false; if (w.length > t.length) i++; else if (w.length < t.length) j++; else { i++; j++; } } return e + (w.length - i) + (t.length - j) <= 1; };
        results = window.__sIdx.filter(e => { const toks = e.hay.split(/\s+/); return words.every(w => e.hay.includes(w) || (w.length >= 4 && toks.some(t => near(w, t)))); }).map(e => e.p);
    }
    if (results.length) {
        box.innerHTML = `<div class="search-count">${results.length} نتيجة${results.length > 60 ? ' — اكتب كلمة أدق لتضييق النتائج' : ''}</div>` + gridHTML(results.slice(0, 60));
    } else {
        const raw = $('search-input').value.trim();
        const msg = encodeURIComponent(`طلب خاص: أحتاج إلى شراء (${raw})`);
        box.innerHTML = `<div style="text-align:center;padding:40px 20px;"><h3 style="color:var(--primary);">المنتج غير متوفر</h3><a href="https://wa.me/${getCleanPhone(S['رقم واتساب التواصل'] || S['رقم الواتساب'])}?text=${msg}" target="_blank" rel="noopener" class="btn-primary" style="display:inline-block;width:auto;margin-top:15px;">طلب خاص عبر الواتساب</a></div>`;
    }
}

/* ---------- السلة ---------- */
function lastCartBtn() { try { const b = JSON.parse(ls.get('tm_last_cart') || 'null'); return b && Date.now() - b.t < 864e5 && Array.isArray(b.cart) && b.cart.length ? '<button type="button" class="cart-restore" data-action="restore-cart"><i class="fas fa-rotate-left"></i> استرجاع آخر سلة</button>' : ''; } catch (e) { return ''; } }
let cart = [];
try {
    const raw = JSON.parse(ls.get('cart_v2'));
    cart = (Array.isArray(raw) ? raw : []).filter(i => i && typeof i.name === 'string' && typeof i.key === 'string' && Number.isFinite(+i.price) && +i.price >= 0 && +i.qty >= 0.25 && Number.isInteger(+i.qty * 4))
        .slice(0, 100).map(i => ({ key: String(i.key).slice(0, 700), base: String(i.base || i.name).slice(0, 200), sku: String(i.sku || i.base || i.name).slice(0, 220), variant: String(i.variant || '').slice(0, /^باقة/.test(String(i.base || i.name)) ? 500 : 100), name: i.name.slice(0, 600), price: +i.price, qty: Math.min(99, +i.qty), f: i.f ? 1 : 0 }));
} catch (e) { cart = []; }
const saveCart = () => ls.set('cart_v2', JSON.stringify(cart));
const fracOf = (p) => str(p['الوحدة']) === 'كيلو' && !variantsOf(p).length;   // كيلو من غير أنواع = بيمشي ¼ ½ 1 1½
const maxQ = () => num(S['الحد الأقصى للكمية']) || 50;
/* الكمية: الأصناف بالكيلو بتمشي ¼ ← ½ ← 1 ← 1½ ← 2 ... والباقي بالواحد */
const stepQty = (v, dir, f) => { v = +v || 1; let r; if (!f) r = v + dir; else if (dir > 0) r = v < 0.5 ? 0.5 : v < 1 ? 1 : v + 0.5; else r = v <= 0.5 ? 0.25 : v <= 1 ? 0.5 : v - 0.5; return Math.max(f ? 0.25 : 1, Math.min(maxQ(), Math.round(r * 100) / 100)); };
const ql = (q) => { const w = Math.floor(q), s = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[+(q - w).toFixed(2)]; return s ? (w || '') + s : String(q); };
/* بعد تحميل البيانات: نحدّث أسعار السلة ونشيل الأصناف اللي مبقتش متاحة */
function repriceCart() {
    if (!cart.length || !allProducts.length) return;
    let gone = 0, chg = 0;
    const mq = maxQ(); cart.forEach(i => { if (i.qty > mq) { i.qty = mq; chg++; } });   // الحد الأقصى للكمية اتخفّض من الإكسل: السلة القديمة ما تعدّيهوش
    cart = cart.filter(i => {
        const p = isReadySku(i.sku) ? null : findProd(i.base, i.sku, i.price, i.variant);   // الصنف الجاهز ما يتلخبطش مع منتج عادي بنفس الاسم
        if (!p && /^باقة/.test(i.base)) {                                   // باقة: لازم لسه موجودة ومتاحة بنفس المحتويات، وسعرها بيتحدّث
            const row = bundlesData.find(r => (/^باقة/.test(str(r['الباقة'])) ? str(r['الباقة']) : 'باقة ' + str(r['الباقة'])) === i.base), b = row && parseBundle(row);
            if (!b || !b.ok || b.items.map(it => it.name + '×' + it.qty).join('، ') !== i.variant) { gone++; return false; }
            if (Math.abs(b.price - i.price) > 0.001) { i.price = b.price; chg++; }
            return true;
        }
        if (!p && isReadySku(i.sku)) {                                      // صنف جاهز: لازم لسه ظاهر في شيت «الطلبات الجاهزة»، وسعره واسم التجهيز بيتحدّثوا
            const x = readyData.find(r => r.sku === i.sku); if (!x) { gone++; return false; }
            if (Math.abs(x.price - i.price) > 0.001) { i.price = x.price; chg++; }
            i.variant = x.variant; i.name = `${x.name} (${x.variant})`; i.key = cartKey(x.sku, x.variant); i.base = x.name;
            return true;
        }
        if (!p) { gone++; return false; }
        if (p.soldOut || !variantOk(p, i.variant)) { gone++; return false; }
        const pr = priceInfo(p, i.variant).price;
        if (Math.abs(pr - i.price) > 0.001) { i.price = pr; chg++; }
        return true;
    });
    if (gone || chg) { saveCart(); setTimeout(() => toast((gone ? 'منتجات في سلتك مبقتش متاحة واتشالت' : '') + (gone && chg ? ' — ' : '') + (chg ? 'أسعار اتغيّرت، راجع سلتك' : '')), 700); }
}
const cartKey = (name, variant) => name + '||' + variant;
const variantOk = (p, vn) => { const vs = variantsOf(p); return vn ? vs.some(v => v.n === vn) : !vs.length; };   // النوع لسه موجود (لو اتشال أو اتضاف أنواع للمنتج، الصنف القديم ما يتسعّرش غلط)
/* بيلاقي المنتج: بالهوية (sku) لو موجودة. الاسم المتكرر ولقينا مش لاقيين هويته (السعر اتغيّر) = ما نخمّنش، المنتج يتشال بدل ما يتخلط بغيره. الطلبات القديمة (من غير sku) بتتطابق بالاسم، ولو الاسم متكرر بالسعر */
function findProd(name, sku, price, variant) {
    if (sku) { const x = allProducts.find(p => p.sku === sku); if (x) return x; }
    const L = allProducts.filter(p => str(p['الاسم']) === name);
    if (L.length < 2) return L[0];
    if (sku && sku !== name) return undefined;
    return (price != null && L.find(p => Math.abs(priceInfo(p, variant || '').price - price) < 0.001)) || L[0];
}
function markInCart() {
    const names = new Set(cart.map(i => i.sku || i.base));
    $$('.product-card').forEach(c => c.classList.toggle('in-cart', names.has(c.dataset.sku || c.dataset.name)));
    $$('.rd-type').forEach(c => c.classList.toggle('inc', names.has(c.dataset.sku)));
}
function addedPop(card) {
    markInCart();
    card.classList.add('just-added'); setTimeout(() => card.classList.remove('just-added'), 700);
}
function addToCart(card) {
    const name = card.dataset.name, sku = card.dataset.sku || name, variant = card.dataset.variant || '';
    const input = card.querySelector('.qty-input'), f = card.dataset.frac === '1'; const qty = Math.max(f ? 0.25 : 1, Math.min(maxQ(), Math.round((parseFloat(input.value) || 1) * 100) / 100));
    const key = cartKey(sku, variant); const ex = cart.find(i => i.key === key);
    if (ex) ex.qty = Math.min(maxQ(), ex.qty + qty); else if (cart.length >= 100) return toast('الحد الأقصى 100 صنف في الطلب الواحد'); else cart.push({ key, base: name, sku, variant, name: variant ? `${name} (${variant})` : name, price: num(card.dataset.price), qty, f: f ? 1 : 0 });
    input.value = 1; saveCart(); updateCartUI(); addedPop(card);
}
/* ---------- طرق التوصيل: شيت «طرق التوصيل» (كل صف طريقة، والمفعّلة بس بتظهر). لو كل المفعّلة بنفس السعر والشروط بتتحوّل لطريقة واحدة من غير اختيار. شيت ناقص (ملف قديم) = طريقة واحدة من القيم القديمة في الإعدادات ---------- */
const DM_KEY = 'tm_dm';
function deliveryRows(rows) {
    if (!rows.some(r => str(r['الاسم']))) return [{ name: 'التوصيل', desc: '', eta: '', price: Math.max(0, num(S['رسوم التوصيل'])), free: Math.max(0, num(S['حد التوصيل المجاني'])) }];
    return rows.filter(r => str(r['الاسم']) && !isNo(r['تفعيل'])).slice(0, 6).map(r => ({ name: str(r['الاسم']).slice(0, 40), desc: str(r['الوصف']).slice(0, 120), eta: str(r['المدة المتوقعة']).slice(0, 40), price: Math.max(0, num(r['السعر'])), free: Math.max(0, num(r['توصيل مجاني من'])) }));
}
const dmSame = (a, b) => a.price === b.price && a.free === b.free;
const dmMulti = () => deliveryData.length > 1 && deliveryData.some(m => !dmSame(m, deliveryData[0]));
function dmCurrent() {
    if (!deliveryData.length) return null;
    if (!dmMulti()) return deliveryData[0];
    const k = ls.get(DM_KEY); return deliveryData.find(m => m.name === k) || deliveryData[0];
}
const dmDelivery = (m, sub) => (!m.price || (m.free && sub >= m.free)) ? 0 : m.price;
function totals() {
    const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const m = dmCurrent() || { name: '', price: 0, free: 0 }, multi = dmMulti();
    const delivery = cart.length ? dmDelivery(m, sub) : 0, free = m.free, min = num(S['الحد الأدنى للطلب']);
    return { sub, delivery, total: sub + delivery, min, fee: m.price, free, method: multi ? m.name : '', multi, show: multi || m.price > 0 };
}
function renderDelivery() {
    const box = $('dm-box'); if (!box) return;
    if (!dmMulti()) { box.hidden = true; box.innerHTML = ''; return; }
    const cur0 = dmCurrent(), c = esc(cur()), sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
    box.hidden = false;
    box.innerHTML = `<div class="dm-lbl" id="dm-lbl">طريقة التوصيل</div><div class="dm-opts" role="radiogroup" aria-labelledby="dm-lbl">${deliveryData.map((m, i) => { const d = dmDelivery(m, sub); return `<button type="button" class="dm-opt${m === cur0 ? ' on' : ''}" role="radio" aria-checked="${m === cur0}" data-dm="${i}"><b>${esc(m.name)}</b><small>${d ? fmt(d) + ' ' + c : 'مجاني'}</small></button>`; }).join('')}</div>${cur0.desc || cur0.eta ? `<div class="dm-note">${esc([cur0.desc, cur0.eta].filter(Boolean).join(' • '))}</div>` : ''}`;
}
document.addEventListener('click', (e) => {
    const b = e.target.closest('.dm-opt'); if (!b) return;
    const m = deliveryData[+b.dataset.dm]; if (!m) return;
    ls.set(DM_KEY, m.name); updateCartUI();
    const nb = document.querySelector('.dm-opt.on'); if (nb) nb.focus({ preventScroll: true });
});
function updateCartUI() {
    try { markInCart(); } catch (e) {}
    $('cart-count').textContent = Math.ceil(cart.reduce((s, i) => s + i.qty, 0));
    const c = esc(cur()); const box = $('cart-items');
    box.innerHTML = cart.length ? cart.map((i, idx) => `<div class="cart-item"><div class="ci-info"><strong>${esc(isReadySku(i.sku) ? i.base : i.name)}</strong><small>${isReadySku(i.sku) ? esc(i.variant) + ' — ' : ''}${fmt(i.price)} ${c}</small></div><div class="ci-side"><div class="ci-qty"><button data-ci="inc" data-idx="${idx}" aria-label="زيادة">+</button><span>${ql(i.qty)}</span><button data-ci="dec" data-idx="${idx}" aria-label="نقص">-</button></div><strong>${fmt(i.price * i.qty)} ${c}</strong><button class="ci-rm" data-ci="rm" data-idx="${idx}" aria-label="حذف"><i class="fas fa-xmark"></i></button></div></div>`).join('') : `<p class="cart-empty">السلة فارغة</p>${lastCartBtn()}`;
    const t = totals();
    let sum = '';
    renderDelivery();
    if (t.show && cart.length) sum += `<div><span>${t.method ? 'التوصيل — ' + esc(t.method) : 'التوصيل'}</span><b>${t.delivery ? fmt(t.delivery) + ' ' + c : 'مجاني '}</b></div>`;
    sum += `<div class="grand"><span>الإجمالي</span><b>${fmt(t.total)} ${c}</b></div>`;
    $('cart-summary').innerHTML = sum;
    const w = $('cart-warn'); w.textContent = ''; w.classList.remove('block');
    const prog = $('cart-progress');
    if (prog) {
        const money = (v) => `${fmt(v)} ${cur()}`, msg = (k, d, v) => str(S[k] || d).replace(/\{(\w+)\}/g, (m, x) => v[x] !== undefined ? v[x] : m);
        let h = '';
        const area = str(S['نطاق التوصيل']);
        if (area) h += `<div class="cp cp-area"><span><i class="fas fa-location-dot"></i> ${esc(area)}</span></div>`;
        if (cart.length && t.min && t.sub < t.min) h += `<div class="cp cp-min"><span><i class="fas fa-triangle-exclamation"></i> ${esc(msg('رسالة الحد الأدنى', 'الحد الأدنى للطلب {MIN} — فاضل {X}', { MIN: money(t.min), X: money(t.min - t.sub) }))}</span><div class="cp-bar"><i style="width:${Math.min(100, t.sub / t.min * 100)}%"></i></div></div>`;
        if (cart.length && t.fee && t.free) h += t.sub >= t.free
            ? `<div class="cp cp-ok"><span><i class="fas fa-circle-check"></i> ${esc(msg('رسالة تم التوصيل المجاني', 'توصيلك مجاني!', {}))}</span><div class="cp-bar"><i style="width:100%"></i></div></div>`
            : `<div class="cp cp-free"><span>${ICON_SCOOTER} ${esc(msg('رسالة التوصيل المجاني', 'التوصيل مجاني من {FREE} — فاضل {X}', { FREE: money(t.free), X: money(t.free - t.sub) }))}</span><div class="cp-bar"><i style="width:${Math.min(100, t.sub / t.free * 100)}%"></i></div></div>`;
        prog.innerHTML = h;
    }
}

/* ---------- حساب الزائر (اسم + رقم موبايل بس، محفوظ على جهازه) ---------- */
const ACC_KEY = 'tm_user', HIST_KEY = 'tm_orders';
const accountsOn = () => !isNo(S['تفعيل حساب الزائر']);
const getUser = () => { try { const u = JSON.parse(ls.get(ACC_KEY)); return u && u.phone ? { ...u, name: typeof u.name === 'string' ? u.name.slice(0, 120) : '', phone: String(u.phone).slice(0, 20) } : null; } catch (e) { return null; } };
/* طلباتي السابقة: بتتنضّف عند القراءة (بيانات تالفة في المتصفح ما توقّفش الصفحة) */
const getHist = () => {
    try {
        const h = JSON.parse(ls.get(HIST_KEY)); if (!Array.isArray(h)) return [];
        const S1 = (v, n) => String(v == null || typeof v === 'object' ? '' : v).slice(0, n), N1 = (v, d) => (Number.isFinite(+v) ? +v : d);
        return h.filter(x => x && typeof x === 'object' && Array.isArray(x.items)).slice(0, 10).map(x => ({
            no: S1(x.no, 40), ts: S1(x.ts, 40), phone: S1(x.phone, 20), name: S1(x.name, 120), address: S1(x.address, 300), landmark: S1(x.landmark, 200), payment: S1(x.payment, 80),
            sub: N1(x.sub, 0), delivery: N1(x.delivery, 0), dm: S1(x.dm, 40), total: N1(x.total, 0),
            items: x.items.filter(i => i && typeof i === 'object').slice(0, 100).map(i => ({ name: S1(i.name, 250), sku: S1(i.sku, 220), variant: S1(i.variant, /^باقة/.test(S1(i.name, 20)) ? 500 : 100), qty: N1(i.qty, 1), price: N1(i.price, 0) }))
        }));
    } catch (e) { return []; }
};
const digits = (v) => { let d = str(v).replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, ''); if (d.startsWith('0020')) d = d.slice(2); if (d.startsWith('200') && d.length === 13) d = '20' + d.slice(3); if (d.startsWith('201') && d.length === 12) d = '0' + d.slice(2); return d; };
const validPhone = (p) => /^\d{10,15}$/.test(p) && (!p.startsWith('01') || p.length === 11);
/* طابور الإرسال: الطلب بيتحفظ على الجهاز الأول، وبيتشال بس لما السكريبت يرد ok.
   لو النت وقع أو السكريبت رد rate/error بيتعاد في الزيارة الجاية (رقم الطلب نفسه بيمنع التكرار في الشيت) */
const OUTBOX = 'tm_outbox', OUTBOX_TTL = 7 * 864e5;
const getOutbox = () => { try { const a = JSON.parse(ls.get(OUTBOX) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const setOutbox = (a) => ls.set(OUTBOX, JSON.stringify(a.slice(-20)));
/* طلب ما وصلش الجدول (فشل أو اترفض): بنسجّله هنا على الجهاز، والطلب نفسه فاتورته راحت واتساب. للمراجعة: localStorage.tm_lost */
function noteLost(it, why) { try { const a = JSON.parse(ls.get('tm_lost') || '[]'); a.push({ no: it.id, t: Date.now(), why }); ls.set('tm_lost', JSON.stringify(a.slice(-20))); } catch (e) {} }
let flushing = false;
async function flushOutbox() {
    const url = getOrderApiUrl(); if (!url || flushing || !getOutbox().length) return;
    flushing = true;
    try {
        const tried = new Set();   // أي طلب اتضاف أثناء الإرسال بيتبعت في نفس الدورة
        for (;;) {
            const it = getOutbox().find(x => !tried.has(x.id)); if (!it) break; tried.add(it.id);
            if (Date.now() - it.t > OUTBOX_TTL || (it.n || 0) >= 4) { noteLost(it, 'فشل الإرسال'); setOutbox(getOutbox().filter(x => x.id !== it.id)); continue; }
            let ok = false, closed = false;
            try {
                const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 9000);
                const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(it.p), signal: ctl.signal, keepalive: true });
                clearTimeout(tm); const j = await r.json(); if (j && j.status === 'invalid') noteLost(it, 'الجدول رفض الطلب (invalid)'); ok = !!j && (j.status === 'ok' || j.status === 'invalid'); closed = !!j && j.status === 'closed';
            } catch (e) { }
            if (ok) setOutbox(getOutbox().filter(x => x.id !== it.id));
            else { if (!closed) setOutbox(getOutbox().map(x => x.id === it.id ? { ...x, n: (x.n || 0) + 1 } : x)); break; }
        }
    } finally { flushing = false; }
}
function sendToSheet(payload) {
    if (!getOrderApiUrl()) return;
    const a = getOutbox(); a.push({ id: payload.orderNo || (payload.type + '_' + payload.phone + '_' + Date.now()), t: Date.now(), n: 0, p: payload }); setOutbox(a);
    flushOutbox();
}
window.addEventListener('online', () => flushOutbox());
function postToSheet(payload) { sendToSheet(payload); }
function syncAccountUI() {
    const b = $('acct-btn'); if (!b) return;
    if (!accountsOn()) { b.style.display = 'none'; return; }
    const u = getUser();
    $('acct-label').textContent = u ? (u.name.split(' ')[0] || 'حسابي') : 'حسابي';
    b.classList.toggle('logged', !!u);
}
function setCustomerFields(u) {
    if (!u) return;
    const set = (id, k, v) => { if (v && !$(id).value) { $(id).value = v; ls.set(k, v); } };
    set('cust-name', 'cust_name', u.name); set('cust-phone', 'cust_phone', u.phone);
}
function saveUser(name, phone, silent) {
    const old = getUser();
    const u = { name, phone, since: (old && old.phone === phone && old.since) || new Date().toISOString() };
    ls.set(ACC_KEY, JSON.stringify(u));
    $('cust-name').value = name; $('cust-phone').value = phone; ls.set('cust_name', name); ls.set('cust_phone', phone);
    syncAccountUI();
    if (!old || old.phone !== phone || old.name !== name) postToSheet({ type: 'account', name, phone, address: ls.get('cust_address') || '', ts: new Date().toISOString() });
    if (!silent) toast('تم حفظ حسابك');
}
function renderAccount(mode) {
    const u = getUser(), box = $('acct-body');
    if (!u || mode === 'edit') {
        box.innerHTML = `<h3>${u ? 'تعديل بياناتك' : 'إنشاء حساب'}</h3><p class="acct-note">اسمك ورقم موبايلك بس — من غير كلمة سر. بنستخدمهم عشان نملّى بيانات طلبك لوحدها ونجمع طلباتك مع بعض.</p>
        <input type="text" id="acct-name" placeholder="الاسم" value="${esc(u ? u.name : '')}" autocomplete="name">
        <input type="tel" id="acct-phone" placeholder="رقم الموبايل" value="${esc(u ? u.phone : '')}" autocomplete="tel" inputmode="tel">
        <input type="text" id="acct-address" placeholder="العنوان (اختياري)" value="${esc(ls.get('cust_address') || '')}" autocomplete="street-address">
        <div class="acct-err" id="acct-err"></div>
        <p style="margin:8px 0 0;font-size:.78rem;opacity:.7;text-align:center">بنحفظ اسمك وموبايلك وعنوانك علشان نجهّز طلباتك بس.</p>
        <button class="btn-primary acct-main" data-action="acct-save">${u ? 'حفظ' : 'إنشاء الحساب'}</button>${u ? '<button class="acct-link" data-action="acct-back">رجوع</button>' : ''}`;
        return;
    }
    const hist = getHist().filter(h => h.phone === u.phone), c = esc(cur());
    box.innerHTML = `<div class="acct-hello"><i class="fas fa-circle-user"></i><div><h3>أهلاً ${esc(u.name)}</h3></div></div>
        <div class="acct-info"><div><span>الاسم</span><b>${esc(u.name)}</b></div><div><span>رقم الموبايل</span><b dir="ltr">${esc(u.phone)}</b></div><div><span>العنوان</span><b>${ls.get('cust_address') ? esc(ls.get('cust_address')) : '<em class="acct-none">لم يُضف بعد — اضغط «تعديل بياناتي»</em>'}</b></div></div>
        <div class="acct-actions col"><a class="acct-orders-btn" href="#orders" data-action="acct-orders"><i class="fas fa-clock-rotate-left"></i> طلباتي السابقة على هذا الجهاز (${hist.length})</a><button class="acct-link" data-action="acct-edit">تعديل بياناتي</button><button class="acct-link danger" data-action="acct-logout">تسجيل خروج</button><button class="acct-link danger" data-action="acct-wipe">مسح بياناتي من الجهاز</button></div>`;
}
function toggleAccount(force) {
    const m = $('acct-modal'); if (!m) return;
    const open = force === undefined ? !m.classList.contains('open') : force;
    if (open) { toggleCart(false); renderAccount(); }
    m.classList.toggle('open', open); $('overlay').classList.toggle('show', open || $('cart-sidebar').classList.contains('open'));
}
function submitAccount() {
    const name = str($('acct-name').value), phone = digits($('acct-phone').value), err = $('acct-err');
    if (!name) { err.textContent = 'اكتب اسمك'; return; }
    if (!validPhone(phone)) { err.textContent = 'رقم الموبايل مش مظبوط (مثال: 01012345678)'; return; }
    const adEl = $('acct-address'); if (adEl) { const ad = str(adEl.value); ls.set('cust_address', ad); $('cust-address').value = ad; }
    saveUser(name, phone); renderAccount();
}
function reorderItem(h) {
    if (!h) return; let added = 0;
    h.items.forEach(it => {
        const rx = isReadySku(it.sku) && readyData.find(r => r.sku === it.sku);
        if (rx) { const key = cartKey(rx.sku, rx.variant), ex = cart.find(c => c.key === key); if (ex) ex.qty = Math.min(maxQ(), ex.qty + it.qty); else cart.push({ key, base: rx.name, sku: rx.sku, variant: rx.variant, name: `${rx.name} (${rx.variant})`, price: rx.price, qty: it.qty, f: 1 }); added++; return; }
        const p = findProd(it.name, it.sku, it.price, it.variant); if (!p || p.soldOut || !variantOk(p, it.variant || '')) return;
        const price = priceInfo(p, it.variant || '').price, key = cartKey(p.sku, it.variant || ''), ex = cart.find(c => c.key === key);
        if (ex) ex.qty = Math.min(maxQ(), ex.qty + it.qty); else cart.push({ key, base: it.name, sku: p.sku, variant: it.variant || '', name: it.variant ? `${it.name} (${it.variant})` : it.name, price, qty: it.qty, f: fracOf(p) ? 1 : 0 });
        added++;
    });
    saveCart(); updateCartUI(); toggleAccount(false);
    toast(added ? 'تمت إضافة المنتجات للسلة بالأسعار الحالية' : 'المنتجات دي مش متاحة حالياً');
    if (added) toggleCart(true);
}
function reorder(i) { const u = getUser(); if (!u) return; reorderItem(getHist().filter(x => x.phone === u.phone)[i]); }

/* ---------- صفحة طلباتي السابقة (كل طلب باسم تحبه) ---------- */
function renderOrdersPage() {
    const box = $('orders-box'); if (!box) return;
    const u = getUser(), c = esc(cur());
    const list = getHist().map((h, i) => ({ h, i })).filter(x => !u || x.h.phone === u.phone);
    const head = `<div class="ord-head"><h1><i class="fas fa-clock-rotate-left"></i> طلباتي السابقة</h1><p>الطلبات اللي عملتها من الجهاز ده${u ? ' — ' + esc(u.name) : ''}. اضغط على القلم عشان تسمّي الطلب (مثلاً: «طلب الخضار الأسبوعي»).</p></div>`;
    if (!list.length) { box.innerHTML = head + `<div class="ord-empty"><i class="fas fa-bag-shopping"></i><p>مفيش طلبات سابقة لسه.</p><a href="#categories" class="btn-primary">ابدأ التسوق</a></div>`; return; }
    box.innerHTML = head + list.map(({ h, i }) => {
        const d = new Date(h.ts), qty = h.items.reduce((s2, x) => s2 + x.qty, 0);
        return `<article class="ord-card" data-i="${i}">
            <div class="ord-top"><div class="ord-title"><b class="ord-name">فاتورة ${ltr(h.no)}</b></div></div>
            <div class="ord-meta">${esc(d.toLocaleDateString('ar-EG'))} — ${esc(d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))} • ${h.items.length} صنف</div>${h.address ? `<div class="ord-addr"><i class="fas fa-location-dot"></i> ${esc(h.address)}</div>` : ''}
            <ul class="ord-items">${h.items.map(x => `<li><span>${esc(x.name)}${x.variant ? ' (' + esc(x.variant) + ')' : ''}</span><b>× ${x.qty}</b></li>`).join('')}</ul>
            <div class="ord-foot"><strong>الإجمالي: ${fmt(h.total)} ${c}</strong><div class="ord-btns"><button class="ord-inv" data-ord="invoice"><i class="fas fa-file-invoice"></i> استخراج الفاتورة</button><button class="ord-again" data-ord="again">اطلب تاني</button></div></div>
        </article>`;
    }).join('');
}
/* ---------- صورة الفاتورة (بترسم على Canvas من غير أي مكتبة، وبتشتغل بس لما تدوس الزرار) ---------- */
async function buildInvoiceBlobs(h, mime) {
    try { await document.fonts.load('700 24px Cairo'); await document.fonts.load('400 20px Cairo'); } catch (e) { }
    const W = 760, P = 36, NAMEW = 270, F = 'Cairo, Tahoma, Arial, sans-serif', c = cur(), store = str(S['اسم المتجر']) || 'ترولي ماركت', d = new Date(h.ts);
    const rows = h.items.map(x => { let u = x.price; if (u == null) { const p = findProd(x.name, x.sku, null, x.variant); u = p ? priceInfo(p, x.variant).price : null; } return { name: x.name + (x.variant ? ' (' + x.variant + ')' : ''), qty: x.qty, u }; });
    const sub = h.sub != null ? h.sub : rows.reduce((s2, r) => s2 + (r.u || 0) * r.qty, 0), delivery = h.delivery != null ? h.delivery : Math.max(0, h.total - sub);
    const meta = [['التاريخ', d.toLocaleDateString('ar-EG') + ' — ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })], ['العميل', h.name], ['الموبايل', h.phone], ['العنوان', h.address], ['علامة مميزة', h.landmark], ['طريقة الدفع', h.payment]].filter(m => m[1]);
    const chunks = []; for (let i = 0; i < rows.length; i += 40) chunks.push(rows.slice(i, i + 40)); if (!chunks.length) chunks.push([]);
    const wrap = (g, text, maxW) => { const out = []; let line = ''; String(text).split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); out.push(line); return out; };
    const draw = (g, items, pi, last) => {
        g.direction = 'rtl'; g.textBaseline = 'middle'; const R = W - P;
        g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, 4000);
        g.fillStyle = '#DE5718'; g.fillRect(0, 0, W, 120); g.fillStyle = '#5A3114'; g.fillRect(0, 120, W, 6);
        g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `800 40px ${F}`; g.fillText(store, R, 52);
        g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `600 20px ${F}`; g.direction = 'ltr'; g.fillText(str(S['رقم التليفون المعروض']) || '', R, 92); g.direction = 'rtl';
        g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `800 38px ${F}`; g.fillText('فاتورة', P, 48);
        g.direction = 'ltr'; g.fillStyle = '#fff'; g.font = `600 17px ${F}`; g.fillText(h.no, P, 94); g.direction = 'rtl';
        let y = 160;
        if (pi === 0) meta.forEach(m => {
            g.textAlign = 'right'; g.font = `600 20px ${F}`; g.fillStyle = '#8A8F88'; g.fillText(m[0], R, y);
            g.font = `800 21px ${F}`; g.fillStyle = '#3B2410'; const ls = wrap(g, m[1], W - 2 * P - 150);
            if (m[0] === 'الموبايل') g.direction = 'ltr';
            ls.forEach((l, i) => g.fillText(l, R - 150, y + i * 30)); g.direction = 'rtl'; y += Math.max(38, ls.length * 30 + 8);
        });
        y += 14; g.fillStyle = '#DE5718'; g.fillRect(P, y, W - 2 * P, 46); g.fillStyle = '#fff'; g.font = `800 20px ${F}`;
        g.textAlign = 'right'; g.fillText('الصنف', R - 12, y + 24); g.textAlign = 'center'; g.fillText('الكمية', 390, y + 24); g.fillText('السعر', 280, y + 24); g.fillText('الإجمالي', 140, y + 24);
        y += 46;
        items.forEach((r, i) => {
            g.font = `700 21px ${F}`; const ls = wrap(g, r.name, NAMEW), h2 = Math.max(48, ls.length * 30 + 16);
            if (i % 2 === 0) { g.fillStyle = '#fff'; g.fillRect(P, y, W - 2 * P, h2); }
            g.fillStyle = '#3B2410'; g.textAlign = 'right'; ls.forEach((l, k) => g.fillText(l, R - 12, y + 24 + k * 30));
            g.textAlign = 'center'; g.fillText(String(r.qty), 390, y + h2 / 2); g.fillText(r.u !== null ? fmt(r.u) : '—', 280, y + h2 / 2);
            g.font = `800 21px ${F}`; g.fillText(r.u !== null ? fmt(r.u * r.qty) : '—', 140, y + h2 / 2);
            g.fillStyle = '#E6E1D6'; g.fillRect(P, y + h2 - 1, W - 2 * P, 1); y += h2;
        });
        y += 20;
        if (last) {
            const bx = P, bw = 330;
            [['المجموع', fmt(sub) + ' ' + c], [h.dm ? 'التوصيل — ' + h.dm : 'التوصيل', delivery ? fmt(delivery) + ' ' + c : 'مجاني']].forEach(t => {
                g.textAlign = 'right'; g.font = `600 21px ${F}`; g.fillStyle = '#6B706A'; g.fillText(t[0], bx + bw, y + 18);
                g.textAlign = 'left'; g.font = `800 21px ${F}`; g.fillStyle = '#3B2410'; g.fillText(t[1], bx, y + 18); y += 38;
            });
            g.fillStyle = '#DE5718'; g.fillRect(bx, y + 4, bw, 56);
            g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `800 24px ${F}`; g.fillText('الإجمالي', bx + bw - 14, y + 33);
            g.textAlign = 'left'; g.fillText(fmt(h.total) + ' ' + c, bx + 14, y + 33); y += 80;
        }
        g.textAlign = 'center'; g.fillStyle = '#7A7F78'; g.font = `600 19px ${F}`;
        g.fillText('شكراً لتعاملك مع ' + store + (chunks.length > 1 ? `  •  صفحة ${pi + 1} من ${chunks.length}` : ''), W / 2, y + 22);
        return y + 56;
    };
    const blobs = [];
    for (let pi = 0; pi < chunks.length; pi++) {
        const probe = document.createElement('canvas').getContext('2d'), H = Math.ceil(draw(probe, chunks[pi], pi, pi === chunks.length - 1));
        const cv = document.createElement('canvas'), sc = H > 4200 ? 1 : 2; cv.width = W * sc; cv.height = H * sc;
        const g = cv.getContext('2d'); g.scale(sc, sc); draw(g, chunks[pi], pi, pi === chunks.length - 1);
        blobs.push(await new Promise(r => cv.toBlob(r, mime || 'image/png', 0.86)));
    }
    return blobs;
}
async function invoiceFiles(h) { const bl = await buildInvoiceBlobs(h); return bl.map((b, i) => new File([b], `فاتورة-${h.no}${bl.length > 1 ? '-' + (i + 1) : ''}.png`, { type: 'image/png' })); }
function downloadFiles(files) { files.forEach((f, i) => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); setTimeout(() => { a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, i * 500); }); }
async function shareInvoice(h, saveOnly) {
    toast('بجهّز صورة الفاتورة...');
    try {
        const files = await invoiceFiles(h);
        if (!saveOnly && navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title: 'فاتورة ' + h.no }); return; }
        downloadFiles(files); toast(saveOnly ? 'اتحفظت صورة الفاتورة' : 'اتحفظت صورة الفاتورة — ابعتها على واتساب');
    } catch (e) { if (e && e.name === 'AbortError') return; toast('معرفتش أجهز الصورة، جرّب تاني'); }
}
async function offerInvoice(h, opts) {
    const send = !!opts; if (!h || (!send && isNo(S['إرسال صورة الفاتورة بعد الطلب']))) return;
    let m = $('invoice-modal'); if (!m) { m = document.createElement('div'); m.id = 'invoice-modal'; m.className = 'inv-overlay'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'الفاتورة'); document.body.appendChild(m); }
    window.__inv = h; window.__invText = send ? opts.text : ''; window.__invFiles = null;
    if (!send) {
        m.innerHTML = `<div class="inv-wrap inv-send"><div class="inv-sheet"><div class="inv-ok"><i class="fas fa-circle-check"></i></div><h3>اتجهّز طلبك وفاتورتك</h3><p>بعد ما رسالة الطلب توصل على واتساب، ابعت صورة الفاتورة كمان عشان نجهّز طلبك أسرع.</p>
        <div class="inv-actions col"><button data-inv="share"><i class="fab fa-whatsapp"></i> إرسال صورة الفاتورة</button><button data-inv="save"><i class="fas fa-download"></i> حفظ الصورة</button><button data-inv="close">مش دلوقتي</button></div></div></div>`;
        m.classList.add('open'); return;
    }
    m.innerHTML = '<div class="inv-wrap inv-send"><div class="inv-sheet"><div class="inv-ok"><i class="fas fa-spinner fa-spin"></i></div><h3>بجهّز فاتورتك...</h3></div></div>'; m.classList.add('open');
    try {
        const files = await invoiceFiles(h); window.__invFiles = files;
        m.innerHTML = `<div class="inv-wrap inv-send"><div class="inv-sheet"><h3>راجع فاتورتك وابعتها</h3><p>طلبك اتسجّل ✅ — دوس «إرسال» واختار محادثة المتجر على واتساب، وهتتبعت الفاتورة مع الطلب.</p>
        <div class="inv-prev">${files.map(f => `<img src="${URL.createObjectURL(f)}" alt="الفاتورة">`).join('')}</div>
        <div class="inv-actions col"><button data-inv="send"><i class="fab fa-whatsapp"></i> إرسال الطلب والفاتورة على واتساب</button><button data-inv="save"><i class="fas fa-download"></i> حفظ الصورة</button><button data-inv="close">إغلاق</button></div></div></div>`;
    } catch (e) { m.innerHTML = '<div class="inv-wrap inv-send"><div class="inv-sheet"><h3>طلبك اتسجّل ✅</h3><p>معرفتش أجهّز الصورة. هنفتح لك الواتساب بالنص.</p><div class="inv-actions col"><button data-inv="textwa">فتح واتساب</button></div></div></div>'; }
}
function sendOrderShare() {
    const h = window.__inv, text = window.__invText || '', files = window.__invFiles; if (!files) return;
    const wa = waUrl(text);
    copyText(text);
    const done = () => { const m = $('invoice-modal'); if (m) m.classList.remove('open'); };
    if (navigator.canShare && navigator.canShare({ files, text })) navigator.share({ files, text, title: 'طلب ' + h.no }).then(done).catch(er => { if (!er || er.name !== 'AbortError') toast('معرفتش أشارك الصورة، جرّب «حفظ الصورة»'); });
    else if (navigator.canShare && navigator.canShare({ files })) navigator.share({ files, title: 'طلب ' + h.no }).then(done).catch(er => { if (!er || er.name !== 'AbortError') toast('معرفتش أشارك الصورة، جرّب «حفظ الصورة»'); });
    else { downloadFiles(files); openTab(wa); toast('اتحفظت الفاتورة — ضيفها في محادثة واتساب'); done(); }
}
document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-extract]')) return;
    if (!cart.length) { toast('السلة فاضية'); return; }
    const t = totals(), g = (id) => { const el = $(id); return el ? str(el.value) : ''; };
    showInvoice({ no: 'فاتورة مبدئية', ts: new Date().toISOString(), phone: g('cust-phone'), name: g('cust-name'), address: g('cust-address'), payment: g('cust-pay'), landmark: g('cust-landmark'), sub: t.sub, delivery: t.delivery, dm: t.method, total: t.total, items: cart.map(i => ({ name: i.base, variant: i.variant, qty: i.qty, price: i.price })) });
});
window.tmInvoice = { build: buildInvoiceBlobs, share: shareInvoice };

/* ---------- الفاتورة ---------- */
function showInvoice(h) {
    const c = esc(cur()), d = new Date(h.ts), unit = (x) => { if (x.price != null) return x.price; const p = findProd(x.name, x.sku, null, x.variant); return p ? priceInfo(p, x.variant).price : null; };
    const rows = h.items.map(x => ({ x, u: unit(x) })), known = rows.every(r => r.u !== null);
    const sub = h.sub != null ? h.sub : (known ? rows.reduce((s2, r) => s2 + r.u * r.x.qty, 0) : h.total);
    const delivery = h.delivery != null ? h.delivery : Math.max(0, h.total - sub);
    let m = $('invoice-modal'); if (!m) { m = document.createElement('div'); m.id = 'invoice-modal'; m.className = 'inv-overlay'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'الفاتورة'); document.body.appendChild(m); }
    const line = (k, v, l) => v ? `<div><span>${k}</span><b>${l ? ltr(v) : esc(v)}</b></div>` : '';
    m.innerHTML = `<div class="inv-wrap"><div class="inv-sheet">
        <div class="inv-head"><div><h2>${esc(str(S['اسم المتجر']) || 'ترولي ماركت')}</h2><p>${ltr(str(S['رقم التليفون المعروض']) || '')}</p></div><div class="inv-tag"><b>فاتورة</b><span>${esc(h.no)}</span></div></div>
        <div class="inv-meta">${line('التاريخ', d.toLocaleDateString('ar-EG') + ' — ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}${line('العميل', h.name)}${line('الموبايل', h.phone, 1)}${line('العنوان', h.address)}${line('علامة مميزة', h.landmark)}${line('طريقة الدفع', h.payment)}</div>
        <table class="inv-table"><thead><tr><th>#</th><th>الطلب</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.x.name)}${r.x.variant ? ' (' + esc(r.x.variant) + ')' : ''}</td><td>${r.x.qty}</td><td>${r.u !== null ? fmt(r.u) : '—'}</td><td>${r.u !== null ? fmt(r.u * r.x.qty) : '—'}</td></tr>`).join('')}</tbody></table>
        <div class="inv-totals"><div><span>المجموع</span><b>${fmt(sub)} ${c}</b></div><div><span>${esc(h.dm ? 'التوصيل — ' + h.dm : 'التوصيل')}</span><b>${delivery ? fmt(delivery) + ' ' + c : 'مجاني'}</b></div><div class="g"><span>الإجمالي</span><b>${fmt(h.total)} ${c}</b></div></div>
        <p class="inv-foot">شكراً لتعاملك مع ${esc(str(S['اسم المتجر']) || 'ترولي ماركت')}</p></div>
        <div class="inv-actions"><button data-inv="share"><i class="fas fa-image"></i> إرسال كصورة</button><button data-inv="print"><i class="fas fa-print"></i> طباعة / PDF</button><button data-inv="close">إغلاق</button></div></div>`;
    window.__inv = h; m.classList.add('open');
}
document.addEventListener('click', (e) => {
    const ib = e.target.closest('[data-inv]'); if (!ib) { if (e.target.id === 'invoice-modal') e.target.classList.remove('open'); return; }
    const k = ib.dataset.inv; if (k === 'close') $('invoice-modal').classList.remove('open'); else if (k === 'share') shareInvoice(window.__inv); else if (k === 'send') sendOrderShare(); else if (k === 'textwa') { openTab(waUrl(window.__invText || '')); $('invoice-modal').classList.remove('open'); } else if (k === 'save') { if (window.__invFiles) { downloadFiles(window.__invFiles); toast('اتحفظت صورة الفاتورة'); } else shareInvoice(window.__inv, true); } else window.print();
});
document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ord]'); if (!b) return;
    const card = b.closest('.ord-card'), gi = +card.dataset.i, hist = getHist(), h = hist[gi]; if (!h) return;
    if (b.dataset.ord === 'again') { reorderItem(h); return; }
    if (b.dataset.ord === 'invoice') { showInvoice(h); return; }
});

function toggleCart(force) {
    const open = force === undefined ? !$('cart-sidebar').classList.contains('open') : force;
    $('cart-sidebar').classList.toggle('open', open); $('overlay').classList.toggle('show', open);
}
/* النوافذ المقفولة (السلة والبحث والحساب) ما تتقراش لقارئ الشاشة: aria-hidden بيتظبط تلقائي مع كلاس open */
['cart-sidebar', 'search-modal', 'acct-modal'].forEach(id => { const el = $(id); if (!el) return; const sync = () => el.setAttribute('aria-hidden', el.classList.contains('open') ? 'false' : 'true'); sync(); new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] }); });
function closeOverlays() { const iv = $('invoice-modal'); if (iv) iv.classList.remove('open'); toggleCart(false); toggleSearch(false); const am = $('acct-modal'); if (am) am.classList.remove('open'); $('lightbox').classList.remove('show'); }
const FIELDS = { 'cust-name': 'cust_name', 'cust-address': 'cust_address', 'cust-landmark': 'cust_landmark', 'cust-phone': 'cust_phone' };
function loadCustomerFields() { Object.entries(FIELDS).forEach(([id, k]) => { if (!$(id)) return; $(id).value = ls.get(k) || ''; $(id).addEventListener('input', () => ls.set(k, $(id).value)); }); if (accountsOn()) setCustomerFields(getUser()); syncAccountUI(); }
async function checkout() {
    if (!cart.length) return toast('السلة فارغة');
    const t = totals(); const c = cur();
    if (t.min && t.sub < t.min) return toast(`الحد الأدنى للطلب ${fmt(t.min)} ${c}`);
    const payEl = $('cust-pay'), pay = payEl && payEl.value ? payEl.value : '';
    if (!getCleanPhone(S['رقم الواتساب'])) { toast('رقم واتساب المتجر غير مُعدّ في الإعدادات'); return; }
    const name = str($('cust-name').value), addr = str($('cust-address').value), notes = cart.some(i => isReadySku(i.sku)) ? str(S['ملاحظة الطلب المسبق في الفاتورة']) : '', land = str($('cust-landmark').value), phone = str($('cust-phone').value);
    const needPhone = !isNo(S['رقم الموبايل إجباري']);
    if ((needPhone || phone) && !validPhone(digits(phone))) { $('cust-phone').focus(); toast('اكتب رقم موبايل صحيح (مثال: 01012345678)'); return; }
    const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    const no = 'TM-' + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
    const line = '------------------', thin = '. . . . . . . . .';   // ASCII (كل حرف عربي/رمز بيطوّل رابط واتساب). ماينفعش يبدأ بـ«- » لأن واتساب بيحوّله نقطة قايمة
    let m = `🧾 *فاتورة*\n${line}\n`;
    m += `*رقم الفاتورة:* \u2066${no}\u2069\n*التاريخ:* ${d.toLocaleDateString('ar-EG')} — ${d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}\n`;
    if (name || phone || addr || land) { m += `${line}\n👤 *بيانات العميل*\n`; if (name) m += `الاسم: ${name}\n`; if (phone) m += `الموبايل: \u2066${digits(phone)}\u2069\n`; if (addr) m += `العنوان: ${addr}\n`; if (land) m += `علامة مميزة: ${land}\n`; }
    m += `${line}\n🛒 *الطلبات*\n`;
    cart.forEach((i, k) => { m += `${thin}\n${k + 1}) ${i.name}\n      ${fmt(i.qty)}${i.f ? ' كيلو' : ''} × ${fmt(i.price)} = *${fmt(i.price * i.qty)} ${c}*\n`; });
    if (notes) m += `${thin}\n${notes}\n`;
    m += `${line}\nالمجموع: ${fmt(t.sub)} ${c}\n`;
    if (t.show) { if (t.method) m += `🚚 طريقة التوصيل: ${t.method}\n`; m += `التوصيل: ${t.delivery ? fmt(t.delivery) + ' ' + c : 'مجاني'}\n`; }
    m += `💰 *الإجمالي: ${fmt(t.total)} ${c}*\n`;
    if (pay) m += `💳 طريقة الدفع: ${pay}\n`;
    m += line;
    if (str(S['رسالة نهاية الطلب'])) m += `\n${str(S['رسالة نهاية الطلب'])}`;
    const mv = str(S['طريقة إرسال الطلب']), mode = /نص فقط/.test(mv) ? 'text' : /مشاركة/.test(mv) ? 'share' : 'text';
    try {
        const url = getOrderApiUrl();
        const hist = getHist(); hist.unshift({ no, ts: d.toISOString(), phone: digits(phone), name, address: addr, landmark: land, payment: pay, sub: t.sub, delivery: t.delivery, dm: t.method, total: t.total, items: cart.map(i => ({ name: i.base || String(i.name).replace(/ \([^()]*\)$/, ''), sku: i.sku || '', variant: i.variant || '', qty: i.qty, price: i.price })) });
        ls.set(HIST_KEY, JSON.stringify(hist.slice(0, 10)));
        if (accountsOn() && name && validPhone(digits(phone))) { saveUser(name, digits(phone), true); }
        if (url) {
            const baseOf = (i) => i.base || String(i.name).replace(/ \([^()]*\)$/, '');
            const prodCat = (i) => { if (isReadySku(i.sku)) return 'الطلبات الجاهزة'; const p = findProd(baseOf(i), i.sku, i.price, i.variant); return p ? str(p['القسم']) : ''; };
            const skuOf = (i) => isReadySku(i.sku) ? baseOf(i) : (i.sku && i.sku !== baseOf(i)) ? i.sku : baseOf(i);   // منتج اسمه متكرر بيتبعت للجدول «بيك رولز ‹15›» عشان يتفرق عن «بيك رولز ‹10›»
            const order = { orderNo: no, ts: d.toISOString(), name, phone: digits(phone), address: addr, landmark: land, notes, payment: pay, sub: t.sub, delivery: t.delivery, deliveryMethod: t.method, total: t.total, items: cart.map(i => ({ name: skuOf(i), variant: i.variant || '', qty: i.qty, price: i.price, category: prodCat(i) })) };
            sendToSheet(order);
        }
    } catch (e) { }
    ls.set('tm_last_cart', JSON.stringify({ t: Date.now(), cart }));              // نسخة احتياطية 24 ساعة (زر «استرجاع آخر سلة» في السلة الفاضية)
    if (mode === 'text') { const wu = waUrl(m), w = openTab(wu); if (!w) location.href = wu; }   // لو المتصفح منع النافذة بنفتح واتساب في نفس الصفحة
    cart = []; saveCart(); updateCartUI(); toggleCart(false); navigate('home'); window.scrollTo(0, 0);
    if (mode === 'share') offerInvoice(getHist()[0], { text: m });
}

window.TM={get route(){return currentRoute},get user(){return getUser()},get S(){return S},get products(){return allProducts},get offers(){return allOffers},get cats(){return CATEGORIES},get catMeta(){return catMeta},navigate:(r)=>navigate(r),catLabel:(c)=>catLabel(c),get cart(){return cart},totals:()=>totals(),cur:()=>cur(),fmt:(n)=>fmt(n),priceInfo:(p)=>priceInfo(p),phone:()=>getCleanPhone(S['رقم الواتساب']),cleanPhone:(r)=>getCleanPhone(r),get hiddenPages(){return Array.from(HIDDEN_PAGES)},art:(w,h,sd)=>artSvg(w,h,sd),hrefOf:(k,x)=>{const t=tgtOf({'يودّي على':k,'منتج أو رابط':x});return targetHref(t.type,t.value)},toast:(m)=>toast(String(m).slice(0,120)),copy:(t)=>copyText(String(t)),clear(){cart=[];saveCart();updateCartUI()}};

/* ---------- الأحداث (تفويض واحد لكل الصفحة) ---------- */
document.addEventListener('click', (e) => {
    const t = e.target;
    // قائمة الأنواع
    const disp = t.closest('.custom-select-display');
    if (disp) {
        const opts = disp.parentElement.querySelector('.custom-select-options');
        $$('.custom-select-options.show').forEach(o => { if (o !== opts) o.classList.remove('show'); });
        opts.classList.toggle('show'); return;
    }
    const opt = t.closest('.custom-option');
    if (opt) {
        const card = opt.closest('.product-card'); card.dataset.variant = opt.dataset.v;
        card.querySelector('.custom-select-display span').textContent = opt.dataset.v;
        setCardImg(card, opt.dataset.img || card.dataset.img0);   // صورة النوع بتتحمّل دلوقتي بس (مش قبل كده)، ولو مفيش صورة بيرجع إطار الأيقونة
        if (opt.dataset.pr) {                                   // السعر بيتغيّر مع النوع
            const pr = num(opt.dataset.pr), op = num(opt.dataset.op), pct = opt.dataset.pct, pc = card.querySelector('.price-container');
            card.dataset.price = pr;
            if (pc) pc.innerHTML = priceHtml(pr, op, op > pr);   // الكروت اللي ليها أنواع مفيهاش وحدة جنب السعر (الاسم والنوع كفاية)
            const bd = card.querySelector('.discount-badge:not(.tag-badge)');
            if (op > pr) { if (bd) bd.textContent = 'خصم ' + pct + '%'; else { const im = card.querySelector('.pimg'); if (im) im.insertAdjacentHTML('afterbegin', `<div class="discount-badge">خصم ${esc(pct)}%</div>`); } } else if (bd) bd.remove();
        }
        opt.parentElement.classList.remove('show'); return;
    }
    $$('.custom-select-options.show').forEach(o => o.classList.remove('show'));
    // الكمية والإضافة
    const q = t.closest('.qty-btn');
    if (q) { const c = q.closest('.product-card'), i = c.querySelector('.qty-input'); i.value = stepQty(parseFloat(i.value), +q.dataset.q, c.dataset.frac === '1'); return; }
    const add = t.closest('.add-to-cart-btn'); if (add && add.disabled) return; if (add) { addToCart(add.closest('.product-card')); return; }
    // عناصر السلة
    const ci = t.closest('[data-ci]');
    if (ci) {
        const it = cart[+ci.dataset.idx]; if (!it) return;
        if (ci.dataset.ci === 'inc') it.qty = stepQty(it.qty, 1, it.f);
        else if (ci.dataset.ci === 'dec') it.qty = stepQty(it.qty, -1, it.f);
        else cart.splice(+ci.dataset.idx, 1);
        saveCart(); updateCartUI(); return;
    }
    // السلايدر: الانتقال للقسم
    const slide = t.closest('.slide-item[data-href]'); if (slide) { goHref(slide.dataset.href); return; }
    // روابط التنقل الداخلية (#home / #categories/... / #search=...)
    const nav = t.closest('a[href^="#"]');
    if (nav && nav.getAttribute('href').length > 1) {
        e.preventDefault(); goHref(nav.getAttribute('href')); return;
    }
    // الأزرار العامة
    const act = t.closest('[data-action]');
    if (!act) return;
    switch (act.dataset.action) {
        case 'toggle-search': toggleSearch(); break;
        case 'toggle-cart': toggleCart(); break;
        case 'close-overlays': closeOverlays(); break;
        case 'checkout': checkout(); break;
        case 'account': toggleAccount(); break;
        case 'acct-save': submitAccount(); break;
        case 'acct-edit': renderAccount('edit'); break;
        case 'acct-orders': toggleAccount(false); navigate('orders'); break;
        case 'acct-back': renderAccount(); break;
        case 'acct-wipe': if (confirm('هنمسح بياناتك وطلباتك السابقة من الجهاز ده؟')) { [ACC_KEY, HIST_KEY, OUTBOX, 'cart_v2', 'tm_last_cart', 'tm_lost', 'cust_name', 'cust_phone', 'cust_address', 'cust_notes', 'cust_landmark'].forEach(k => ls.del(k)); cart = []; updateCartUI(); ['cust-name', 'cust-phone', 'cust-address', 'cust-notes', 'cust-landmark'].forEach(id => { const el = $(id); if (el) el.value = ''; }); syncAccountUI(); renderAccount(); toast('اتمسحت بياناتك من الجهاز'); } break;
        case 'acct-logout': if (confirm('تسجيل الخروج من الحساب؟')) { [ACC_KEY, 'cust_name', 'cust_phone', 'cust_address', 'cust_landmark'].forEach(k => ls.del(k)); ['cust-name', 'cust-phone', 'cust-address', 'cust-landmark'].forEach(id => { if ($(id)) $(id).value = ''; }); syncAccountUI(); renderAccount(); } break;
        case 'acct-reorder': reorder(+act.dataset.i); break;
        case 'restore-cart': { try { const b = JSON.parse(ls.get('tm_last_cart') || 'null'); if (b && Array.isArray(b.cart)) { ls.set('cart_v2', JSON.stringify(b.cart)); ls.del('tm_last_cart'); location.reload(); } } catch (e) {} break; }
        case 'clear-cart': if (cart.length && confirm('تفريغ السلة؟')) { cart = []; saveCart(); updateCartUI(); } break;
        case 'lightbox': { const lb = $('lightbox'); lb.querySelector('img').src = act.src; lb.classList.add('show'); break; }
        case 'close-lightbox': $('lightbox').classList.remove('show'); break;
    }
});
window.addEventListener('popstate', (e) => route((e.state && e.state.r) || 'home'));
$('search-input').addEventListener('input', () => { clearTimeout(searchT); searchT = setTimeout(performSearch, 120); });
$('sort-select').addEventListener('change', (e) => { sortMode = e.target.value; const p = String(currentRoute).split('/'); renderCategories(p[1] || 'الكل'); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlays(); });
// صورة بديلة لأي صورة لا تعمل
/* صورة مش موجودة (خانة فاضية أو مسار غلط أو الملف ما اترفعش): الكود بيرسم بديل مكانها.
   المنتجات = إطار برتقالي/بني بأيقونة القسم (phHTML). السلايدر والبنرات والمجلة والجاهز والهيرو = خلفية بألوان الموقع مزخرفة بأيقونات الأقسام بنفس مقاس الصورة المطلوبة (artSvg).
   «صورة المنتج الافتراضية» في الإعدادات لو اتكتبت بتظهر قبل إطار الأيقونة. الهيرو بيتعامل معاه fx.js (بيترسم بالكود لو صورته مش موجودة). */
const artCache = {};
function artIcons() {   // أيقونات أقسام الموقع الفعلية (لو أقل من 8 بنكمّلها من الأساسية)
    const ks = [];
    CATEGORIES.forEach(c => { const k = catIconKey(c); if (ks.indexOf(k) < 0) ks.push(k); });
    ['fruit', 'veg', 'nuts', 'crunch', 'drinks', 'dairy', 'bakery', 'spices', 'sweets', 'clean'].forEach(k => { if (ks.length < 8 && ks.indexOf(k) < 0) ks.push(k); });
    return ks;
}
/* خلفية w×h: تدرّج برتقالي→بني + دوائر + أيقونات الأقسام مبعثرة ومايلة بشفافية خفيفة. «seed» بيغيّر التوزيع عشان كل بانر/شريحة ما يطلعوش نسخة من بعض. الأيقونات بتتعرّف مرة واحدة (defs) وبتتكرّر بـ use فالحجم يفضل صغير. */
function artSvg(w, h, seed) {
    seed = (seed | 0) || 0;
    const ks = artIcons(), key = [w, h, seed, ks.join()].join('|');
    if (artCache[key]) return artCache[key];
    let a = ((w * 73856093) ^ (h * 19349663) ^ ((seed + 1) * 83492791)) >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const rot = seed % ks.length, pick = ks.slice(rot).concat(ks.slice(0, rot)).slice(0, 5);
    const T = window.TMI, defs = T ? pick.map((k, n) => `<g id="i${n}">${T.raw(k)}</g>`).join('') : '';
    const m = Math.min(w, h), cell = m * .34, sp = cell * 1.35;
    let uses = '', n = 0;
    if (T) for (let r = 0; r * sp - sp / 2 < h; r++) for (let c = 0; c * sp - sp / 2 < w; c++) {
        const s = cell * (.72 + rnd() * .3) / 64, x = c * sp - sp / 2 + (r % 2 ? sp / 2 : 0) + (rnd() - .5) * sp * .25, y = r * sp - sp / 2 + (rnd() - .5) * sp * .25, d = (rnd() - .5) * 52;
        uses += `<use href="#i${n++ % pick.length}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${d.toFixed(0)} ${(32 * s).toFixed(0)} ${(32 * s).toFixed(0)}) scale(${s.toFixed(3)})" opacity="${(.09 + rnd() * .07).toFixed(2)}"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DE5718"/><stop offset="1" stop-color="#5A3114"/></linearGradient>${defs}</defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * .22}" cy="${h * .5}" r="${m * .42}" fill="#fff" opacity=".07"/><circle cx="${w * .88}" cy="${h * .95}" r="${m * .45}" fill="#fff" opacity=".05"/><g fill="#F4F1E9">${uses}</g></svg>`;
    return (artCache[key] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg));
}
const slot = (i) => {   // مكان الصورة ← مقاس الخلفية المرسومة (null = مش مكان معروف)
    if (i.closest('.slide-item')) return [1200, 600];
    if (i.closest('.banner-link')) return [1200, 600];
    if (i.closest('.mag2')) return [800, 1130];
    if (i.closest('.rd-card')) return [1200, 900];
    return null;
};
document.addEventListener('error', (e) => {
    const i = e.target; if (!i || i.tagName !== 'IMG' || i.src === PLACEHOLDER || !i.closest) return;
    if (i.closest('.fx-hero')) return;
    if (i.classList.contains('ql-img')) { const t = i.closest('.ql-tile'); if (t) { i.outerHTML = phIco(t.dataset.ico); return; } }   // صورة مربع سريع وقعت: أيقونته
    const card = i.classList.contains('product-img') ? i.closest('.product-card') : null;
    if (card) {   // صورة منتج وقعت: الافتراضية من الإعدادات (لو متكتبة) وبعدها إطار أيقونة القسم
        const d = str(S['صورة المنتج الافتراضية']);
        if (d && !i.dataset.fb && !i.src.endsWith(d)) { i.dataset.fb = 1; i.src = d; return; }
        i.outerHTML = phHTML(card.dataset.ico, card.dataset.name); return;
    }
    const n = +i.dataset.fb || 0; if (n > 1) return;
    i.dataset.fb = n + 1;
    const art = slot(i);
    i.src = art ? artSvg(art[0], art[1], i.dataset.seed) : artSvg(400, 400);
}, true);

document.addEventListener('DOMContentLoaded', () => { loadExcelData(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
/* ترولي ماركت فيرجن 71 */
