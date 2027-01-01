/* Lotus OS: the lists, their filters and the ready-made views behind every number */
'use strict';
const st={};const S0=v=>st[v]||(st[v]={q:'',f:{},nv:'',sort:null,dir:1});
const C=(l,v,o={})=>({l,v,...o});
const ltr=x=>`<span class="ltr">${esc(x||'')}</span>`,no_=x=>`<b class="ltr">${esc(fa(x||'—'))}</b>`;
const caseCell=r=>ltr(fa(caseNo(r.order))),ownC=C('کارشناس',r=>esc(uname(r.owner)));
const okTag=r=>r.status!==PAID?'':r.ok?'':'<br>'+tag('منتظر تأیید مالی');
const isTask=a=>a.type==='وظیفه'||a.type===COMPL,compOpen=a=>a.type===COMPL&&!a.done,leadOpen=l=>['جدید','در حال پیگیری'].includes(l.status);
const lastOrder=k=>pick('orders',k).filter(isSale).map(o=>o.date||'').sort().pop()||'';
const LV={
 leads:{cols:[C('موضوع',r=>`<b>${esc(r.subject||pname(r))}</b>`),C('نام',r=>esc(pname(r))),C('شرکت',r=>esc(r.company||'—')),C('موبایل',r=>ltr(fa(r.mobile||r.phone||''))),C('طریقه آشنایی',r=>esc(r.source||'—')),C('وضعیت',r=>tag(r.status),{s:r=>r.status}),C('پیگیری بعدی',r=>dueTxt(r.follow,leadOpen(r)),{s:r=>r.follow||''}),ownC,C('تاریخ ثبت',r=>jd(isoOf(r.createdAt)),{s:r=>r.createdAt})],filters:['status','source']},
 contacts:{cols:[C('نام',r=>`<b>${esc(pname(r))}</b>${r.decider?' '+tag('تصمیم‌گیرنده'):''}`),C('شرکت‌ها',r=>esc((r.accounts||[]).map(a=>nm('accounts',a)).join('، ')||'—')),C('سمت',r=>esc(r.jobtitle||'—')),C('موبایل',r=>ltr(fa(r.mobile||''))),C('ایمیل',r=>ltr(r.email)),C('شهر',r=>esc(r.city||'—')),C('وضعیت',r=>tag(r.status)),ownC],filters:['status','area']},
 accounts:{cols:[C('نام شرکت',r=>`<b>${esc(r.name)}</b>${r.restrict?' '+ic('lock'):''}`),C('نوع مشتری',r=>tag(r.kind)),C('حوزه کاری',r=>esc(r.area||'—')),C('شخص اصلی',r=>esc(nm('contacts',r.primary))),C('تلفن',r=>ltr(fa(r.phone||r.mobile||''))),C('آخرین سفارش',r=>jd(lastOrder('accounts:'+r.id)),{s:r=>lastOrder('accounts:'+r.id)}),C('درخواست باز',r=>fa(pick('rfqs','accounts:'+r.id).filter(open_).length),{n:1,s:r=>pick('rfqs','accounts:'+r.id).filter(open_).length}),C('وضعیت',r=>tag(r.status)),ownC],filters:['status','kind','area']},
 suppliers:{cols:[C('نام تأمین‌کننده',r=>`<b class="ltr">${esc(r.name)}</b>`),C('سطح اعتماد',r=>tag(r.trust||'اعلامی')),C('نوع',r=>esc(r.supplierType||'—')),C('برندها',r=>esc(r.brands||'—')),C('کشور / شهر',r=>esc([r.country,r.city].filter(Boolean).join(' / ')||'—')),C('شخص رابط',r=>esc(r.contactName||'—'),{inf:1}),C('استعلام‌ها',r=>fa(pick('inqS',r.id).length),{n:1,s:r=>pick('inqS',r.id).length}),C('خریدها',r=>fa(pick('buyS',r.id).filter(buyOn).length),{n:1,s:r=>pick('buyS',r.id).filter(buyOn).length}),C('وضعیت',r=>tag(r.status)+(r.bankNew?'<br>'+tag('حساب منتظر تأیید'):''))],filters:['status','trust','supplierType']},
 rfqs:{cols:[C('شماره',r=>no_(r.number)),C('مشتری',r=>esc(custOf(r))),C('قطعه‌ها',r=>partsTxt(r.id)),C('مرحله',trk,{s:r=>DEF.rfqStages.indexOf(r.stage)}),C('اولویت',r=>r.priority&&r.priority!=='عادی'?tag(r.priority):'عادی',{s:r=>-DEF.priorities.indexOf(r.priority)}),C('موعد',r=>dueTxt(open_(r)?rfqDue(r):'',true),{s:r=>open_(r)?rfqDue(r):''}),C('جمع پیشنهاد',r=>{const n=rfqNet(r);return n?mc(n,r.currency):'—'},{n:1,s:rfqNet,cu:oCur}),ownC,C('تاریخ ثبت',r=>jd(isoOf(r.createdAt)),{s:r=>r.createdAt})],filters:['stage','priority','source']},
 orders:{cols:[C('شماره',r=>no_(r.number)),C('مشتری',r=>esc(custOf(r))),C('قطعه‌ها',r=>partsTxt(r.id)),C('تاریخ',r=>jd(r.date),{s:r=>r.date}),C('تعهد تحویل',r=>dueTxt(dueOf(r),isSale(r)&&r.stage!==DONE),{s:r=>dueOf(r)}),C('مرحله',trk,{s:r=>DEF.orderStages.indexOf(r.stage)}),C('جمع',r=>mc(orderTotal(r),r.currency),{n:1,s:orderTotal,cu:oCur}),C('مانده',r=>mc(orderDue(r),r.currency),{n:1,s:orderDue,cu:oCur}),C('وضعیت پرداخت',r=>tag(orderStatus(r))),ownC],filters:['stage','_pstatus']},
 lines:{cols:[C('پارت نامبر درخواستی',r=>`<b class="ltr">${esc(r.reqPN)}</b>`),C('پارت نامبر موجود',r=>ltr(r.existPN)),C('پرونده',caseCell),C('مشتری',r=>esc(custOf(lineOrder(r)))),C('وضعیت',r=>tag(lineSt(r)),{s:lineSt}),C('تولید کننده',r=>esc(r.manufacturer||'—')),C('تعداد',r=>fa(qtyOn(r)),{n:1,s:qtyOn}),C('زمان تحویل',r=>esc(r.delivery||'—')),C('قیمت هر عدد',r=>num(r.price)?mc(num(r.price),curOf('lines',r)):'—',{n:1,s:r=>num(r.price),cu:r=>curOf('lines',r)}),C('قیمت کل',r=>mc(lineTotal(r),curOf('lines',r)),{n:1,s:lineTotal,cu:r=>curOf('lines',r)})],filters:['partType','auth']},
 inquiries:{cols:[C('شماره',r=>no_(r.number)),C('قطعه',r=>ltr(get('lines',r.line)?.reqPN)),C('درخواست',r=>ltr(fa(caseNo(get('lines',r.line)?.order)))),C('تأمین‌کننده',r=>esc(supName(r.supplier))),C('قیمت',r=>num(r.price)?mc(num(r.price),r.currency):'—',{n:1,s:r=>num(r.price),cu:r=>r.currency||'',cost:1}),C('موجودی',r=>r.stock?fa(r.stock):'—',{n:1,s:r=>num(r.stock)}),C('تحویل (روز)',r=>r.delivery?fa(r.delivery):'—',{n:1,s:r=>num(r.delivery)}),C('تاریخ استعلام',r=>jd(r.date),{s:r=>r.date}),C('اعتبار تا',r=>dueTxt(inqExpiry(r)),{s:inqExpiry}),C('وضعیت',r=>tag(r.status))],filters:['status']},
 purchases:{cols:[C('شماره',r=>no_(r.number)),C('سفارش',caseCell),C('قطعه',r=>ltr(nm('lines',r.line))),C('تأمین‌کننده',r=>esc(supName(r.supplier))),C('تعداد',r=>fa(num(r.qty)),{n:1,s:r=>num(r.qty)}),C('جمع خرید',r=>mc(buyAmt(r),r.currency)+(buyOn(r)&&noRate(r)?'<br><span class="tag r">نرخ تبدیل ندارد</span>':''),{n:1,s:buyAmt,cu:r=>r.currency||'',cost:1}),C('مانده پرداخت',r=>mc(buyOwe(r),r.currency),{n:1,s:buyOwe,cu:r=>r.currency||'',cost:1}),C('موعد رسیدن',r=>dueTxt(r.due,buyOn(r)&&r.status!==ARR),{s:r=>r.due||''}),C('وضعیت',r=>tag(r.status)+(num(r.bad)>0?`<br><span class="tag r">${fa(r.bad)} معیوب</span>`:''))],filters:['status']},
 supppays:{cols:[C('شماره',r=>no_(r.number)),C('سفارش',caseCell),C('خرید',r=>ltr(fa(nm('purchases',r.purchase)))),C('تأمین‌کننده',r=>esc(supName(r.supplier))),C('مبلغ',r=>mc(num(r.amount),r.currency),{n:1,s:r=>num(r.amount),cu:r=>r.currency||''}),C('موعد',r=>dueTxt(r.due,r.status===PLAN),{s:r=>r.due||'9'}),C('تاریخ پرداخت',r=>jd(r.date),{s:r=>r.date||''}),C('وضعیت',r=>tag(r.status)+okTag(r))],filters:['status']},
 deliveries:{cols:[C('شماره',r=>no_(r.number)),C('سفارش',caseCell),C('مشتری',r=>esc(custOf(orderOf(r)))),C('قطعه',r=>ltr(nm('lines',r.line))),C('نوع',r=>tag(r.kind)+(isReturn(r)?'<br>'+tag(retSt(r)):'')),C('تعداد',r=>fa(num(r.qty)),{n:1,s:r=>num(r.qty)}),C('تاریخ',r=>jd(r.date),{s:r=>r.date}),C('روش ارسال',r=>esc(r.method||'—')),C('تحویل‌گیرنده',r=>esc(r.receiver||'—'))],filters:['kind','method']},
 schedules:{cols:[C('سفارش',caseCell),C('مشتری',r=>esc(custOf(orderOf(r)))),C('عنوان',r=>esc(r.title)),C('مبلغ',r=>mc(schedPlanned(r),curOf('schedules',r)),{n:1,s:schedPlanned,cu:r=>curOf('schedules',r)}),C('پرداخت‌شده',r=>mc(schedPaid(r),curOf('schedules',r)),{n:1,s:schedPaid,cu:r=>curOf('schedules',r)}),C('مانده',r=>mc(schedDue(r),curOf('schedules',r)),{n:1,s:schedDue,cu:r=>curOf('schedules',r)}),C('سررسید',r=>dueTxt(r.due,!schedOff(r)&&schedDue(r)>EPS),{s:r=>r.due||'9'}),C('مسئول پیگیری',r=>esc(uname(collWho(r)))),C('وضعیت',r=>tag(schedStatus(r)),{s:schedStatus})],filters:['_sstatus']},
 payments:{cols:[C('شماره',r=>no_(r.number)),C('سفارش',caseCell),C('مشتری',r=>esc(custOf(orderOf(r)))),C('تاریخ',r=>jd(r.date),{s:r=>r.date}),C('مبلغ',r=>mc((isRefund(r)?-1:1)*num(r.amount),r.currency)+(isRefund(r)?'<br><span class="tag r">برگشت وجه</span>':'')+(noRate(r)?'<br><span class="tag r">نرخ تبدیل ندارد</span>':''),{n:1,s:r=>(isRefund(r)?-1:1)*num(r.amount),cu:r=>r.currency||''}),C('ابزار',r=>esc(r.instrument||'—')+(r.chequeDue&&r.status!==PAID?`<br><small>سررسید چک ${jd(r.chequeDue)}</small>`:'')),C('وضعیت',r=>tag(r.status)+okTag(r)),C('پیگیری',r=>ltr(fa(r.tracking||''))),C('سند حسابداری',r=>ltr(fa(r.docNo||'')))],filters:['status','instrument']},
 rates:{cols:[C('ارز',r=>`<b>${esc(r.cur)}</b> به ${esc(r.to)}`),C('نرخ',r=>fmtN(r.rate),{n:1,s:r=>num(r.rate)}),C('تاریخ',r=>jd(r.date),{s:r=>r.date}),C('منبع',r=>esc(r.source)),C('ثبت‌کننده',r=>esc(uname(r.createdBy))),C('وضعیت',r=>r.ok?tag('تأیید مالی شد'):tag('منتظر تأیید مالی'))],filters:['cur']},
 activities:{cols:[C('نوع',r=>tag(r.type)),C('موضوع',r=>esc(r.subject)),C('مربوط به',r=>r.rel&&E[r.rel]?esc(E[r.rel].one+': ')+`<bdi>${esc(fa(nm(r.rel,r.relId)))}</bdi>`:'—'),C('تاریخ',r=>jd(r.date),{s:r=>r.date}),C('موعد',r=>dueTxt(r.due,!r.done),{s:r=>r.due||'9'}),C('انجام',r=>isTask(r)?(r.done?tag('انجام شد'):tag('باز')):'—'),C('مسئول',r=>esc(uname(r.owner)))],filters:['type']},
};
LV.quotes={cols:[C('شماره',r=>no_(r.number)),C('نسخه',r=>fa(r.ver)),C('مشتری',r=>esc(custOf(r))),C('جمع',r=>mc(num(r.total),r.currency),{n:1,s:r=>num(r.total),cu:oCur}),C('وضعیت',r=>tag(r.status))],filters:[]};
const colsOf=c=>LV[c].cols.filter(x=>(!x.cost||flag('cost'))&&(!x.inf||flag('supinfo')));
const colsBy=(c,...n)=>colsOf(c).filter(x=>n.includes(x.l));
const colsNo=(c,...n)=>colsOf(c).filter(x=>!n.includes(x.l));

