/* Lotus OS: look, helpers, dates, countries. Shared by every other file. */
'use strict';
/* ================= theme ================= */
const TKEY='lotus_crm_theme';let THM='auto';try{THM=localStorage.getItem(TKEY)||'auto'}catch(e){}
function enforceTheme(){const t=THM,r=document.documentElement;if(t==='auto'){if(r.hasAttribute('data-ui'))r.removeAttribute('data-ui');[r,document.body].forEach(el=>el&&el.style.getPropertyValue('color-scheme')&&el.style.removeProperty('color-scheme'));return}
 if(r.getAttribute('data-ui')!==t)r.setAttribute('data-ui',t);[r,document.body].forEach(el=>{if(el&&(el.style.getPropertyValue('color-scheme')!==t||el.style.getPropertyPriority('color-scheme')!=='important'))el.style.setProperty('color-scheme',t,'important')})}
function applyTheme(t){THM=t;enforceTheme();try{localStorage.setItem(TKEY,t)}catch(e){}document.querySelectorAll('[data-thm]').forEach(b=>{b.classList.toggle('on',b.dataset.thm===t);b.setAttribute('aria-pressed',b.dataset.thm===t)})}
applyTheme(THM);
{const mo=new MutationObserver(()=>{if(THM!=='auto')enforceTheme()});mo.observe(document.documentElement,{attributes:true});document.body&&mo.observe(document.body,{attributes:true})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-thm]');if(!b)return;/* phones show one button that steps through the three themes */const T=['light','dark','auto'],nx=innerWidth<=600&&b.dataset.thm===THM?T[(T.indexOf(THM)+1)%3]:b.dataset.thm,r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
 if(!document.startViewTransition||RM.matches||document.hidden){applyTheme(nx);return}
 document.startViewTransition(()=>applyTheme(nx)).ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))}px at ${x}px ${y}px)`]},{duration:520,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})});
/* ================= helpers ================= */
const FA='۰۱۲۳۴۵۶۷۸۹';
const fa=s=>String(s??'').replace(/\d/g,d=>FA[d]);
const en=s=>String(s??'').replace(/[۰-۹]/g,d=>FA.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.');
/* text key for search and duplicate checks: Arabic/Persian letter forms, half-spaces and digits are unified */
const norm=s=>en(s).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإٱ]/g,'ا').replace(/ة/g,'ه').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[\u200c\u200e\u200f\s]+/g,' ').trim().toLowerCase();
/* phone key: 0912…, +98912… and 0098912… are the same number */
const tel=s=>en(s).replace(/\D/g,'').replace(/^(0098|98|0)(?=9\d{9}$)/,'');
const COLL=new Intl.Collator('fa',{numeric:true});
const strip=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.textContent.trim()};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(en(v).replace(/[,٬،\s]/g,''));return isFinite(n)?n:0};
const NF_=new Intl.NumberFormat('en-US',{maximumFractionDigits:2}),money=n=>fa(NF_.format(Math.round((+n||0)*100)/100));
const pct=(a,b)=>b?fa(Math.round(a/b*100))+'٪':'—';
const $=s=>document.querySelector(s);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
function g2j(gy,gm,gd){const g=[0,31,59,90,120,151,181,212,243,273,304,334];const gy2=gm>2?gy+1:gy;let d=355666+365*gy+~~((gy2+3)/4)-~~((gy2+99)/100)+~~((gy2+399)/400)+gd+g[gm-1];let jy=-1595+33*~~(d/12053);d%=12053;jy+=4*~~(d/1461);d%=1461;if(d>365){jy+=~~((d-1)/365);d=(d-1)%365}const jm=d<186?1+~~(d/31):7+~~((d-186)/30);const jd=1+(d<186?d%31:(d-186)%30);return[jy,jm,jd]}
function j2g(jy,jm,jd){jy+=1595;let d=-355668+365*jy+~~(jy/33)*8+~~((jy%33+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);let gy=400*~~(d/146097);d%=146097;if(d>36524){gy+=100*~~(--d/36524);d%=36524;if(d>=365)d++}gy+=4*~~(d/1461);d%=1461;if(d>365){gy+=~~((d-1)/365);d=(d-1)%365}let gd=d+1;const sa=[0,31,(gy%4===0&&gy%100!==0)||gy%400===0?29:28,31,30,31,30,31,31,30,31,30,31];let gm=0;for(gm=0;gm<13&&gd>sa[gm];gm++)gd-=sa[gm];return[gy,gm,gd]}
const iso=(y,m,d)=>y+'-'+pad(m)+'-'+pad(d);
const today=()=>{const t=new Date();return iso(t.getFullYear(),t.getMonth()+1,t.getDate())};
const parts=s=>s.split('-').map(Number);
const toJ=s=>{if(!s)return'';const[y,m,d]=parts(s);const j=g2j(y,m,d);return j[0]+'/'+pad(j[1])+'/'+pad(j[2])};
const jd=s=>s?fa(toJ(s)):'—';
const fromJ=s=>{s=en(s).trim();if(!s)return'';const m=s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);if(!m)return null;const[y,mo,d]=[+m[1],+m[2],+m[3]];if(mo<1||mo>12||d<1||d>jDays(y,mo))return null;const g=j2g(y,mo,d);return iso(g[0],g[1],g[2])};
const dnum=s=>{const[y,m,d]=parts(s);return Date.UTC(y,m-1,d)/864e5};
const addDays=(s,n)=>{const[y,m,d]=parts(s);const t=new Date(y,m-1,d+n);return iso(t.getFullYear(),t.getMonth()+1,t.getDate())};
const jMonth=s=>{const[y,m,d]=parts(s);const j=g2j(y,m,d);return j[0]*100+j[1]};
const MN=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const jStart=(jy,jm)=>{const g=j2g(jy,jm,1);return iso(g[0],g[1],g[2])};
const isoOf=ts=>{const t=new Date(ts||0);return ts?iso(t.getFullYear(),t.getMonth()+1,t.getDate()):''};
/* ================= motion ================= */
/* movement answers an action (open, save, sort, advance); data arriving in the background never animates the page */
const RM=matchMedia('(prefers-reduced-motion:reduce)'),EASE='cubic-bezier(.2,.8,.2,1)';
const anim=(el,kf,o)=>el&&el.animate&&!RM.matches&&!document.hidden?el.animate(kf,{duration:320,easing:EASE,...o}):null;
/* the eight petals of the company logo */
const lotus=(cls='')=>`<svg class="lot ${cls}" viewBox="0 0 500 500" aria-hidden="true">${[0,1,2,3,4,5,6,7].map(i=>`<g transform="rotate(${i*45} 250 250)"><g class="pt" style="--i:${i}"><g transform="translate(250 250)"><path class="${i%2?'pb':'pa'}" d="M0,-92C-15,-124 -40,-158 -40,-194A40,40 0 0 1 40,-194C40,-158 15,-124 0,-92Z"/><path class="po" d="M-22,-104C-42,-134 -62,-168 -62,-200Q-46,-226 -22,-241M22,-104C42,-134 62,-168 62,-200Q46,-226 22,-241"/></g></g></g>`).join('')}</svg>`;
{const b=$('#boot');if(b)b.insertAdjacentHTML('afterbegin',lotus('load'))}
/* numbers roll in digit by digit; the text itself never changes */
function roll(root){if(RM.matches)return;root.querySelectorAll('.kpi .v').forEach(v=>{const w=document.createTreeWalker(v,4);let n;while(n=w.nextNode()){if(!/[۰-۹]/.test(n.data)||n.parentElement.closest('.roll'))continue;const t=n.data.match(/^(\s*)([۰-۹][۰-۹,٬٫./٪]*)([\s\S]*)$/);if(!t)break;const sp=document.createElement('span');sp.className='roll';sp.innerHTML=[...t[2]].map((c,i)=>`<i style="--i:${i}">${c}</i>`).join('');n.replaceWith(t[1],sp,t[3]);break}})}
function enter(root){root.querySelectorAll('tbody tr,.wk,.hitrow').forEach((r,i)=>{if(i<14){r.classList.add('rin');r.style.setProperty('--i',i)}});root.classList.remove('enter');void root.offsetWidth;root.classList.add('enter');roll(root);clearTimeout(enter.t);enter.t=setTimeout(()=>root.classList.remove('enter'),1500)}
/* rows slide to their new place after sorting, saving or finishing a job */
function flipFrom(root){const m=new Map();if(RM.matches)return m;for(const n of root.querySelectorAll('[data-open]')){if(m.size>70)break;m.set(n.dataset.open,n.getBoundingClientRect().top+scrollY)}return m}
function flipTo(root,m){if(!m.size)return;let k=0;for(const n of root.querySelectorAll('[data-open]')){if(++k>70)break;const a=m.get(n.dataset.open);if(a==null){anim(n,[{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}]);continue}const d=a-n.getBoundingClientRect().top-scrollY;if(Math.abs(d)>1&&Math.abs(d)<1200)anim(n,[{transform:`translateY(${d}px)`},{transform:'none'}],{duration:420})}}
/* the record you just saved lights up once in every list that shows it */
const FLASH=new Set();function flash(){if(!FLASH.size)return;if(FLASH.size<5)for(const k of FLASH)document.querySelectorAll(`#view [data-open="${CSS.escape(k)}"],#db [data-open="${CSS.escape(k)}"]`).forEach(n=>anim(n,[{backgroundColor:'rgba(32,190,182,.3)'},{backgroundColor:'rgba(32,190,182,.3)',offset:.35},{backgroundColor:'transparent'}],{duration:1500,easing:'ease-out'}));FLASH.clear()}
function bloom(){if(RM.matches||document.hidden)return;const r=$('#drawer').getBoundingClientRect(),b=document.createElement('div');b.className='bloom';b.setAttribute('aria-hidden','true');b.style.left=r.left+r.width/2+'px';b.style.top=innerHeight*.42+'px';b.innerHTML=lotus();document.body.appendChild(b);setTimeout(()=>b.remove(),1900)}
/* kind: '' | 'e' (error, stays longer). act: {l:label, fn} adds one action button such as undo */
function toast(t,kind='',act=null){const e=$('#toast'),err=kind==='e',id=toast.n=(toast.n||0)+1;e.getAnimations&&e.getAnimations().forEach(a=>a.cancel());e.className=err?'err':'';e.innerHTML=`<svg class="tk0" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="${err?'M12 7v6M12 16.500v.01':'M7.500 12.500l3 3 6-6.500'}"/></svg><span>${esc(t)}</span>${act?`<button type="button">${esc(act.l)}</button>`:''}`;if(act)e.querySelector('button').onclick=()=>{e.style.display='none';act.fn()};e.style.display='flex';
 anim(e,[{opacity:0,transform:'translate(50%,24px) scale(.92)'},{opacity:1,transform:'translate(50%,0)'}],{duration:380,easing:'cubic-bezier(.34,1.45,.64,1)'});clearTimeout(toast.t);toast.t=setTimeout(()=>{const off=()=>{if(toast.n===id)e.style.display='none'},a=anim(e,[{opacity:1,transform:'translate(50%,0)'},{opacity:0,transform:'translate(50%,14px) scale(.97)'}],{duration:200,fill:'forwards'});if(a)a.onfinish=off;else off()},act?7000:err?6000:2600)}

