/* Lotus OS: the only place that talks to the server. Rights and rules are decided there; the page only shows them. */
'use strict';
/* ================= state ================= */
const COLS=['leads','contacts','accounts','suppliers','rfqs','quotes','orders','lines','inquiries','purchases','supppays','deliveries','schedules','payments','activities','rates'];
const D={asks:{}};COLS.forEach(c=>D[c]={});
const CFG={lists:{},pi:{},terms:{},limits:{}};
let USERS={},ME=null,me='',TEST=false,VER='',loaded=false,net=true,REV=0,EPOCH=0;
const all=c=>Object.values(D[c]);
const get=(c,id)=>D[c]&&id?D[c][id]:undefined;
const clone=o=>JSON.parse(JSON.stringify(o));
const byAt=(a,b)=>(a.createdAt||0)-(b.createdAt||0);
/* lookup indexes, rebuilt on first use after any change; every write to D must call touch() */
let IX=null;const touch=()=>{IX=null};
function ix(){if(IX)return IX;const by=(c,k)=>{const m=new Map();for(const r of Object.values(D[c])){if(!r[k])continue;const a=m.get(r[k]);a?a.push(r):m.set(r[k],[r])}return m};
 return IX={lines:by('lines','order'),pays:by('payments','order'),sch:by('schedules','order'),inqL:by('inquiries','line'),inqS:by('inquiries','supplier'),rfqs:by('rfqs','customer'),orders:by('orders','customer'),ordR:by('orders','rfq'),quo:by('quotes','rfq'),buys:by('purchases','order'),buyL:by('purchases','line'),buyS:by('purchases','supplier'),spP:by('supppays','purchase'),spO:by('supppays','order'),spS:by('supppays','supplier'),dlv:by('deliveries','order'),dlvL:by('deliveries','line'),rel:by('activities','relId'),grp:new Map(),tot:new Map(),alloc:new Map()}}
const pick=(k,id)=>ix()[k].get(id)||[];

/* ================= requests ================= */
const NET='اتصال به سرور برقرار نیست. نوشته شما همین‌جا مانده است؛ شبکه را بررسی کنید و دوباره بزنید';
/* seconds to wait for an answer; a write carries a mark (X-Op), so sending it again never stores it twice */
const WAIT={save:12,do:12,archive:12,restore:12,purge:12,dup:8,sync:60},TWICE=new Set(['save','do','archive','restore','purge']);let lastOp={};
async function netCall(path,o,sec){const a=new AbortController(),t=setTimeout(()=>a.abort(),sec*1000);try{const r=await fetch('/api/'+path,{...o,credentials:'same-origin',signal:a.signal});let j=null;try{j=await r.json()}catch(e){if(a.signal.aborted)throw e}return[r,j]}finally{clearTimeout(t)}}
async function api(path,body,raw){let r,j,o={};const p=path.split('?')[0],sec=WAIT[p]||600;
 if(body!==undefined){const b=raw?body:JSON.stringify(body);o={method:'POST',headers:{'X-Lotus':'1','Content-Type':raw?'application/octet-stream':'application/json'},body:b};if(TWICE.has(p)){if(lastOp.b!==b||lastOp.p!==p)lastOp={p,b,id:uid()+uid()};o.headers['X-Op']=lastOp.id}}
 try{[r,j]=await netCall(path,o,sec)}
 catch(e){try{if(!o.headers||!o.headers['X-Op']||!net)throw e;await new Promise(f=>setTimeout(f,600));[r,j]=await netCall(path,o,sec)}catch(e){setNet(false);throw{code:'net',msg:NET}}}
 if(o.headers&&o.headers['X-Op']&&lastOp.id===o.headers['X-Op'])lastOp={};
 if(r.ok){setNet(true);return j||{}}
 if(r.status===401&&j&&j.error==='login'&&ME)signedOut();
 throw{code:j&&j.error||'server',http:r.status,msg:j&&j.msg||'کار انجام نشد؛ دوباره امتحان کنید'}}
function setNet(on){if(net===on)return;net=on;document.body.classList.toggle('offline',!on);const b=$('#netBar');if(b)b.hidden=on;if(on)pull()}
const errText=e=>e&&e.msg||'کار انجام نشد؛ دوباره امتحان کنید';

/* ================= what the server knows ================= */
function take(items){for(const i of items||[]){if(i.gone){if(D[i.c])delete D[i.c][i.gone]}else setDoc(i.c,i.d)}touch()}
function setDoc(c,d){if(c==='config'){for(const k of['lists','pi','terms','limits'])CFG[k]=d[k]||{};return}if(D[c]){const o=D[c][d.id];if(!o||o.rev<=d.rev)D[c][d.id]=d}}
let pulling=null,pullT=0;
function pull(){return pulling||(pulling=(async()=>{try{const j=await api(`sync?since=${REV}&epoch=${EPOCH}`);if(!ME)return;
  if(j.full){D.asks={};COLS.forEach(c=>D[c]={});USERS=Object.fromEntries((j.users||[]).map(u=>[u.id,u]));me=j.me;ME=USERS[me]?{...ME,...USERS[me]}:ME}
  for(const[c,L]of Object.entries(j.docs||{}))for(const d of L)setDoc(c,d);for(const[c,id]of j.gone||[])if(D[c])delete D[c][id];
  const first=!loaded;if(first||j.full||j.docs||j.gone){touch();loaded=true;if(first)firstLoad();schedule()}REV=j.rev;EPOCH=j.epoch}
 catch(e){if(e&&e.code==='mustpw')openPw(true)}finally{pulling=null}})())}