/* a view = the exact records behind a number on the desk */
const ago=(d,n)=>!!d&&d>=addDays(today(),-n);
const moStart=()=>{const[y,m]=g2j(...parts(today()));return jStart(y,m)};
const NV={
 leads:{open:['باز',leadOpen],late:['پیگیری عقب‌افتاده',r=>leadOpen(r)&&r.follow&&r.follow<today()]},
 rfqs:{open:['باز',r=>open_(r)&&r.stage!==PAUSE],new:['تازه (۷ روز اخیر)',r=>ago(isoOf(r.createdAt),7)],late:['عقب‌افتاده',rfqLate],sent:['منتظر جواب مشتری',r=>r.stage===SENT],exp:['پیشنهاد منقضی‌شده',r=>r.stage===SENT&&quoteLate(sentQ(r.id))],ok:['منتظر اجازه مدیر',r=>open_(r)&&lastQ(r.id)?.status===QWAIT&&!lastQ(r.id).noWhy]},
 orders:{month:['فروش این ماه',r=>isSale(r)&&r.date>=moStart()],open:['در جریان',r=>isSale(r)&&(r.stage!==DONE||orderDue(r)>EPS)],late:['دیرتر از تعهد تحویل',r=>!!lateOf(r)],rel:['منتظر آزادسازی خرید',r=>r.stage===CONF&&!r.release],due:['مانده‌دار',r=>orderDue(r)>EPS],cost:['هزینه‌ها بسته نشده',r=>isSale(r)&&!r.costsDone],gap:['کسری پول',r=>isSale(r)&&r.stage!==DONE&&(riskOf(r)?.gap||0)>EPS],ret:['دارای مرجوعی',r=>pick('dlv',r.id).some(d=>isReturn(d)&&!d.retNo)]},
 accounts:{quiet:['بدون سفارش در ۹۰ روز',r=>r.status!=='غیرفعال'&&!ago(lastOrder('accounts:'+r.id),90)],credit:['سقف اعتبار منتظر تأیید',r=>!!r.creditNew],over:['بالاتر از سقف اعتبار',r=>!!r.credit&&!!creditOf('accounts:'+r.id)?.over]},
 contacts:{credit:['سقف اعتبار منتظر تأیید',r=>!!r.creditNew]},
 deliveries:{ret:['مرجوعی منتظر تأیید',retWait]},
 suppliers:{bank:['شماره حساب منتظر تأیید',r=>!!r.bankNew]},
 inquiries:{wait:['بدون جواب',r=>r.status==='ارسال‌شده'&&!hasPrice(r)]},
 purchases:{way:['در راه',r=>buyOn(r)&&r.status!==ARR],late:['دیر رسیده',r=>buyOn(r)&&r.status!==ARR&&r.due&&r.due<today()],owe:['مانده پرداخت دارد',r=>buyOwe(r)>EPS]},
 supppays:{due:['هنوز تسویه نشده',r=>spOn(r)&&!spDone(r)],late:['موعد گذشته',r=>r.status===PLAN&&r.due&&r.due<today()],ok:['منتظر تأیید مالی',r=>r.status===PAID&&!r.ok]},
 schedules:{late:['سررسید گذشته',r=>schedStatus(r)==='سررسید گذشته'],soon:['۱۴ روز آینده',r=>!schedOff(r)&&r.due&&r.due<=addDays(today(),14)&&schedDue(r)>EPS],me:['پیگیری با من',r=>!schedOff(r)&&collWho(r)===me&&schedDue(r)>EPS]},
 payments:{month:['دریافت تأییدشده این ماه',r=>paidOK(r)&&payDate(r)>=moStart()],ok:['منتظر تأیید مالی',payWait],chq:['چک در انتظار وصول',r=>r.status==='در انتظار وصول چک'],nodoc:['بدون شماره سند حسابداری',r=>paidOK(r)&&!r.docNo]},
 rates:{ok:['منتظر تأیید مالی',r=>!r.ok]},
 activities:{comp:['نارضایتی‌های باز',compOpen],open:['وظایف باز',r=>r.type==='وظیفه'&&!r.done],late:['وظایف عقب‌افتاده',r=>isTask(r)&&!r.done&&r.due&&r.due<today()]},
};
const nvN=(c,k)=>can(c,1)?V(c).filter(NV[c][k][1]).length:0;
const FS={_sstatus:['وضعیت',['در انتظار پرداخت','پرداخت ناقص','پرداخت کامل','سررسید گذشته','لغو شده']],_pstatus:['وضعیت پرداخت',['پرداخت‌نشده','پرداخت ناقص','تسویه کامل','بدون مبلغ','لغو شده']]};
const FV={_sstatus:schedStatus,_pstatus:orderStatus,_owner:r=>r.owner};
/* ================= search: one rule for the big search, the box above every list and the box above long choices =================
   Every typed word must be found. In a name, a record number or a part number it may stand anywhere, and the ones that begin with it
   come first; in all other written text it counts only at the beginning of a word. The person in charge and ready-made choices are
   left out: «نا» is inside «کارشناس», so almost every record used to be a result */