/* ================= personal display choices, kept in this browser ================= */
const UI=(()=>{try{return JSON.parse(localStorage.getItem('lotus_ui'))||{}}catch(e){return{}}})();
const setUI=o=>{Object.assign(UI,o);try{localStorage.setItem('lotus_ui',JSON.stringify(UI))}catch(e){}};

/* ================= icons (24px stroke) ================= */
const ICONS={shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',lock:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2',more:'M5 12h.01M12 12h.01M19 12h.01',todo:'M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6h8M12 12h8M12 18h8',purchases:'M3 4h3l2.5 11h10L21 7H7M9.5 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',deliveries:'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',dashboard:'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',leads:'M3 5h18l-7 8v6l-4 2v-8z',contacts:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',accounts:'M4 21V5l8-2v18M12 9l8 2v10M3 21h18M7 8h2M7 12h2M7 16h2M15 14h2M15 17h2',suppliers:'M3 21V10l6 4v-4l6 4V4h6v17zM7 18h2M12 18h2M17 18h1',orders:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',lines:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',inquiries:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',schedules:'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',payments:'M3 6h18v12H3zM3 10h18M7 15h4',report:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',activities:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',users:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 15c2 .6 3.5 2.3 3.5 5',setup:'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',menu:'M4 6h16M4 12h16M4 18h16',find:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',down:'M12 4v11M7 11l5 5 5-5M5 20h14',file:'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',auto:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18M12 7h6M12 12h8.5M12 17h6',trend:'M4 17l5-5 4 4 7-8M15 8h5v5',coins:'M9 13a5 3 0 1 0 0-6 5 3 0 0 0 0 6zM4 10v5c0 1.7 2.200 3 5 3M15 17a5 3 0 1 0 0-6 5 3 0 0 0 0 6zM10 14v4c0 1.700 2.200 3 5 3s5-1.300 5-3v-4',hourglass:'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9',moon:'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z'};
Object.assign(ICONS,{rfqs:'M9 5H6v16h12V5h-3M9 3h6v4H9zM9 12h6M9 16h6',quotes:ICONS.file,supppays:ICONS.payments,rates:ICONS.coins,audit:ICONS.activities,archive:'M3 5h18v4H3zM5 9v11h14V9M10 13h4'});
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]||ICONS.report}"/></svg>`;
document.querySelectorAll('[data-ic]').forEach(x=>x.insertAdjacentHTML('afterbegin',ic(x.dataset.ic)));

