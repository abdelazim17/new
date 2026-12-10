/* Trolley Market — effects layer. Safe: if anything fails, the site works as before. */
(function(){
'use strict';
if(!window.TMI)window.TMI={key:function(){return ''},svg:function(){return ''},labels:{},keys:[]};
var root=document.documentElement,PAGES={'page-home':'HOME','page-categories':'CATEGORIES','page-catalog':'OFFERS','page-ready':'READY'};
var SEL='.product-card,.section-header,.static-banner,.split-banners,.swipe-slider-container,.catalog-page,.category-filter-bar';
function yes(k){try{return TM.S[k]!=='لا'}catch(e){return true}}
function S_(k,d){try{return TM.S[k]||d}catch(e){return d}}
root.classList.add('fx');

/* 1) scroll reveal */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
function arm(scope){(scope||document).querySelectorAll(SEL).forEach(function(el){
  if(el.__fx)return;el.__fx=1;if(el.closest&&el.closest('#search-results'))return;
  var i=Array.prototype.indexOf.call(el.parentNode.children,el);
  el.style.setProperty('--d',(i%6)*0.06+'s');el.classList.add('fx-reveal');io.observe(el)})}

/* 2) mp4/webm in Excel image cells -> muted looping video */
function vids(scope){(scope||document).querySelectorAll('img[src$=".mp4"],img[src$=".webm"]').forEach(function(im){
  var v=document.createElement('video');v.src=im.getAttribute('src');v.preload='metadata';v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');
  v.className=(im.className+' fx-vid').trim();v.style.cssText=im.style.cssText;im.replaceWith(v);v.play&&v.play().catch(function(){})})}

/* 3) hero — supermarket style */
var COL=['#DE5718','#DE5718','#DE5718','#DE5718','#DE5718','#9C3B12'];
/* اختيار الأيقونة من اسم القسم لو خانة «أيقونة» فاضية: الاسم بيتوحّد الأول (أ/إ/آ=ا، ة=ه، ى=ي) والأطول والأدق قبل الأقصر («ألبان» قبل «لب») */
var ICON=[['فاكه','fruit'],['فواك','fruit'],['خضر','veg'],['خضار','veg'],['مكسر','nuts'],['مقرمش','crunch'],['تسالي','crunch'],['سناكس','crunch'],['شيبس','crunch'],['مشروب','drinks'],['عصير','drinks'],['عصائر','drinks'],['عصاير','drinks'],['بقال','grocery'],['البان','dairy'],['لبن','dairy'],['جبن','dairy'],['مخبوز','bakery'],['عيش','bakery'],['توابل','spices'],['بهار','spices'],['حلوي','sweets'],['منظف','clean'],['لب','nuts']];
function icon(n){n=String(n||'').replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');for(var i=0;i<ICON.length;i++)if(n.indexOf(ICON[i][0])>-1)return ICON[i][1];return 'grocery'}
function hero(){
  var home=document.getElementById('page-home');if(!home||home.querySelector('.fx-hero')||!yes('إظهار الهيرو'))return;
  if(!window.TM||!TM.cats.length)return;
  var h=document.createElement('section');h.className='fx-hero fx-hero-img';
  var dsk=S_('صورة الهيرو',''),mob=S_('صورة الهيرو (موبايل)',''),lnk=(window.TM&&TM.hrefOf&&TM.hrefOf(S_('الهيرو يودّي على','كل الأقسام'),S_('الهيرو: منتج أو رابط','')))||'#categories';
  h.innerHTML='<a class="fx-hero-link" href="'+lnk.replace(/"/g,'')+'"><picture><source media="(max-width:700px)"><img alt="ترولي ماركت" decoding="async" fetchpriority="high"></picture></a>';
  var lk=h.querySelector('a'),pic=h.querySelector('picture'),im=pic.querySelector('img'),so=pic.querySelector('source');
  var A=(window.TM&&TM.art)||function(){return ''};
  /* مفيش صورة هيرو (أو ملفها مش موجود): الكود بيرسم هيرو بألوان الموقع واسمه (نفس المقاس: 16:9 كمبيوتر و4:5 موبايل) */
  function drawn(){
    if(h.__fb)return;h.__fb=1;h.classList.add('fx-hero-drawn');pic.textContent='';
    var s2=document.createElement('source'),i2=document.createElement('img');
    s2.media='(max-width:700px)';s2.srcset=A(800,1000);i2.alt='';i2.decoding='async';i2.src=A(1600,900);
    pic.appendChild(s2);pic.appendChild(i2);
    var o=document.createElement('div');o.className='fx-hero-fb';
    o.innerHTML='<svg class="fb-cart" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="#F4F1E9"/><path d="M27 35h11l9 34h38l8-25H43" fill="none" stroke="#DE5718" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="85" r="6.5" fill="#DE5718"/><circle cx="80" cy="85" r="6.5" fill="#DE5718"/></svg><b></b><em></em><span></span>';
    o.querySelector('b').textContent=S_('اسم المتجر','ترولي ماركت');
    o.querySelector('em').textContent=S_('الاسم الإنجليزي','TROLLEY MARKET');
    o.querySelector('span').textContent=S_('وصف الموقع','كل طلبات البيت لحد البيت');
    lk.appendChild(o)}
  if(!dsk&&!mob){drawn()}
  else{
    if(mob)so.setAttribute('srcset',mob);else so.remove();
    im.src=dsk||mob;
    var tried={},abs=function(u){try{return new URL(u,location.href).href}catch(e){return u}};   // موبايل فشل ← الكمبيوتر ← الهيرو المرسوم بالكود (مفيش أيقونة مكسورة ولا فراغ)
    im.onerror=function(){tried[abs(im.currentSrc||im.src)]=1;
      if(so&&so.parentNode){so.remove();var nx=im.getAttribute('src');if(nx&&!tried[abs(nx)])return}
      drawn()}}
  window.__fxCats=null;
  home.insertBefore(h,home.firstChild);
  if(window.__fxCats)h.after(window.__fxCats);
  arm(home);
}

/* 3b) عروض اليوم = البرتقالي الثابت | وإعدادات الألوان من data.xlsx */
function offers(){var h=document.getElementById('today-offers');if(!h||h.dataset.of)return;h.dataset.of=1;h.classList.add('fx-offers-head');var g=h.nextElementSibling;if(g)g.classList.add('fx-offers-grid')}
function themeSet(){if(!window.TM||!TM.S)return;var ok=function(c){return /^#[0-9a-f]{3,8}$/i.test(String(c||'').trim())};
  var o=S_('لون عروض اليوم',''),c=S_('لون زر السلة',''),t1=S_('لون نقاط الثقة (فوق الزر الأول)',''),t2=S_('لون نقاط الثقة (فوق الزر الثاني)','');if(ok(t1))root.style.setProperty('--tc1',String(t1).trim());if(ok(t2))root.style.setProperty('--tc2',String(t2).trim());
  if(ok(o))root.style.setProperty('--offer',String(o).trim());if(ok(c))root.style.setProperty('--cartbtn',String(c).trim());
  var hs=S_('قوة الهالات','متوسطة');root.style.setProperty('--ha',hs==='خفيفة'?'16%':hs==='قوية'?'42%':'26%');document.body.classList.toggle('fx-nohalo',S_('هالات الألوان','نعم')==='لا');document.body.classList.toggle('fx-mono',S_('تلوين الأقسام بألوانها','نعم')==='لا');document.body.classList.toggle('fx-nav-flat',S_('شكل شريط التنقل السفلي','ملتصق')==='ملتصق')}


/* 3d) طريقة الدفع في السلة */
function payInit(){var sel=document.getElementById('cust-pay'),box=document.getElementById('pay-box');if(!sel||sel.dataset.ok||!window.TM||!TM.S)return;sel.dataset.ok=1;
  if(S_('إظهار طريقة الدفع','نعم')==='لا'){box.style.display='none';sel.innerHTML='';return}
  var list=[1,2,3,4,5].map(function(i){return String(S_('طريقة الدفع '+i,i==1?'الدفع عند الاستلام':'')).trim()}).filter(Boolean);
  sel.innerHTML='';list.forEach(function(x){var o=document.createElement('option');o.textContent=x;sel.appendChild(o)});
  var note=document.getElementById('pay-note'),txt=S_('ملاحظة الدفع الإلكتروني','');
  function sync(){var cod=/عند الاستلام|كاش عند|نقد/.test(sel.value);note.textContent=(!cod&&txt)?txt:'';note.style.display=note.textContent?'block':'none'}
  sel.addEventListener('change',sync);sync()}

/* 3e) الفوتر الثابت (في كل الصفحات): الاسم، وتحته عمودين: روابط سريعة | تواصل (رقم التليفون ومنطقة العمل)، وتحتهم أيقونات واتساب والسوشيال، وآخر حاجة سطر الحقوق */
/* سطر حقوق أيقونات الأقسام (Flaticon — النسخة المجانية بتطلب ذكر المصمم). اكتب «بدون» في «مصممو الأيقونات» لو اشتركت اشتراك مدفوع */
function iconCredit(){var nm=String(S_('مصممو الأيقونات','')).trim();if(nm==='بدون')return null;
  var d=document.createElement('div');d.className='ft-credit';d.appendChild(document.createTextNode('أيقونات الأقسام '+(nm?'من تصميم ':'من ')));
  if(nm){var b=document.createElement('bdi');b.dir='auto';b.textContent=nm;d.appendChild(b);d.appendChild(document.createTextNode(' — '))}
  var a=document.createElement('a');a.href='https://www.flaticon.com';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Flaticon';d.appendChild(a);return d}
function footer(){if(document.getElementById('fx-footer')||document.getElementById('fx-credit')||!window.TM||!TM.S||!TM.cats.length)return;
  if(S_('إظهار الفوتر','نعم')==='لا'){var c0=iconCredit();if(c0){c0.id='fx-credit';c0.classList.add('ft-credit-solo');var o0=document.getElementById('site-footer');(o0&&o0.parentNode?o0.parentNode:document.body).insertBefore(c0,o0?o0.nextSibling:null)}return}
  var nm=S_('اسم المتجر','ترولي ماركت'),ph=S_('رقم التليفون المعروض',''),wa=TM.cleanPhone(S_('رقم واتساب التواصل','')||S_('رقم الواتساب','')),ar=S_('منطقة العمل','');
  var soc=[['رابط فيسبوك','fab fa-facebook-f','فيسبوك'],['رابط إنستجرام','fab fa-instagram','إنستجرام'],['رابط تيك توك','fab fa-tiktok','تيك توك'],['رابط يوتيوب','fab fa-youtube','يوتيوب'],['رابط تيليجرام','fab fa-telegram','تيليجرام'],['رابط تويتر','fab fa-twitter','تويتر'],['رابط الخريطة','fas fa-location-dot','الموقع على الخريطة']].filter(function(x){return /^https?:\/\//i.test(String(S_(x[0],'')).trim())});
  var f=document.createElement('footer');f.id='fx-footer';f.className='fx-footer';
  f.innerHTML='<div class="ft-in"><div class="ft-brand"><h3></h3><p></p></div><div class="ft-col ft-links"><h4>روابط سريعة</h4><nav></nav></div><div class="ft-col ft-contact"><h4>تواصل</h4><div class="ft-cl"></div></div></div><div class="ft-soc"></div><div class="ft-copy"></div>';
  f.querySelector('.ft-brand h3').textContent=nm;
  var bp=f.querySelector('.ft-brand p'),dsc=S_('وصف الفوتر','');if(dsc)bp.textContent=dsc;else bp.remove();
  var nav=f.querySelector('nav');[['#home','اسم صفحة الرئيسية','الرئيسية'],['#categories','اسم صفحة الأقسام','الأقسام'],['#catalog','عروض اليوم','عروض اليوم'],['#catalog','اسم صفحة المجلة','المجلة'],['#ready','اسم صفحة الجاهز','الطلبات الجاهزة']].forEach(function(l,i){
    if(i===2){var a2=document.createElement('a');a2.href='#home';a2.textContent=S_('عنوان قسم العروض','عروض اليوم');a2.dataset.off=1;nav.appendChild(a2);return}
    var a=document.createElement('a');a.href=l[0];a.textContent=S_(l[1],l[2]);nav.appendChild(a)});
  function ico(c){var i=document.createElement('i');i.className=c;i.setAttribute('aria-hidden','true');return i}
  function txt(el,t,ltr){var b=document.createElement('bdi');b.dir=ltr?'ltr':'auto';b.textContent=t;el.appendChild(b);return b}
  /* التليفون: على الموبايل الضغط = اتصال مباشر. على الكمبيوتر (مفيهوش اتصال) الضغط = نسخ الرقم */
  var cl=f.querySelector('.ft-cl');
  var canCall=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'')||(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches);
  var tel=String(ph).replace(/[^\d+]/g,'');
  if(ph){
    if(tel.length>=5){
      var pb=document.createElement(canCall?'a':'button');pb.className='ft-line ft-phone';
      var pi=ico(canCall?'fas fa-phone':'fas fa-copy');pb.appendChild(pi);txt(pb,ph,1);
      if(canCall){pb.href='tel:'+tel;pb.setAttribute('aria-label','اتصل '+ph)}
      else{pb.type='button';pb.title='اضغط لنسخ الرقم';pb.setAttribute('aria-label','انسخ الرقم '+ph);
        pb.addEventListener('click',function(){TM.copy(tel).then(function(ok){TM.toast(ok?'اتنسخ الرقم: '+tel:'معرفتش أنسخ الرقم، اكتبه بإيدك: '+tel);if(ok){pi.className='fas fa-check';setTimeout(function(){pi.className='fas fa-copy'},1800)}})})}
      cl.appendChild(pb)}
    else{var pr=document.createElement('div');pr.className='ft-line';pr.appendChild(ico('fas fa-phone'));txt(pr,ph);cl.appendChild(pr)}}
  if(ar){var ad=document.createElement('div');ad.className='ft-line ft-area';ad.appendChild(ico('fas fa-location-dot'));var w=document.createElement('span');var l1=document.createElement('small');l1.textContent='منطقة العمل';w.appendChild(l1);var l2=document.createElement('b'),sg=ar.split(/\s*[—–]\s*/).filter(Boolean);sg.forEach(function(t,i){var q=document.createElement('span');q.className='ft-seg';q.textContent=t;l2.appendChild(q);if(i<sg.length-1){var dd=document.createElement('span');dd.className='ft-dash';dd.textContent=' — ';l2.appendChild(dd)}});w.appendChild(l2);ad.appendChild(w);cl.appendChild(ad)}
  if(!cl.children.length){f.querySelector('.ft-contact').remove();f.querySelector('.ft-in').classList.add('ft-2')}
  /* أيقونات: واتساب أول واحدة، وبعدها السوشيال والموقع. كلها روابط خارجية بتفتح في تبويب جديد */
  var sc=f.querySelector('.ft-soc');
  if(wa)soc.unshift([null,'fab fa-whatsapp','واتساب','https://wa.me/'+wa]);
  if(!soc.length)sc.remove();else soc.forEach(function(x){var a=document.createElement('a');a.href=x[3]||S_(x[0],'');a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',x[2]);a.title=x[2];if(x[1].indexOf('whatsapp')>-1)a.className='ft-wa';a.appendChild(ico(x[1]));sc.appendChild(a)});
  f.querySelector('.ft-copy').textContent='© '+new Date().getFullYear()+' '+nm+' — '+S_('حقوق الفوتر','جميع الحقوق محفوظة');
  var cr=iconCredit();if(cr)f.appendChild(cr);
  var old=document.getElementById('site-footer');(old&&old.parentNode?old.parentNode:document.body).insertBefore(f,old?old.nextSibling:null);
  f.querySelectorAll('.ft-col nav a').forEach(function(a){a.addEventListener('click',function(){setTimeout(function(){window.scrollTo(0,0)},60)})});
  var offA=f.querySelector('a[data-off]');if(offA)offA.addEventListener('click',function(){setTimeout(function(){var t=document.getElementById('today-offers');if(t)t.scrollIntoView({behavior:'smooth'})},120)})}

/* 3f) اقتراحات البحث = الأقسام (مع زر إخفاء) */
function searchChips(){var m=document.getElementById('search-modal');if(!m||m.querySelector('.fx-chips')||!window.TM||!TM.cats.length)return;if(S_('إظهار اقتراحات البحث','نعم')==='لا')return;
  var box=document.createElement('div');box.className='fx-chips';box.innerHTML='<div class="fx-chips-h"><span>اقتراحات</span><button type="button" class="fx-chips-x">إخفاء الأقسام ✕</button></div><div class="fx-chips-l"></div>';
  var l=box.querySelector('.fx-chips-l');TM.cats.forEach(function(c){var a=document.createElement('a');a.href='#categories/'+encodeURIComponent(c);a.textContent=TM.catLabel(c);a.style.setProperty('--fc',catColor(c));a.addEventListener('click',function(){var x=document.querySelector('.close-search');if(x)setTimeout(function(){x.click()},30)});l.appendChild(a)});
  var x=box.querySelector('.fx-chips-x');x.onclick=function(){var h=l.classList.toggle('off');x.textContent=h?'إظهار الأقسام':'إخفاء الأقسام ✕'};
  var hd=m.querySelector('.search-header');hd.parentNode.insertBefore(box,hd.nextSibling)}

/* 3g) ألوان الهوية من الإعدادات */
function palette(){if(!window.TM||!TM.S)return;var ok=function(c){return /^#[0-9a-f]{3,8}$/i.test(String(c||'').trim())};
  [['لون الخطوط والأيقونات (بني)','--p-dark'],['لون الإبراز (برتقالي)','--p-green'],['لمسة فاتحة 1 (بيج غامق)','--p-lgreen'],['لمسة فاتحة 2 (بيج)','--p-llgreen'],['درجة البرتقالي','--p-orange'],['درجة الأصفر','--p-yellow'],['درجة الأحمر','--p-red'],['درجة الكريمي الفاتح','--p-cream1'],['درجة الكريمي','--p-cream2']].forEach(function(p){var v=S_(p[0],'');if(ok(v))root.style.setProperty(p[1],String(v).trim())})}

/* 3h) صورة المنتج لو مفيش صورة: سلة مرسومة بالكود (ثابتة، من غير ملف) بألوان الموقع */
window.tmFallbackSrc=function(){
  var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><circle cx="200" cy="200" r="150" fill="#F8DACC"/><circle cx="200" cy="200" r="118" fill="#fff"/><path d="M142 152h22l24 78h84l18-58H170" fill="none" stroke="#DE5718" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="196" cy="262" r="13" fill="#DE5718"/><circle cx="262" cy="262" r="13" fill="#DE5718"/></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)};
window.tmFallback=function(){return window.tmFallbackSrc()};

/* 4) progress bar */
var bar=document.createElement('div');bar.id='fx-bar';document.body.appendChild(bar);
function tick(){var m=document.documentElement.scrollHeight-innerHeight;bar.style.width=(m>0?scrollY/m*100:0)+'%'}
addEventListener('scroll',function(){requestAnimationFrame(tick)},{passive:true});


/* 4c) cart: drawer -> full page, floating button */
function cartExtras(){
  var sb=document.getElementById('cart-sidebar');if(!sb||document.getElementById('fx-full'))return;
  var cb=document.getElementById('checkout-btn');
  if(cb)cb.insertAdjacentHTML('beforebegin','<button id="fx-full" type="button" class="fx-fullbtn"><i class="fas fa-clipboard-check"></i> إتمام الطلب</button>');
  document.getElementById('fx-full').onclick=function(){sb.classList.add('fx-full')};
  var ttl=sb.querySelector('.cart-header h3');
  new MutationObserver(function(){
    if(ttl)ttl.textContent=sb.classList.contains('fx-full')?'فاتورة الطلب':'سلة المشتريات';
    if(sb.classList.contains('fx-full')&&!sb.classList.contains('open'))sb.classList.remove('fx-full')}).observe(sb,{attributes:true,attributeFilter:['class']})}

/* 4d) category colours / icons + page heads */
function catColor(n){var m=(window.TM&&TM.catMeta||{})[n]||{};if(/^#[0-9a-f]{3,8}$/i.test(m.color||''))return m.color;var i=TM.cats.indexOf(n);return COL[(i<0?0:i)%COL.length]}
function gico(k,c){var d=document.createElement('div');d.innerHTML=TMI.svg(k,c);return d.firstChild}
function catIco(n){var m=(TM.catMeta||{})[n]||{},raw=String(m.icon||'').trim(),k=window.TMI?TMI.key(raw):'';
  if(!k&&!raw&&window.TMI)k=icon(n);
  if(k&&window.TMI)return gico(k,'fx-cico-i');
  var i=document.createElement('i');i.className='fas fa-'+(/^[a-z0-9-]{2,40}$/i.test(raw)?raw:'tag')+' fx-cico-i';return i}
function paint(){if(!window.TM||!TM.cats.length)return;
  document.querySelectorAll('.section-header[data-cat]:not([data-pt])').forEach(function(h){h.dataset.pt=1;var n=h.dataset.cat,col=catColor(n);
    var sec=h.closest('.products-section')||h.parentNode;sec.style.setProperty('--acc',col);h.style.setProperty('--hc',col);h.insertBefore(catIco(n),h.firstChild)});
  document.querySelectorAll('.cat-filter-btn:not([data-pt])').forEach(function(b){b.dataset.pt=1;var n=b.dataset.cat||b.textContent.trim();if(TM.cats.indexOf(n)>-1)b.style.setProperty('--fc',catColor(n))})}
function tiles(n,all){var tl=document.createElement('div');tl.className='fx-tiles';
  if(all){var a0=document.createElement('a');a0.className='fx-tile';a0.href='#categories';a0.dataset.cat='';a0.innerHTML=TMI.svg('all','fx-cico-i')+'<span>الكل</span>';tl.appendChild(a0)}
  TM.cats.slice(0,n).forEach(function(c){var a=document.createElement('a');a.className='fx-tile';a.href='#categories/'+encodeURIComponent(c);a.dataset.cat=c;
    a.appendChild(catIco(c));var s=document.createElement('span');s.textContent=(TM.catLabel?TM.catLabel(c):c);a.appendChild(s);if((window.TM_DISABLED||[]).indexOf(c)>-1){a.classList.add('off');var o=document.createElement('em');o.textContent='غير متوفر حاليًا';a.appendChild(o)}tl.appendChild(a)});return tl}
function syncTiles(){var h='';try{h='#'+String((window.TM&&TM.route)||'')}catch(e){}var cat=h.indexOf('#categories/')===0?h.slice(12):'';
  document.querySelectorAll('.fx-pagehead .fx-tile:not([data-view])').forEach(function(t){var d=t.dataset.cat||'';t.classList.toggle('on',cat?d===cat:d==='')});
  var pc=document.getElementById('page-categories');if(pc)pc.style.setProperty('--pc',cat?catColor(cat):'#DE5718');
  var hint=document.getElementById('fx-cat-hint');if(hint)hint.textContent=cat?'اضغط على القسم تاني عشان ترجع لكل الأقسام':'اختار القسم اللي عايزه وابدأ التسوق';
  var sl=document.querySelector('.sort-bar label');if(sl&&!sl.dataset.fx){sl.dataset.fx=1;sl.innerHTML='<i class="fas fa-arrow-down-wide-short"></i> رتّب حسب'}}
addEventListener('popstate',function(){setTimeout(syncTiles,30)});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.fx-tile');if(t&&!t.dataset.view&&t.closest('.fx-pagehead')&&t.classList.contains('on')&&t.dataset.cat){e.preventDefault();TM.navigate('categories');return}
  if(t&&!t.dataset.view)setTimeout(syncTiles,60)});
function heads(){if(!window.TM||!TM.cats.length)return;
  [['page-categories','اسم صفحة الأقسام','الأقسام','اختار القسم اللي عايزه وابدأ التسوق',1],['page-catalog','','','',0]].forEach(function(d){
    var p=document.getElementById(d[0]);if(!p||p.querySelector('.fx-pagehead'))return;
    var h=document.createElement('section');h.className='fx-pagehead'+(d[4]?'':' fx-offhead');
    if(d[4]){h.innerHTML='<div><h2></h2><p></p></div>';h.querySelector('h2').textContent=S_(d[1],d[2]);h.querySelector('p').textContent=d[3];h.querySelector('p').id='fx-cat-hint'}
    else h.appendChild(offerTiles());
    if(d[4])h.appendChild(tiles(99,false));p.insertBefore(h,p.firstChild)})}

function offerTiles(){var w=document.createElement('div');w.className='fx-tiles fx-otiles';
  [['mag','العروض','tag'],['bundles','باقات العروض','gift']].forEach(function(x,i){var a=document.createElement('a');a.className='fx-tile'+(i?'':' on');a.setAttribute('role','button');a.tabIndex=0;a.dataset.view=x[0];a.innerHTML=TMI.svg(x[2],'fx-cico-i')+'<span>'+x[1]+'</span>';w.appendChild(a)});return w}
function setView(v){var p=document.getElementById('page-catalog');if(!p)return;p.dataset.view=v;p.querySelectorAll('.fx-tile[data-view]').forEach(function(x){x.classList.toggle('on',x.dataset.view===v)})}
function viewFix(){var p=document.getElementById('page-catalog');if(!p)return;var m=!!p.querySelector('.mag2'),b=!!p.querySelector('.bundles'),v=p.dataset.view;
  p.querySelectorAll('.fx-tile[data-view]').forEach(function(x){x.style.display=(x.dataset.view==='mag'?m:b)?'':'none'});
  var row=p.querySelector('.fx-otiles');if(row)row.style.display=(m&&b)?'':'none';
  if(!v||(v==='mag'&&!m&&b)||(v==='bundles'&&!b))setView(m||!b?'mag':'bundles')}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.fx-tile[data-view]');if(t)setView(t.dataset.view)});
document.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var t=e.target.closest&&e.target.closest('.fx-tile[data-view]');if(t){e.preventDefault();setView(t.dataset.view)}});

/* 5) watch dynamic content */
function debounced(f){var t=0;return function(){if(t)return;t=setTimeout(function(){t=0;f()},90)}}
/* اللوجو: الحجم ثابت. بنقيس عرض الكلمتين (نسبة لحجم الخط) مرة واحدة ونثبّت --fa/--fe بحيث العربي والإنجليزي بنفس العرض، والعربة بتقف 12px بعد طرف الكلمة. مفيش أي تغيير لحجم الخط وقت التشغيل. */
function fitLogo(){var sw=document.querySelector('header.navbar .logo-swap'),ar=document.getElementById('logo-name'),en=document.getElementById('logo-en'),ct=sw&&sw.querySelector('.lg-cart');if(!sw||!ar||!en||!ct)return;
  function em(el){var r=document.createRange();r.selectNodeContents(el);var w=r.getBoundingClientRect().width,f=parseFloat(getComputedStyle(el).fontSize);return w&&f?w/f:0}
  var G=12,aw=sw.clientWidth,ea=em(ar),ee=em(en),h=parseFloat(getComputedStyle(ct).width)/2;if(!aw||!ea||!ee||!h)return;
  var cap=window.matchMedia('(max-width:768px)').matches?30:42,W=Math.max(60,Math.min(aw-2*(2*h+G),cap*ea)),L=(aw-W)/2,R=(aw+W)/2,pl=L-G-h,pr=R+G+h;
  function set(k,v){if(sw.style.getPropertyValue(k)!==v)sw.style.setProperty(k,v)}
  set('--fa',(W/ea).toFixed(2)+'px');set('--fe',(W/ee).toFixed(2)+'px');
  var bb=sw.getBoundingClientRect(),ra=document.createRange(),re=document.createRange();ra.selectNodeContents(ar);re.selectNodeContents(en);   /* قياس فعلي بعد تثبيت الأحجام: كل طرف من حافة كلمته */
  var A=ra.getBoundingClientRect(),E=re.getBoundingClientRect();pl=A.left-bb.left-G-h;pr=E.right-bb.left+G+h;
  set('--pl',pl.toFixed(1)+'px');set('--pr',pr.toFixed(1)+'px');set('--dx',(pr-pl).toFixed(1)+'px')}
var lgW=0;window.addEventListener('resize',debounced(function(){var s=document.querySelector('header.navbar .logo-swap');if(s&&Math.abs(s.clientWidth-lgW)>1){lgW=s.clientWidth;fitLogo()}}));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitLogo);window.addEventListener('load',function(){setTimeout(fitLogo,400);setTimeout(fitLogo,1800)});
/* كبسولة البحث (من settings: شكل البحث) */
function capsule(){if(!window.TM||!TM.S)return;var mode=S_('شكل البحث','كبسولة');document.body.classList.toggle('fx-sc',mode!=='أيقونة');
  var ac=document.getElementById('app-content');if(!ac)return;var r=ac.querySelector('.search-capsule-row');
  if(!r){r=document.createElement('div');r.className='search-capsule-row';r.innerHTML='<button class="search-capsule" data-action="toggle-search" aria-label="بحث"><i class="fas fa-search"></i><span></span></button>';ac.insertBefore(r,ac.firstChild)}
  var t=r.querySelector('span'),v=S_('نص خانة البحث','ابحث عن منتج...');if(t.textContent!==v)t.textContent=v}
var mo=new MutationObserver(debounced(function(){arm();vids();hero();capsule();heads();cartExtras();paint();offers();themeSet();palette();payInit();footer();searchChips();syncTiles();viewFix()}));
function boot(){fitLogo();arm();vids();hero();capsule();tick();mo.observe(document.getElementById('app-content')||document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
var n=0,iv=setInterval(function(){hero();capsule();heads();cartExtras();paint();offers();themeSet();palette();payInit();footer();searchChips();viewFix();arm();vids();tick();if(++n>40)clearInterval(iv)},500);
})();
/* ترولي ماركت فيرجن 67 */