const foldT=s=>en(s).replace(/[آأإٱ]/g,'ا').replace(/[يىئ]/g,'ی').replace(/ك/g,'ک').replace(/ؤ/g,'و').replace(/[ةۀ]/g,'ه').replace(/[ء\u064B-\u065F\u0670\u0640\u200e\u200f]/g,'').toLowerCase();
const wordsT=(s,glue)=>foldT(s).replace(/\u200c/g,glue?'':' ').replace(/[^\p{L}\p{N}]+/gu,' '),codeT=s=>foldT(s).replace(/[^\p{L}\p{N}]+/gu,'');
function qWords(q){const s=foldT(q).replace(/(\d)[,٬،](?=\d{3})/g,'$1'),n=s.replace(/[\s()+-]/g,'');/* a phone number typed with spaces is one word */
 return(/^\d{7,}$/.test(n)?[n]:s.split(/[\s\u200c]+/)).map(x=>{const k=codeT(x);return{s:wordsT(x).trim(),k,n:k.length,d:/^\d+$/.test(k),a:/[a-z0-9]/.test(k),t:tel(k)}}).filter(w=>w.n).slice(0,8)}
/* one searchable piece. g: 0 its own name, 1 what it belongs to, 2 other written text, 3 what the list shows. k: c code, n record number, p phone, m amount, s a sentence */
function fItem(l,v,g,k='',n=0){v=String(v??'').trim();return!v||v==='—'||v==='بدون نام'?null:{l,v,g,k,n,t:' '+wordsT(v)+(v.includes('\u200c')?' | '+wordsT(v,1):''),c:k==='p'?codeT(v)+'|0'+tel(v):k==='c'||k==='n'?codeT(v):''}}
/* two letters inside a word of a sentence («نا» in «مناسب») mean nothing; in a name they may */
const SENT_=['leads','schedules','activities'],NUMK=['rfqs','quotes','orders','inquiries','purchases','supppays','deliveries','payments'];
const partsOf=r=>[['مشتری',custOf(r)],...linesOf(r.id).flatMap(l=>[['پارت نامبر',l.reqPN,'c'],['پارت نامبر موجود',l.existPN,'c']])];
const REL={
 leads:r=>[['نام',pname(r)],['شرکت',r.company]],contacts:r=>(r.accounts||[]).map(a=>['شرکت',nm('accounts',a)]),accounts:r=>[['شخص اصلی',nm('contacts',r.primary)]],
 suppliers:r=>[['برندها',r.brands]],rfqs:partsOf,orders:partsOf,
 lines:r=>[['پارت نامبر موجود',r.existPN,'c'],['پرونده',caseNo(r.order),'n'],['مشتری',custOf(lineOrder(r))]],
 inquiries:r=>{const l=get('lines',r.line);return[['قطعه',l&&l.reqPN,'c'],['درخواست',l&&caseNo(l.order),'n'],['تأمین‌کننده',supName(r.supplier)]]},
 purchases:r=>[['سفارش',caseNo(r.order),'n'],['قطعه',nm('lines',r.line),'c'],['تأمین‌کننده',supName(r.supplier)]],
 supppays:r=>[['سفارش',caseNo(r.order),'n'],['خرید',nm('purchases',r.purchase),'n'],['تأمین‌کننده',supName(r.supplier)]],
 deliveries:r=>[['سفارش',caseNo(r.order),'n'],['مشتری',custOf(orderOf(r))],['قطعه',nm('lines',r.line),'c']],
 schedules:r=>[['سفارش',caseNo(r.order),'n'],['مشتری',custOf(orderOf(r))]],payments:r=>[['سفارش',caseNo(r.order),'n'],['مشتری',custOf(orderOf(r))]],
 activities:r=>r.rel&&E[r.rel]?[[E[r.rel].one,nm(r.rel,r.relId),NUMK.includes(r.rel)?'n':r.rel==='lines'?'c':SENT_.includes(r.rel)?'s':'']]:[]};