function poll(){clearTimeout(pullT);if(!ME)return;pullT=setTimeout(async()=>{await pull();poll()},!net?4000:document.hidden?20000:3000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ME)pull().then(poll)});

/* ================= writing ================= */
const HOUSE=new Set(['id','rev','createdAt','createdBy','updatedAt','updatedBy','history','_hid','masked','sample']);
const nz=v=>v===undefined||v===''||v===false||Array.isArray(v)&&!v.length?null:v;
const sameV=(a,b)=>JSON.stringify(nz(a))===JSON.stringify(nz(b));
/* only what changed is sent, with the value it had, so two people never overwrite each other */
function opOf(c,r,base){const o=base===undefined?get(c,r.id):base;if(!r.id||!o){const id=r.id||uid(),set={};for(const k in r)if(!HOUSE.has(k)&&nz(r[k])!==null)set[k]=r[k];return{c,id,new:true,set}}
 const set={},was={},hid=o._hid||[];for(const k of new Set([...Object.keys(r),...Object.keys(o)]))if(!HOUSE.has(k)&&!hid.includes(k)&&k in r&&!sameV(r[k],o[k])){set[k]=nz(r[k]);was[k]=o[k]??null}
 return Object.keys(set).length?{c,id:r.id,set,was}:null}
/* all of the operations are stored, or none */
async function save(ops,why=''){ops=ops.filter(Boolean);if(!ops.length)return[];for(const o of ops)if(o.c!=='config')FLASH.add(o.c+':'+o.id);
 try{const j=await api('save',{ops,why});take(j.items);schedule();return j.items}catch(e){FLASH.clear();if(e.http===409||e.http===404)await pull();throw e}}
async function put(c,r,base,why){const o=opOf(c,r,base);if(!o)return r;await save([o],why);return get(c,o.id)||r}
const patch=(c,id,set,why)=>{const o=get(c,id);return put(c,{...o,...set},undefined,why)};
/* the steps that must happen as one piece on the server */
async function act(a,q={}){try{const j=await api('do',{a,...q});take(j.items);schedule();return j.id}catch(e){if(e.http===409||e.http===404)await pull();throw e}}
async function putCfg(next){const set={},was={};for(const k in next)if(!sameV(next[k],CFG[k])){set[k]=next[k];was[k]=CFG[k]??null}if(!Object.keys(set).length)return true;await save([{c:'config',id:'main',set,was}]);return true}
async function archive(c,id,why){const j=await api('archive',{c,id,why});take(j.items);schedule()}
const upload=f=>api('file?name='+encodeURIComponent(f.name),f,true);
/* leaving the building: recorded on the server first */
const logOut=(what,name,o={})=>api('export',{what,name,...o});

let rq=0;const schedule=()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;render()})};