/* ================= geo data ================= */
const TOPC=['ایران','چین','هنگ‌کنگ','امارات متحده عربی','ترکیه','تایوان','کره جنوبی','ژاپن','آلمان','ایالات متحده آمریکا','هند','روسیه','عراق','مالزی','سنگاپور'];
const COUNTRIES=['آذربایجان','آرژانتین','آفریقای جنوبی','آلبانی','آلمان','آنگولا','اتریش','اتیوپی','اردن','ارمنستان','اروگوئه','ازبکستان','اسپانیا','استرالیا','استونی','اسلواکی','اسلوونی','افغانستان','اکوادور','الجزایر','السالوادور','امارات متحده عربی','اندونزی','انگلستان (بریتانیا)','اوکراین','اوگاندا','ایالات متحده آمریکا','ایتالیا','ایرلند','ایسلند','ایران','بحرین','برزیل','بلاروس','بلژیک','بلغارستان','بنگلادش','بوسنی و هرزگوین','بولیوی','پاراگوئه','پاکستان','پاناما','پرتغال','پرو','تاجیکستان','تانزانیا','تایلند','تایوان','ترکمنستان','ترکیه','تونس','جمهوری چک','جمهوری دومینیکن','چین','دانمارک','روسیه','رومانی','زامبیا','زیمبابوه','ژاپن','سریلانکا','سنگاپور','سوئد','سوئیس','سودان','سوریه','شیلی','صربستان','عراق','عربستان سعودی','عمان','غنا','فرانسه','فلسطین','فنلاند','فیلیپین','قبرس','قرقیزستان','قزاقستان','قطر','کاستاریکا','کامبوج','کانادا','کرواسی','کره جنوبی','کره شمالی','کلمبیا','کنیا','کوبا','کویت','گرجستان','گواتمالا','لائوس','لبنان','لتونی','لوکزامبورگ','لهستان','لیبی','لیتوانی','مالت','مالزی','مجارستان','مراکش','مصر','مغولستان','مقدونیه شمالی','مکزیک','مولداوی','موریتانی','میانمار','نپال','نروژ','نیجریه','نیوزیلند','ونزوئلا','ویتنام','هلند','هند','هندوراس','هنگ‌کنگ','یمن','یونان','ماکائو','بروئنی','موریس','قبرس شمالی','مونته‌نگرو','بوتسوانا','نامیبیا','موزامبیک','کامرون','ساحل عاج','سنگال','تونگا','فیجی','جامائیکا','ترینیداد و توباگو','هائیتی','نیکاراگوئه','اریتره','جیبوتی','سومالی','رواندا','ماداگاسکار','مالاوی','مالی','نیجر','چاد','گابن','کنگو','جمهوری دموکراتیک کنگو','بورکینافاسو','بنین','توگو','گینه','سیرالئون','لیبریا','بوتان','مالدیو','تیمور شرقی','پاپوآ گینه نو','آندورا','موناکو','لیختن‌اشتاین','سن مارینو','واتیکان','کوزوو'].sort((a,b)=>a.localeCompare(b,'fa'));
const GEO_ALIAS={china:'چین',iran:'ایران',uae:'امارات متحده عربی','united arab emirates':'امارات متحده عربی',turkey:'ترکیه','hong kong':'هنگ‌کنگ',taiwan:'تایوان',germany:'آلمان',usa:'ایالات متحده آمریکا','united states':'ایالات متحده آمریکا',japan:'ژاپن',korea:'کره جنوبی','south korea':'کره جنوبی',india:'هند',russia:'روسیه','امارات':'امارات متحده عربی','آمریکا':'ایالات متحده آمریکا',uk:'انگلستان (بریتانیا)','انگلستان':'انگلستان (بریتانیا)'};
const normCountry=v=>{if(!v)return v;const k=String(v).trim();return GEO_ALIAS[k.toLowerCase()]||GEO_ALIAS[k]||k};
const PROV={
'ایران':{'تهران':['تهران','شهریار','اسلامشهر','ری','قدس','ملارد','ورامین','پاکدشت','رباط‌کریم','دماوند','پردیس','فیروزکوه','بهارستان'],'البرز':['کرج','فردیس','نظرآباد','هشتگرد','محمدشهر','کمال‌شهر','طالقان'],'اصفهان':['اصفهان','کاشان','خمینی‌شهر','نجف‌آباد','شاهین‌شهر','شهرضا','مبارکه','لنجان (زرین‌شهر)','فلاورجان','گلپایگان','نطنز','اردستان','آران و بیدگل'],'فارس':['شیراز','مرودشت','جهرم','فسا','کازرون','لار','داراب','آباده','فیروزآباد','نی‌ریز','اقلید'],'خراسان رضوی':['مشهد','نیشابور','سبزوار','تربت حیدریه','قوچان','کاشمر','تربت جام','گناباد','چناران','سرخس'],'خراسان شمالی':['بجنورد','شیروان','اسفراین','جاجرم'],'خراسان جنوبی':['بیرجند','قائنات','فردوس','طبس','نهبندان'],'آذربایجان شرقی':['تبریز','مراغه','مرند','میانه','اهر','بناب','سراب','آذرشهر','شبستر','عجب‌شیر'],'آذربایجان غربی':['ارومیه','خوی','مهاباد','بوکان','میاندوآب','سلماس','نقده','پیرانشهر','ماکو'],'اردبیل':['اردبیل','پارس‌آباد','مشگین‌شهر','خلخال','گرمی'],'خوزستان':['اهواز','آبادان','خرمشهر','دزفول','اندیمشک','بندر ماهشهر','بهبهان','شوشتر','ایذه','مسجدسلیمان','بندر امام خمینی','رامهرمز'],'بوشهر':['بوشهر','عسلویه','بندر کنگان','برازجان','بندر گناوه','جم','دیر'],'هرمزگان':['بندرعباس','قشم','کیش','بندر لنگه','میناب','حاجی‌آباد','جاسک'],'کرمان':['کرمان','رفسنجان','سیرجان','بم','جیرفت','زرند','کهنوج','شهربابک','بردسیر'],'یزد':['یزد','میبد','اردکان','بافق','مهریز','ابرکوه','تفت'],'سیستان و بلوچستان':['زاهدان','چابهار','زابل','ایرانشهر','سراوان','خاش'],'کرمانشاه':['کرمانشاه','اسلام‌آباد غرب','کنگاور','هرسین','سنقر','جوانرود','پاوه','قصرشیرین'],'کردستان':['سنندج','سقز','مریوان','بانه','قروه','بیجار','کامیاران'],'همدان':['همدان','ملایر','نهاوند','تویسرکان','اسدآباد','کبودرآهنگ'],'لرستان':['خرم‌آباد','بروجرد','دورود','الیگودرز','کوهدشت','ازنا'],'ایلام':['ایلام','دهلران','مهران','آبدانان','ایوان'],'مرکزی':['اراک','ساوه','خمین','محلات','دلیجان','شازند','تفرش'],'قم':['قم'],'قزوین':['قزوین','تاکستان','آبیک','بوئین‌زهرا','الوند'],'زنجان':['زنجان','ابهر','خرمدره','قیدار'],'سمنان':['سمنان','شاهرود','دامغان','گرمسار','مهدی‌شهر'],'گیلان':['رشت','بندر انزلی','لاهیجان','لنگرود','آستارا','تالش','رودسر','صومعه‌سرا','فومن','آستانه اشرفیه'],'مازندران':['ساری','بابل','آمل','قائم‌شهر','بهشهر','چالوس','نوشهر','تنکابن','رامسر','بابلسر','نکا'],'گلستان':['گرگان','گنبد کاووس','علی‌آباد کتول','آق‌قلا','بندر ترکمن','کردکوی','آزادشهر'],'چهارمحال و بختیاری':['شهرکرد','بروجن','فارسان','لردگان'],'کهگیلویه و بویراحمد':['یاسوج','دوگنبدان','دهدشت']},
'چین':{'گوانگدونگ (Guangdong)':['شنژن (Shenzhen)','گوانگژو (Guangzhou)','دونگ‌گوان (Dongguan)','فوشان (Foshan)','ژوهای (Zhuhai)','هویژو (Huizhou)','ژونگشان (Zhongshan)','شانتو (Shantou)','جیانگمن (Jiangmen)'],'ژجیانگ (Zhejiang)':['هانگژو (Hangzhou)','نینگبو (Ningbo)','ونژو (Wenzhou)','ییوو (Yiwu)','جیاشینگ (Jiaxing)','شائوشینگ (Shaoxing)'],'جیانگسو (Jiangsu)':['سوژو (Suzhou)','نانجینگ (Nanjing)','ووشی (Wuxi)','چانگژو (Changzhou)','نانتونگ (Nantong)','کونشان (Kunshan)'],'شانگهای (Shanghai)':['شانگهای (Shanghai)'],'پکن (Beijing)':['پکن (Beijing)'],'تیانجین (Tianjin)':['تیانجین (Tianjin)'],'چونگ‌کینگ (Chongqing)':['چونگ‌کینگ (Chongqing)'],'فوجیان (Fujian)':['شیامن (Xiamen)','فوژو (Fuzhou)','چوانژو (Quanzhou)'],'شاندونگ (Shandong)':['چینگدائو (Qingdao)','جینان (Jinan)','یانتای (Yantai)','ویفانگ (Weifang)'],'هوبئی (Hubei)':['ووهان (Wuhan)','شیانگ‌یانگ (Xiangyang)'],'سیچوان (Sichuan)':['چنگدو (Chengdu)','میانیانگ (Mianyang)'],'آنهویی (Anhui)':['هفئی (Hefei)','وو‌هو (Wuhu)'],'هونان (Hunan)':['چانگشا (Changsha)','ژوژو (Zhuzhou)'],'هنان (Henan)':['ژنگژو (Zhengzhou)','لوئویانگ (Luoyang)'],'لیائونینگ (Liaoning)':['شنیانگ (Shenyang)','دالیان (Dalian)'],'شنشی (Shaanxi)':['شیان (Xi\'an)'],'هبئی (Hebei)':['شیجیاژوانگ (Shijiazhuang)','باودینگ (Baoding)','تانگشان (Tangshan)'],'جیانگشی (Jiangxi)':['نانچانگ (Nanchang)'],'گوانگشی (Guangxi)':['نانینگ (Nanning)','گویلین (Guilin)'],'یوننان (Yunnan)':['کونمینگ (Kunming)'],'هاینان (Hainan)':['هایکو (Haikou)','سانیا (Sanya)']},
};
const CITIES={
'هنگ‌کنگ':['هنگ‌کنگ (Hong Kong)','کولون (Kowloon)','نیو تریتوریز (New Territories)'],
'امارات متحده عربی':['دبی','ابوظبی','شارجه','عجمان','رأس‌الخیمه','فجیره','ام‌القیوین','العین'],
'ترکیه':['استانبول','آنکارا','ازمیر','بورسا','آنتالیا','قونیه','غازی‌عنتاب','کوجائیلی','آدانا','وان','قیصریه'],
'تایوان':['تایپه (Taipei)','تایچونگ (Taichung)','کائوسیونگ (Kaohsiung)','هسینچو (Hsinchu)','تائویوان (Taoyuan)','تاینان (Tainan)'],
'کره جنوبی':['سئول','بوسان','اینچئون','دگو','سوون','اولسان','دیجئون'],
'ژاپن':['توکیو','اوزاکا','ناگویا','یوکوهاما','کیوتو','کوبه','فوکوئوکا'],
'آلمان':['برلین','مونیخ','هامبورگ','فرانکفورت','اشتوتگارت','کلن','دوسلدورف','هانوفر','نورنبرگ','درسدن'],
'ایالات متحده آمریکا':['نیویورک','لس‌آنجلس','شیکاگو','هیوستون','سن‌خوزه','سان‌فرانسیسکو','دالاس','بوستون','سیاتل','میامی','آتلانتا','واشینگتن'],
'انگلستان (بریتانیا)':['لندن','منچستر','بیرمنگام','گلاسکو','ادینبورگ','لیورپول','بریستول'],
'فرانسه':['پاریس','لیون','مارسی','تولوز','نیس','بوردو','لیل'],
'ایتالیا':['میلان','رم','تورین','بولونیا','ناپل','فلورانس','ونیز'],
'هلند':['آمستردام','روتردام','آیندهوون','لاهه','اوترخت'],
'هند':['بمبئی','دهلی نو','بنگلور','چنای','حیدرآباد','پونه','کلکته','احمدآباد'],
'روسیه':['مسکو','سن‌پترزبورگ','کازان','نووسیبیرسک','یکاترینبورگ','آستاراخان','سوچی'],
'مالزی':['کوالالامپور','پنانگ','جهور بهرو','ملاکا'],
'سنگاپور':['سنگاپور'],
'عراق':['بغداد','اربیل','بصره','سلیمانیه','نجف','کربلا','موصل','کرکوک','دهوک'],
'عمان':['مسقط','صحار','صلاله','نزوا'],
'قطر':['دوحه'],'کویت':['کویت‌سیتی'],'بحرین':['منامه'],
'عربستان سعودی':['ریاض','جده','دمام','مکه','مدینه'],
'ارمنستان':['ایروان','گیومری'],'آذربایجان':['باکو','گنجه','نخجوان'],'گرجستان':['تفلیس','باتومی'],
'افغانستان':['کابل','هرات','مزار شریف','قندهار'],'پاکستان':['کراچی','لاهور','اسلام‌آباد','کویته','پیشاور'],
'قزاقستان':['آلماتی','آستانه'],'ازبکستان':['تاشکند','سمرقند'],'ترکمنستان':['عشق‌آباد'],'تاجیکستان':['دوشنبه'],
'تایلند':['بانکوک','چیانگ‌مای'],'ویتنام':['هوشی‌مین','هانوی','هایفونگ'],'اندونزی':['جاکارتا','سورابایا','باتام'],'فیلیپین':['مانیل'],
'سوئیس':['زوریخ','ژنو','بازل'],'سوئد':['استکهلم','گوتنبرگ'],'اسپانیا':['مادرید','بارسلون','والنسیا'],'لهستان':['ورشو','کراکوف'],'جمهوری چک':['پراگ','برنو'],'اتریش':['وین','گراتس'],'بلژیک':['بروکسل','آنتورپ'],
'کانادا':['تورنتو','ونکوور','مونترال','اتاوا','کلگری'],'استرالیا':['سیدنی','ملبورن','بریزبن','پرت'],'برزیل':['سائوپائولو','ریودوژانیرو'],
'مصر':['قاهره','اسکندریه'],'لبنان':['بیروت'],'سوریه':['دمشق','حلب'],'اردن':['امان'],'یونان':['آتن','تسالونیکی'],'قبرس':['نیکوزیا','لیماسول'],'ماکائو':['ماکائو'],
};
const OTHER='__other';
function geoCountryOpts(v){v=normCountry(v);const all=new Set(COUNTRIES);let h='<option value="">— انتخاب کشور —</option><optgroup label="پرکاربرد">'+TOPC.map(c=>`<option ${c===v?'selected':''}>${esc(c)}</option>`).join('')+'</optgroup><optgroup label="همه کشورها">'+COUNTRIES.map(c=>`<option ${c===v&&!TOPC.includes(c)?'selected':''}>${esc(c)}</option>`).join('')+'</optgroup>';if(v&&!all.has(v))h+=`<option selected>${esc(v)}</option>`;return h}
function cityList(country,prov,hasProvField){country=normCountry(country);const P=PROV[country];if(P){if(hasProvField&&prov&&P[prov])return P[prov];return Object.values(P).flat()}return CITIES[country]||null}