const FTXT=['text','textarea','email','url','city','province','phone','money'],FNOT=['number','name','title','subject','reqPN','existPN','brands','company','priceExpr'];
const inFind=(c,f)=>!!f.k&&!FNOT.includes(f.k)&&!(f.ro&&!f.ltr)&&(FTXT.includes(f.t)||f.t==='country'&&c==='suppliers')&&!(f.t==='money'&&['purchases','inquiries'].includes(c)&&!flag('cost'));
/* the words of a record are worked out once and kept until some record changes */
const kept=(box,k,f)=>{const X=ix(),M=X[box]||(X[box]=new Map());let t=M.get(k);if(t===undefined)M.set(k,t=f());return t};
const findWords=(c,r)=>kept('fw',c+':'+r.id,()=>[fItem('',E[c].name(r),0,c==='lines'?'c':NUMK.includes(c)?'n':SENT_.includes(c)?'s':''),...(REL[c]?REL[c](r):[]).map(([l,v,k])=>fItem(l,v,1,k)),
 ...E[c].fields.filter(f=>inFind(c,f)&&r[f.k]).map(f=>f.t==='money'?num(r[f.k])?fItem(f.l,money(num(r[f.k])),2,'m',num(r[f.k])):null:fItem(f.l,r[f.k],2,f.t==='phone'?'p':f.ltr?'c':''))].filter(Boolean));