/* ================= who may do what (the same table the server uses) ================= */
const MODS=[['leads','سرنخ‌ها'],['contacts','اشخاص'],['accounts','شرکت‌ها (مشتریان)'],['suppliers','تأمین‌کنندگان'],['rfqs','درخواست‌های قیمت و پیشنهادها'],['orders','سفارش‌ها'],['lines','قطعه‌ها'],['inquiries','استعلام از تأمین‌کننده'],['purchases','خرید و پرداخت به تأمین‌کننده'],['deliveries','تحویل به مشتری'],['schedules','زمان‌بندی پرداخت مشتری'],['payments','دریافت از مشتری'],['activities','فعالیت‌ها، یادداشت‌ها و وظایف'],['reports','داشبورد و گزارش‌ها'],['settings','تنظیمات و لیست‌های انتخابی'],['users','کاربران و دسترسی‌ها']];
const LEVELS=['بدون دسترسی','مشاهده','ثبت و ویرایش','ثبت، ویرایش و بایگانی'];
const FLAGS=[['cost','دیدن قیمت خرید و سود'],['supinfo','دیدن رابط، شرایط و حساب بانکی تأمین‌کننده'],['approve','اجازه پیشنهاد بیرون از حدود تعیین‌شده'],['confirm','تأیید مالی دریافت، پرداخت، نرخ ارز و شماره حساب'],['release','آزادسازی خرید سفارش'],['qc','تأیید فنی کالای مرجوعی'],['export','گرفتن خروجی فهرست و گزارش']];
const P=(o,d=0)=>Object.fromEntries(MODS.map(([k])=>[k,o[k]??d])),G=(...k)=>Object.fromEntries(FLAGS.map(([f])=>[f,k.includes(f)]));
const ROLES={
 ceo:{t:'مدیرعامل',scope:'all',p:P({},3),g:G(...FLAGS.map(f=>f[0]))},
 admin:{t:'مدیر سیستم',scope:'all',p:P({payments:1,schedules:1,purchases:1},3),g:G('cost','supinfo')},
 salesMgr:{t:'مدیر فروش',scope:'all',p:P({users:0,settings:1,reports:1,purchases:1,payments:1,suppliers:2,deliveries:2,schedules:2},3),g:G('cost','supinfo','approve','export')},
 sales:{t:'کارشناس فروش',scope:'own',p:P({leads:2,contacts:2,accounts:2,suppliers:1,rfqs:2,orders:2,lines:2,inquiries:1,purchases:1,deliveries:2,schedules:1,payments:1,activities:2,reports:1}),g:G()},
 purchase:{t:'کارشناس تأمین / خرید',scope:'all',p:P({accounts:1,suppliers:2,rfqs:1,orders:1,lines:2,inquiries:2,purchases:2,deliveries:2,activities:2,reports:1}),g:G('cost','supinfo','qc')},
 finance:{t:'کارشناس مالی',scope:'all',p:P({contacts:1,accounts:1,suppliers:1,rfqs:1,orders:1,lines:1,inquiries:1,purchases:2,deliveries:1,schedules:2,payments:2,activities:2,reports:1}),g:G('cost','supinfo','confirm','release','export')},
 tech:{t:'مدیر فنی (بدون داده کاری)',scope:'own',p:P({users:2,settings:2}),g:G()},
 viewer:{t:'فقط مشاهده',scope:'all',p:P({users:0,settings:0},1),g:G()},
 custom:{t:'سفارشی',scope:'own',p:P({}),g:G()},
};
const roleT=u=>u?(ROLES[u.role]||ROLES.custom).t:'';
const modOf=c=>c==='quotes'?'rfqs':c==='supppays'?'purchases':c;
/* the chief executive has every right. The system admin looks after the program: money is only visible to him, and limits, terms and permanent removal need the chief executive */
const admR=r=>r==='admin'||r==='ceo',isCeo=()=>!!ME&&ME.role==='ceo',ceoOn=()=>Object.values(USERS).some(u=>u.role==='ceo'&&u.active!==false),flagOf=(u,f)=>!!u&&(u.role==='ceo'||(u.role==='admin'&&f!=='export'?ROLES.admin.g[f]:u.role!=='tech'&&!!(u.flags||{})[f]));
const isAdmin=()=>!!ME&&admR(ME.role),isSys=()=>!!ME&&ME.role==='admin',isTech=()=>!!ME&&ME.role==='tech';
const lvl=m=>!ME?0:isAdmin()?ROLES[ME.role].p[m]:isTech()&&m!=='users'&&m!=='settings'?0:Math.max(0,Math.min(3,+((ME.perms||{})[m]||0)));
const flag=f=>flagOf(ME,f);
/* nobody answers what they wrote themselves; the chief executive is asked only when nobody else can */
const wroteBy=r=>[r.createdBy,...(Array.isArray(r.recBy)?r.recBy:[])],maker=q=>q.madeBy||q.createdBy;
const canOk=p=>flag('confirm')&&!wroteBy(p).includes(me),canAllow=q=>flag('approve')&&maker(q)!==me;
const others=(f,not)=>{const a=Object.values(USERS).filter(u=>u.active!==false&&flagOf(u,f)&&!not.includes(u.id)),b=a.filter(u=>u.role!=='ceo');return(b.length?b:a).map(u=>u.id)};
const can=(c,n=1)=>c==='rates'?(n>=2?!isSys()&&(flag('cost')||lvl('payments')>=2):flag('cost')||lvl('lines')>=2||lvl('payments')>=1):lvl(modOf(c))>=n&&(c!=='supppays'||flag('cost'));
const isMgr=()=>!!ME&&(isAdmin()||ME.scope==='all');
/* fields the server keeps from people without the right to see costs */
const COSTK={lines:['cost','costs','priceExpr','inq'],inquiries:['price','file','payTerms','shipTerms','priceNote','currency'],quotes:['est','over','ok'],orders:['est'],rfqs:['basis'],purchases:['price','rate','rateId','extra','cShip','cFee','cIns','cCust','cOther','costs','paid','files','notes','currency']};
const SUPSHOW=['name','status','country','brands','products','supplierType','currency','trust','owner'];
const hidK=(c,k)=>!flag('cost')&&(COSTK[c]||[]).includes(k)||c==='suppliers'&&!flag('supinfo')&&!SUPSHOW.includes(k);
const uname=id=>USERS[id]?.name||(id==='system'?'سامانه':'کاربر');
const V=c=>can(c,1)?all(c):[];