/* in a list the words on the screen count too, except the person in charge, who has a filter of their own */
const listWords=(c,r)=>kept('lw',c+':'+r.id,()=>[...findWords(c,r),fItem('',colsOf(c).filter(x=>!x.n&&x!==ownC).map(x=>strip(String(x.v(r)))).join(' | '),3)].filter(Boolean));
/* -1 not found, 0 a word begins with it, 1 it is inside a word */
function hitOf(it,w){if(it.k==='m')return w.d&&w.n>=4&&+w.k===it.n?0:-1;if(it.k==='p')return w.d&&w.n>=4&&it.c.includes(w.t)?0:-1;
 if(it.k==='n'&&w.d&&w.n<4)return it.c.endsWith(w.k)?0:-1;/* «12» is case 0012, not every case of 1405 */
 if(it.g===2&&w.n<3||it.g===3&&w.d&&w.n<3)return-1;if(it.t.includes(' '+w.s))return 0;if(w.n<2||it.g===3)return-1;
 if(it.c&&w.a)return(it.g<2||w.n>=(w.d?4:3))&&it.c.includes(w.k)?1:-1;return it.g<2&&(w.n>2||it.k!=='s')&&it.t.includes(w.s)?1:-1}
/* null = not found; s: smaller is closer; h: which piece each word was found in */
function rankOf(items,W){let s=0;const h=[];for(const w of W){let b=99,x=null;for(const it of items){const m=hitOf(it,w);if(m>=0&&it.g*2+m<b){b=it.g*2+m;x=it;if(!b)break}}if(!x)return null;s+=b;h.push([w,x])}
 return{s:s-(items[0]&&!items[0].g&&items[0].t.startsWith(' '+W[0].s)?.5:0),h}}
const findIn=(c,W)=>V(c).map(r=>[r,rankOf(findWords(c,r),W)]).filter(x=>x[1]).sort((a,b)=>a[1].s-b[1].s||(b[0].createdAt||0)-(a[0].createdAt||0));
/* where the typed letters stand in a text, as [from,to] */
function spots(x,key,inside,code){const out=[];for(const how of code?[2]:x.includes('\u200c')?[0,1]:[0]){let t='';const at=[];
 for(let i=0;i<x.length;i++)for(const c of foldT(x[i]).replace(/[^\p{L}\p{N}]/gu,how===2||how===1&&x[i]==='\u200c'?'':' ')){if(c===' '&&t.endsWith(' '))continue;t+=c;at.push(i)}
 for(let i=t.indexOf(key);key&&i>=0;i=t.indexOf(key,i+1))if(inside||!i||t[i-1]===' ')out.push([at[i],at[i+key.length-1]+1])}return out}
/* marks the typed letters on the screen, so it is clear why something was found; the page itself is not changed */
function paint(name,rows){if(!window.Highlight||!CSS.highlights)return;const R=[];for(const[el,h]of rows){const T=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
  while((n=T.nextNode())){const x=n.data,own=wordsT(x).trim();if(!own)continue;for(const[w,it]of h){const v=wordsT(it.v).trim(),mine=v.includes(own)||own.includes(v),code=mine&&!!it.c&&w.a;
   let p=spots(x,code?it.k==='p'?w.t:w.k:w.s,mine&&(it.g<2&&(w.n>2||it.k!=='s')||!!it.c),code);if(it.k==='n'&&w.d&&w.n<4)p=mine?p.slice(-1):[];for(const[a,b]of p){const r=new Range();r.setStart(n,a);r.setEnd(n,b);R.push(r)}}}}
 if(R.length)CSS.highlights.set(name,new Highlight(...R));else CSS.highlights.delete(name)}
function paintList(c){const W=E[c]?qWords(S0(c).q):[];paint('found',W.length?[...document.querySelectorAll('#view tr[data-open]')].map(tr=>{const r=get(c,tr.dataset.open.slice(c.length+1)),x=r&&rankOf(listWords(c,r),W);return x&&[tr,x.h]}).filter(Boolean):[])}
function listRows(c){const s=S0(c);let rows=[...V(c)],by=null;if(s.nv&&NV[c]?.[s.nv])rows=rows.filter(NV[c][s.nv][1]);
 for(const[k,v]of Object.entries(s.f))if(v)rows=rows.filter(r=>(FV[k]?FV[k](r):r[k])===v);
 const W=qWords(s.q);if(W.length){by=new Map();rows=rows.filter(r=>{const x=rankOf(listWords(c,r),W);if(x)by.set(r.id,x.s);return!!x})}
 const col=s.sort==null?null:colsOf(c)[s.sort];if(!col)return rows.sort((a,b)=>(by?by.get(a.id)-by.get(b.id):0)||(b.createdAt||0)-(a.createdAt||0));
 const key=col.s||(r=>strip(String(col.v(r))));
 return rows.map(r=>[key(r),r]).sort(([x],[y])=>{const ex=x===''||x==null||x==='—',ey=y===''||y==null||y==='—';if(ex||ey)return ex-ey;return(typeof x==='number'&&typeof y==='number'?x-y:COLL.compare(x,y))*s.dir}).map(x=>x[1])}
function sumsNote(c,rows){const def={rfqs:[['جمع پیشنهادها',rfqNet]],orders:[['جمع',orderTotal],['مانده',orderDue]],payments:[['تأییدشده',r=>paidOK(r)?(isRefund(r)?-1:1)*num(r.amount):0],['منتظر تأیید',r=>payWait(r)?num(r.amount):0]],purchases:flag('cost')?[['جمع خرید',r=>buyOn(r)?buyAmt(r):0],['مانده پرداخت',buyOwe]]:null,supppays:[['تسویه نشده',r=>spOn(r)&&!spDone(r)?num(r.amount):0]],schedules:[['مانده',r=>schedOff(r)?0:schedDue(r)]]}[c];if(!def||!rows.length)return'';
 return def.map(([l,f])=>{const g=groupSum(rows.filter(r=>r.stage!==CANC),r=>c==='schedules'?curOf(c,r):r.currency||'ریال',f,99).filter(x=>x[1]>0);return g.length?`<span>${l}: ${g.map(x=>`<b>${mc(x[1],x[0])}</b>`).join(' + ')}</span>`:''}).join('')}
const tbl=(cols,rows,c,empty,head)=>`<div class="scroll"><table class="stack"><thead><tr>${cols.map(head||(h=>`<th class="${h.n?'n':''}">${esc(h.l)}</th>`)).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="rw" data-open="${c}:${esc(r.id)}" tabindex="0">${cols.map(h=>`<td class="${h.n?'n':''}">${h.v(r)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`;
const ownerIds=()=>{const s=new Set([me]);for(const c of['leads','accounts','rfqs','orders'])all(c).forEach(r=>r.owner&&s.add(r.owner));return[...s].filter(x=>USERS[x])};
/* filters people keep, in this browser and for this person */
const myF=c=>((UI.flt||{})[me+':'+c]||[]);
const setF=(c,a)=>setUI({flt:{...(UI.flt||{}),[me+':'+c]:a}});
const canNew=c=>can(c,2)&&!NOCREATE.includes(c);
function listView(c){const s=S0(c),def=LV[c],ent=E[c],CO=colsOf(c);const rows=listRows(c),lim=s.lim||100,on=s.q||s.nv||Object.values(s.f).some(Boolean),nv=NV[c]||{},sv=myF(c);
 const fsel=def.filters.map(k=>{const fd=FS[k]?null:k==='stage'?{l:'مرحله',list:c==='orders'?'orderStages':'rfqStages'}:fieldDef(c,k);const[lbl,o]=FS[k]||[fd.l,L(fd.list)];return`<select data-f="${k}" id="fl_${k}" class="${s.f[k]?'on':''}" aria-label="${esc(lbl)}"><option value="">${esc(lbl)}: همه</option>${o.map(x=>`<option value="${esc(x)}" ${s.f[k]===x?'selected':''}>${esc(stL(x))}</option>`).join('')}</select>`}).join('');
 const own=isMgr()&&['leads','contacts','accounts','rfqs','orders'].includes(c)?`<select data-f="_owner" id="fl__owner" class="${s.f._owner?'on':''}" aria-label="کارشناس"><option value="">کارشناس: همه</option>${ownerIds().map(o=>`<option value="${esc(o)}" ${s.f._owner===o?'selected':''}>${esc(uname(o))}</option>`).join('')}</select>`:'';
 const empty=`<span class="emi">${ic(on?'find':c)}</span>`+(on?'چیزی با این جستجو یا فیلتر پیدا نشد. <button type="button" class="btn s" data-x="clearf">پاک کردن فیلترها</button>':canNew(c)?`هنوز ${esc(ent.one)} ثبت نشده است. <button type="button" class="btn s p" data-new="${c}">+ ${esc(ent.one)} جدید</button>`:c==='orders'?'سفارش از پیشنهادی ساخته می‌شود که مشتری قبول کرده است. از «درخواست‌های قیمت» شروع کنید.':'موردی برای نمایش نیست.');
 const chips=Object.entries(nv).map(([k,[l]])=>{const n=nvN(c,k);return n||s.nv===k?`<a class="chip ${s.nv===k?'on':''}" href="#${c}${s.nv===k?'':'/'+k}">${l} <b>${fa(n)}</b></a>`:''}).join('')+sv.map((x,i)=>`<span class="chip sv"><button type="button" data-svf="${i}">${esc(x.n)}</button><button type="button" data-svx="${i}" aria-label="حذف فیلتر ${esc(x.n)}">✕</button></span>`).join('');
 return`<div class="tools"><input type="search" id="q" placeholder="جستجو در ${esc(ent.t)}…" value="${esc(s.q)}" aria-label="جستجو در ${esc(ent.t)}">${fsel}${own}${on?'<button type="button" class="btn lnk" data-x="clearf">پاک کردن</button><button type="button" class="btn lnk" data-x="savef">ذخیره این فیلتر</button>':''}<span class="sp"></span>${flag('export')?`<button class="btn" data-x="csv" title="همه ردیف‌های همین فهرست، با فیلتر و مرتب‌سازی فعلی">${ic('down')}خروجی Excel</button>`:''}${canNew(c)?`<button class="btn p" data-new="${c}">+ ${esc(ent.one)} جدید</button>`:''}</div>${chips?`<div class="chips">${chips}</div>`:''}
 <div class="card tight">${tbl(CO,rows.slice(0,lim),c,empty,(h,i)=>`<th class="${h.n?'n':''}" aria-sort="${s.sort===i?(s.dir>0?'ascending':'descending'):'none'}"><button type="button" class="sortb" data-sort="${i}">${esc(h.l)}<span aria-hidden="true">${s.sort===i?(s.dir>0?' ▲':' ▼'):''}</span></button></th>`)}
 <div class="tfoot"><span>${fa(rows.length)} مورد</span>${sumsNote(c,rows)}${rows.length>lim?`<button type="button" class="btn s" data-x="more">نمایش ${fa(Math.min(100,rows.length-lim))} مورد بعدی</button>`:''}</div></div>`}
