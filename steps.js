/* Lotus OS: whose turn it is, what to do next and by when */
'use strict';
const WHO={sales:'فروش',purchase:'تأمین',finance:'مالی',customer:'مشتری',manager:'مدیر'};
function persona(u=ME){if(!u)return'';if(u.role==='tech')return'tech';if(admR(u.role)||u.role==='salesMgr')return'manager';if(['sales','purchase','finance','viewer'].includes(u.role))return u.role;const p=k=>+((u.perms||{})[k]||0);
 return p('rfqs')>=2&&p('payments')>=2?'manager':p('rfqs')>=2||p('leads')>=2?'sales':p('payments')>=2?'finance':p('purchases')>=2||p('inquiries')>=2?'purchase':'viewer'}
const staff=()=>['sales','purchase','finance'].includes(persona());
const people=w=>Object.values(USERS).filter(u=>u.active!==false&&(w==='manager'?u.role==='salesMgr'||admR(u.role)&&!Object.values(USERS).some(x=>x.role==='salesMgr'&&x.active!==false):persona(u)===w));
const staffed=w=>people(w).length>0;
/* the name of the person, not only the unit */
const whoTxt=(w,owner)=>{if(w==='customer')return'مشتری';if(w==='sales')return uname(owner);const p=people(w);return p.length&&p.length<3?p.map(u=>u.name).join(' یا '):`واحد ${WHO[w]}`};
/* is this step my turn? a role nobody holds falls to whoever has the access */
function isMine(x,owner){if(!x||!x.w||x.w==='customer'||x.m&&!can(x.m,2)||x.fl&&!flag(x.fl))return false;if(x.own)return x.own===me;const p=persona();if(x.w==='sales')return owner===me||p==='manager'&&!USERS[owner]?.name;return p===x.w||!staffed(x.w)||!!x.fl&&!people(x.w).some(u=>flagOf(u,x.fl))}
const X=(l,x)=>[l,`data-x="${x}"`],N=(l,c,p)=>[l,`data-new="${c}" data-pre='${esc(JSON.stringify(p))}'`];
const mk=(w,m,t,a=[],o={})=>({w,m,t,a:a.filter(Boolean),tone:'',due:'',...o});
const redIf=d=>d&&d<today()?'r':'';

/* ================= request for quotation ================= */
function stepR(r){const e=c=>can(c,2),due=rfqDue(r),red={due,tone:redIf(due)},use=activeLines(r.id).filter(usable),n=f=>use.filter(f).length,q=lastQ(r.id);
 if(r.stage===LOST)return mk('','',`این درخواست با باخت بسته شد${r.lostReason?`: ${whyTxt(r.lostReason,r.lostNote)}`:''}.`,[e('rfqs')&&X('باز کردن دوباره','rback')],{tone:'x'});
 if(r.stage===WON){const o=pick('ordR',r.id);return mk('','','این درخواست به سفارش تبدیل شد.',o.map(o=>[`رفتن به سفارش ${fa(o.number)}`,`data-open="orders:${o.id}"`]),{tone:'g'})}
 if(r.stage===PAUSE)return mk('sales','rfqs',`این درخواست متوقف است: ${r.pauseWhy||''}`,[e('rfqs')&&X('ادامه کار','rback'),e('rfqs')&&X('ثبت پیگیری','follow')],red);
 if(r.stage===INC)return mk('sales','rfqs',`منتظر اطلاعات مشتری: ${r.incWhy||''}`,[e('rfqs')&&X('اطلاعات کامل شد','incok'),e('rfqs')&&X('ثبت پیگیری','follow')],{due,tone:redIf(due)||'y'});
 if(!linesOf(r.id).length)return mk('sales','lines','قطعه‌هایی را که مشتری خواسته وارد کنید.',[e('lines')&&X('وارد کردن قطعه‌ها','grid'),e('rfqs')&&X('اطلاعات کم است','inc')],red);
 if(q&&q.status===QWAIT)return q.noWhy?mk('sales','rfqs',`مدیر برای این پیشنهاد اجازه نداد: ${q.noWhy}. قیمت‌ها را اصلاح کنید و دوباره بسازید.`,[flag('cost')&&e('lines')&&X('اصلاح قیمت‌ها','priceall'),e('rfqs')&&X('ساخت دوباره پیشنهاد','quote')],{due,tone:'r'}):mk('manager','rfqs',flag('cost')&&q.over?`پیشنهاد از حدود تعیین‌شده بیرون است: ${q.over.join('؛ ')}.`:'پیشنهاد از حدود تعیین‌شده بیرون است و اجازه مدیر می‌خواهد.',[flag('approve')&&X('اجازه یا رد','quoteok')],{fl:'approve',due,tone:'y'});
 if(q&&q.status===QREADY)return mk('sales','rfqs',`پیشنهاد ${fa(q.number)}${q.ver>1?` (نسخه ${fa(q.ver)})`:''} آماده است. فایل را بگیرید، برای مشتری بفرستید و بعد ثبت کنید.`,[X('۱. گرفتن PDF','qpdf'),e('rfqs')&&X('۲. برای مشتری فرستادم','sent'),e('rfqs')&&X('اصلاح پیشنهاد','quote')],red);
 if(!use.length)return mk('sales','rfqs','هیچ‌کدام از قطعه‌ها قابل پیشنهاد نیست. به مشتری خبر بدهید و درخواست را ببندید.',[e('rfqs')&&X('بستن درخواست','rlost')],red);
 if(r.stage===SENT){const s=sentQ(r.id),x=quoteExp(s),old=x&&x<today(),fl=r.follow;return mk(old||fl&&fl<=today()?'sales':'customer','rfqs',old?`اعتبار پیشنهاد در ${jd(x)} تمام شد و مشتری جواب نداده است. با او تماس بگیرید.`:`پیشنهاد دست مشتری است و تا ${jd(x)} اعتبار دارد. وقتی جواب داد، نتیجه را بزنید.`,e('rfqs')?[X('مشتری قبول کرد','accept'),X('ثبت پیگیری','follow'),X('نسخه تازه','quote'),X('مشتری نخواست','rlost')]:[],{due:fl||x,tone:old?'r':redIf(fl)})}
 const priced=l=>num(l.price)>0,quoted=l=>quotesOf(l).length>0,ok=n(priced),ns=n(l=>!priced(l)&&!liveInq(l).length),wt=n(l=>!priced(l)&&liveInq(l).length&&!quoted(l)),np=n(l=>!priced(l)&&quoted(l)),part=ok&&ok<use.length&&e('rfqs')&&X(`پیشنهاد فقط با ${fa(ok)} قطعه آماده`,'quote');
 const byPrice=owns=>flag('cost')&&e('lines')&&X('انتخاب تأمین‌کننده و قیمت فروش','priceall');
 if(ns)return mk('purchase','inquiries',`قیمت ${fa(ns)} قطعه را از تأمین‌کننده بگیرید${ok||wt||np?`؛ ${fa(use.length-ns)} قطعه دیگر جلوتر است`:''}.`,[e('inquiries')&&X('گرفتن قیمت از تأمین‌کننده','bulkinq'),part,np&&byPrice()],red);
 if(wt)return mk('purchase','inquiries',`${fa(wt)} قطعه منتظر قیمت تأمین‌کننده است؛ هر قیمتی رسید وارد کنید.`,[e('inquiries')&&X('وارد کردن قیمت تأمین‌کنندگان','answer'),part,np&&byPrice()],red);
 if(np){const w=(USERS[r.owner]?.flags||{}).cost||admR(USERS[r.owner]?.role)?'sales':'manager';return mk(w,'lines',`قیمت تأمین‌کننده برای ${fa(np)} قطعه رسیده است؛ تأمین‌کننده و قیمت فروش را مشخص کنید.`,[byPrice(),part,e('lines')&&X('قیمت فروش را خودم وارد می‌کنم','gridp')],{...red,fl:'cost'})}
 const T=timeOK(r),lf=timeLeft(r);return mk('sales','rfqs',`${ok===1?'قطعه':`هر ${fa(ok)} قطعه`} قیمت فروش دارد. ${T?'':`زمان تحویل را ${r.commit&&r.commit.stale?'دوباره ':''}بررسی کنید${lf.length&&!r.commit.stale?` (مانده: ${lf.map(x=>x[1]).join('، ')})`:''} و `}پیشنهاد را برای مشتری بسازید.`,[!T&&canTime()&&X('بررسی زمان تحویل','commit'),e('rfqs')&&X('ساخت پیشنهاد','quote')],red)}

/* ================= order: several units may have something to do at the same time ================= */
function stepsO(o){const e=c=>can(c,2),out=[],ls=linesOf(o.id),n=f=>ls.filter(f).length,t=today(),oc=oCur(o),add=(...a)=>out.push(mk(...a));
 const pay=(l,amt,s)=>e('payments')&&N(l,'payments',{order:o.id,currency:oc,amount:amt||'',schedule:s||''});
 const wait=pick('pays',o.id).filter(payWait);
 if(wait.length)add('finance','payments',`${fa(wait.length)} دریافت ثبت شده و منتظر تأیید مالی است.`,[wait.length===1&&flag('confirm')?[`تأیید ${money(wait[0].amount)} ${esc(wait[0].currency||oc)}`,`data-ok="payments:${wait[0].id}"`]:X('دیدن و تأیید','gopay')],{fl:'confirm',tone:'y',due:wait.map(p=>p.date).sort()[0]});
 if(o.stage===CANC){const p=orderPaid(o);if(p>EPS)add('finance','payments',`سفارش لغو شده ولی ${money(p)} ${oc} از مشتری نزد شماست؛ برگشت وجه را ثبت کنید.`,[e('payments')&&X('ثبت برگشت وجه','refund')],{tone:'r'});return out}
 const S=pick('sch',o.id).filter(s=>!s.cancelled);
 if(!S.length&&orderTotal(o)>EPS&&orderDue(o)>EPS)add('finance','schedules','مشخص کنید مشتری در چند مرحله و چه تاریخ‌هایی پرداخت می‌کند.',[e('schedules')&&settlePlan(o.settlement)?X('ساخت خودکار از نحوه تسویه','autosched'):e('schedules')&&N('+ مرحله پرداخت','schedules',{order:o.id,seq:1})]);
 const free=!!o.release||o.legacy;
 if(!free){const crN=creditOf(o.customer)?.over?' بدهی این مشتری از سقف اعتبارش بیشتر است.':'',need=advNeed(o),got=orderPaid(o),first=S.filter(s=>schedDue(s)>EPS).sort((a,b)=>num(a.seq)-num(b.seq))[0],chq=pick('pays',o.id).find(p=>p.status==='در انتظار وصول چک');
  if(got+EPS<need)add('finance','payments',chq?`چک پیش‌پرداخت در انتظار وصول است${chq.chequeDue?` (سررسید ${jd(chq.chequeDue)})`:''}.`:`مشتری باید ${money(need-got)} ${oc} پیش‌پرداخت بدهد. وقتی رسید، ثبت کنید.`,[chq&&e('payments')?['چک وصول شد',`data-open="payments:${chq.id}"`]:pay('ثبت دریافت',need-got,first&&first.id),flag('release')&&X('آزادسازی خرید بدون پیش‌پرداخت','release')],{due:first&&first.due,tone:redIf(first&&first.due)});
  else add('finance','orders',need>EPS?`پیش‌پرداخت کامل رسیده است. خرید این سفارش را آزاد کنید.${crN}`:`این سفارش پیش‌پرداخت ندارد؛ خرید را بررسی و آزاد کنید.${crN}`,[flag('release')&&X('بررسی و آزادسازی خرید','release')],{fl:'release',m:'',due:o.date})}
 const nb=n(l=>toBuy(l)>EPS);
 if(free&&nb){const s=[...new Set(ls.filter(l=>toBuy(l)>EPS).map(l=>{const i=l.inq&&get('inquiries',l.inq);return i?supName(i.supplier):''}))].filter(Boolean),bad=pick('buys',o.id).some(p=>p.status===ARR&&goodQ(p)<num(p.qty));add('purchase','purchases',`${fa(nb)} قطعه را${s.length&&s.length<3?` از ${s.map(x=>`«${x}»`).join(' و ')}`:' از تأمین‌کننده'} بخرید${bad?' (کسری یا معیوبی خرید قبلی هم حساب شده)':''}.`,[e('purchases')&&X('ثبت خرید','buy')],{due:o.release&&isoOf(o.release.at)})}
 const way=pick('buys',o.id).filter(p=>buyOn(p)&&p.status!==ARR);
 if(way.length){const d=way.map(p=>p.due||'').filter(Boolean).sort()[0]||'',l=way.filter(p=>p.due&&p.due<t).length;add('purchase','purchases',`${fa(way.length)} خرید در راه است${l?` و ${fa(l)} مورد دیر کرده`:''}. وقتی کالا رسید، تعداد سالم را ثبت کنید.`,[e('purchases')&&X('ثبت رسیدن کالا','arrive')],{due:d,tone:redIf(d)})}
 const rw=pick('dlv',o.id).filter(retWait),rt=rw.find(d=>!d.techOk),rf=rw.find(d=>d.techOk);
 if(rt)add('purchase','','کالای مرجوعی منتظر تأیید فنی است؛ کالا را ببینید و نتیجه را بنویسید.',[flag('qc')&&['بررسی فنی مرجوعی',`data-ret="${rt.id}"`]],{fl:'qc',tone:'y',due:rt.date});
 if(rf)add('finance','','مرجوعی تأیید فنی شده است و تأیید مالی می‌خواهد.',[flag('confirm')&&['بررسی مالی مرجوعی',`data-ret="${rf.id}"`]],{fl:'confirm',tone:'y',due:rf.date});
 const nd=n(l=>canDeliver(l)>EPS),ret=ls.some(l=>retQty(l)>0&&toDeliver(l)>EPS);
 if(ret)add('sales','deliveries','کالای برگشتی دارید: جایگزین بدهید یا اگر مشتری دیگر نمی‌خواهد، آن تعداد را لغو کنید.',[e('deliveries')&&X('ثبت تحویل جایگزین','deliver'),e('lines')&&X('لغو این تعداد','offdlg')],{tone:'y'});
 else if(nd)add('sales','deliveries',`کالا آماده است؛ ${fa(nd)} قطعه را به مشتری تحویل دهید و ثبت کنید.`,[e('deliveries')&&X('ثبت تحویل به مشتری','deliver')]);
 timeStep(o,add);
 /* the person who follows the money hears about it three days before and until it is paid or a later follow-up is set */
 if(!(o.follow&&o.follow>t))for(const who of new Set(S.map(collWho))){const s=S.filter(s=>collWho(s)===who&&s.due&&s.due<=addDays(t,3)&&schedDue(s)>EPS&&orderWait(o)+orderChq(o)+EPS<schedDue(s)).sort((a,b)=>a.due<b.due?-1:1)[0];if(s&&persona(USERS[who])!=='finance')add('sales','',`پول «${s.title}» را از مشتری پیگیری کنید: ${money(schedDue(s))} ${oc}${s.due<t?'، سررسیدش گذشته است':'، سررسیدش نزدیک است'}.`,[e('orders')?X('ثبت پیگیری','follow'):e('activities')&&N('ثبت تماس','activities',{rel:'orders',relId:o.id,type:'تماس تلفنی'})],{own:who,due:s.due,tone:redIf(s.due)})}
 const lateIn=S.filter(s=>s.due&&s.due<t&&schedDue(s)>EPS&&free).sort((a,b)=>a.due<b.due?-1:1)[0];
 if(lateIn)add('finance','payments',`سررسید «${lateIn.title}» گذشته است: ${money(schedDue(lateIn))} ${oc}.`,[pay('ثبت دریافت',schedDue(lateIn),lateIn.id)],{due:lateIn.due,tone:'r'});
 else if(o.stage===DONE&&orderDue(o)>EPS){const s=S.filter(s=>schedDue(s)>EPS).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1)[0];add('finance','payments',`${money(orderDue(o))} ${oc} از پول این سفارش مانده است.`,[pay('ثبت دریافت',orderDue(o),s&&s.id)],{due:s&&s.due,tone:'y'})}
 if(flag('cost')){const due=pick('spO',o.id).filter(s=>s.status===PLAN&&s.due&&s.due<=addDays(t,3)).sort((a,b)=>a.due<b.due?-1:1)[0];if(due)add('finance','supppays',`موعد پرداخت ${money(due.amount)} ${due.currency||''} به ${supName(due.supplier)}.`,[['ثبت پرداخت',`data-open="supppays:${due.id}"`]],{due:due.due,tone:redIf(due.due)});
  const w=pick('spO',o.id).filter(s=>s.status===PAID&&!s.ok);if(w.length)add('finance','supppays',`${fa(w.length)} پرداخت به تأمین‌کننده منتظر تأیید مالی است.`,[['دیدن',`data-open="supppays:${w[0].id}"`]],{fl:'confirm',tone:'y'})}
 if(o.official&&!o.invoiceNo&&ls.some(l=>delivered(l)>0))add('finance','payments','فاکتور رسمی این سفارش را صادر و شماره‌اش را ثبت کنید.',[(e('payments')||e('orders'))&&X('ثبت شماره فاکتور','invno')]);
 if(o.stage===DONE&&!o.costsDone&&!nb&&!way.length&&flag('cost'))add('purchase','purchases','اگر همه هزینه‌های این سفارش (حمل، گمرک، کارمزد) ثبت شده، آن را ببندید تا سود واقعی معلوم شود.',[e('purchases')&&X('بستن هزینه‌ها','costs')]);
 return out}
/* the first step that is mine, otherwise the first one open */
function nextStep(r){if(isRfq(r))return stepR(r);const a=stepsO(r);return a.find(x=>isMine(x,r.owner))||a[0]||(r.stage===DONE?mk('','','این سفارش تحویل و تسویه شده است.',[],{tone:'g'}):mk('customer','orders','منتظر مرحله بعد.'))}
function stepBox(r){const a=isRfq(r)?[stepR(r)]:stepsO(r);if(!a.length)a.push(nextStep(r));const M=x=>!x.w||isMine(x,r.owner)||x.w==='customer'&&can(isRfq(r)?'rfqs':'orders',2);
 return a.sort((x,y)=>M(y)-M(x)).map((x,i)=>{const mine=M(x),wt=x.own?uname(x.own):whoTxt(x.w,r.owner),lb=x.tone==='g'||x.tone==='x'?'پایان کار':x.w==='customer'?'منتظر مشتری':mine?(i?'این هم با شماست':'قدم بعدی شما'):`نوبت ${wt}`,acts=x.a;return`<div class="next ${x.tone==='x'?'':x.tone} ${mine?'':'oth'}"><div><span>${esc(lb)}${x.due?` · موعد ${jd(x.due)}`:''}</span><p>${esc(x.t)}</p></div>${acts.length?`<div class="flow">${acts.map(([l,at],k)=>`<button type="button" class="btn ${k||!mine?'':'p'}" ${at}>${esc(l)}</button>`).join('')}</div>`:''}</div>`}).join('')}
/* lead: call, then a request, a follow-up date or a rejection */
function leadBox(r){const e=can('leads',2);if(r.status==='تبدیل‌شده'){const o=all('rfqs').find(o=>o.lead===r.id);return`<div class="next g"><div><span>پایان کار</span><p>این سرنخ به مشتری تبدیل شده است.</p></div>${o?`<div class="flow"><button type="button" class="btn p" data-open="rfqs:${o.id}">رفتن به درخواست ${esc(fa(o.number))}</button></div>`:''}</div>`}
 if(r.status==='رد شده')return`<div class="next"><div><span>پایان کار</span><p>این سرنخ رد شده است${r.lostReason?` (${esc(whyTxt(r.lostReason,r.lostNote))})`:''}.</p></div></div>`;
 return`<div class="next ${redIf(r.follow)}"><div><span>قدم بعدی${r.follow?` · موعد ${jd(r.follow)}`:''}</span><p>${r.follow&&r.follow>today()?'منتظر زمان پیگیری بعدی.':'با مشتری تماس بگیرید. اگر قطعه می‌خواهد، درخواست قیمت بسازید.'}</p></div>${e?`<div class="flow">${can('rfqs',2)?'<button type="button" class="btn p" data-x="convert">ساخت درخواست قیمت</button>':''}<button type="button" class="btn" data-x="follow">ثبت پیگیری</button><button type="button" class="btn" data-x="lost">نمی‌خواهد</button></div>`:''}</div>`}

/* ================= today's work ================= */
let TD=null;
function todoGroups(){if(TD&&TD.ix===ix()&&TD.day===today()&&TD.me===me)return TD.g;const t=today(),g=[];const add=(ti,tone,rows,why)=>{if(rows.length)g.push({ti,tone,rows,why})};const row=(c,r,a,b,d)=>({k:c+':'+r.id,a,b,d}),on=o=>`${o.number||''} — ${custOf(o)}`;const R=V('rfqs').filter(open_),O=V('orders').filter(isSale);
 add('وظایف موعد رسیده','r',V('activities').filter(a=>a.type==='وظیفه'&&!a.done&&a.due&&a.due<=t).map(a=>row('activities',a,a.subject,uname(a.owner),a.due)));
 if(isCeo())add('منتظر تأیید شما','r',asksWait().map(a=>({k:'ask:'+a.id,a:askT(a),b:'درخواست‌کننده: '+uname(a.by),d:isoOf(a.at)})));
 add('نارضایتی‌های باز مشتریان','r',V('activities').filter(compOpen).map(a=>row('activities',a,a.subject,`مسئول رسیدگی: ${uname(a.owner)}`,a.due||a.date)));
 add('سقف اعتبار منتظر تأیید مالی','y',['accounts','contacts'].flatMap(c=>V(c).filter(r=>r.creditNew).map(r=>row(c,r,E[c].name(r),`پیشنهاد ${uname(r.creditNew.by)}: ${money(r.creditNew.v)} ${r.creditNew.cur}`,isoOf(r.creditNew.at)))));
 add('مرجوعی‌های منتظر تأیید','y',V('deliveries').filter(retWait).map(d=>row('deliveries',d,on(orderOf(d)||{}),`«${nm('lines',d.line)}» — ${fa(num(d.qty))} عدد، ${retSt(d)}`,d.date)));
 add('درخواست‌های عقب‌افتاده','r',R.filter(r=>r.stage!==SENT&&rfqLate(r)).map(r=>row('rfqs',r,on(r),stL(r.stage)+' · '+uname(r.owner),rfqDue(r))),'مهلت جواب یا پیگیری گذشته است');
 add('پیشنهادهای منقضی بدون جواب','r',R.filter(r=>r.stage===SENT&&quoteLate(sentQ(r.id))).map(r=>row('rfqs',r,on(r),`${money(rfqNet(r))} ${oCur(r)}`,quoteExp(sentQ(r.id)))));
 add('منتظر اجازه مدیر','y',V('rfqs').filter(NV.rfqs.ok[1]).map(r=>row('rfqs',r,on(r),uname(r.owner),lastQ(r.id).date)));
 add('پیگیری‌های امروز','y',[...R.filter(r=>r.stage===SENT&&!quoteLate(sentQ(r.id))&&r.follow&&r.follow<=t).map(r=>row('rfqs',r,on(r),stL(r.stage),r.follow)),...O.filter(o=>o.follow&&o.follow<=t).map(o=>row('orders',o,on(o),stL(o.stage),o.follow)),...V('leads').filter(l=>leadOpen(l)&&l.follow&&l.follow<=t).map(l=>row('leads',l,l.subject||pname(l),pname(l),l.follow))]);
 add('سرنخ‌های بی‌پیگیری','y',V('leads').filter(l=>leadOpen(l)&&!l.follow&&[...pick('rel',l.id).map(a=>a.date||''),isoOf(l.createdAt)].sort().pop()<addDays(t,-3)).map(l=>row('leads',l,l.subject||pname(l),pname(l),isoOf(l.createdAt))),'بیش از ۳ روز از آخرین تماس گذشته است');
 add('استعلام‌های بی‌پاسخ','y',V('inquiries').filter(i=>i.status==='ارسال‌شده'&&!hasPrice(i)&&i.date&&i.date<addDays(t,-3)&&open_(lineOrder(get('lines',i.line))||{})).map(i=>row('inquiries',i,nm('lines',i.line),supName(i.supplier),i.date)),'بیش از ۳ روز از ارسال گذشته است');
 add('سررسیدهای گذشته','r',V('schedules').filter(NV.schedules.late[1]).map(s=>row('schedules',s,on(orderOf(s)||{}),`${s.title}: ${money(schedDue(s))} ${curOf('schedules',s)}`,s.due)));
 add('دریافت‌های منتظر تأیید مالی','y',V('payments').filter(payWait).map(p=>row('payments',p,on(orderOf(p)||{}),`${money(p.amount)} ${p.currency||''}`,p.date)));
 add('سفارش‌های منتظر آزادسازی خرید','y',O.filter(o=>o.stage===CONF&&!o.release&&orderPaid(o)+EPS>=advNeed(o)).map(o=>row('orders',o,on(o),'پیش‌پرداخت کامل است',o.date)));
 add('چک‌ها','y',V('payments').filter(p=>p.status==='چک برگشتی'||(p.status==='در انتظار وصول چک'&&p.chequeDue&&p.chequeDue<=addDays(t,7))).map(p=>row('payments',p,on(orderOf(p)||{}),`${p.status}: ${money(p.amount)} ${p.currency||''}`,p.chequeDue)),'برگشتی یا سررسید تا ۷ روز آینده');
 add('پرداخت به تأمین‌کننده','r',V('supppays').filter(s=>s.status===PLAN&&s.due&&s.due<=addDays(t,3)).map(s=>row('supppays',s,supName(s.supplier),`${money(s.amount)} ${s.currency||''} — سفارش ${caseNo(s.order)}`,s.due)),'موعد تا ۳ روز آینده');
 add('تحویل‌های دیرتر از تعهد به مشتری','r',O.filter(lateOf).map(o=>row('orders',o,on(o),{over:'تاریخ تعهد گذشته است',done:'دیر تحویل شد؛ علت ثبت نشده',risk:'کالا بعد از تاریخ تعهد می‌رسد'}[lateOf(o).k],dueOf(o))));
 add('خریدهای دیرکرده','r',V('purchases').filter(NV.purchases.late[1]).map(p=>row('purchases',p,nm('lines',p.line),`${supName(p.supplier)} — ${p.status}`,p.due)));
 add('کالای رسیده و تحویل‌نشده','y',O.filter(o=>linesOf(o.id).some(l=>canDeliver(l)>EPS)).map(o=>row('orders',o,on(o),`${fa(linesOf(o.id).filter(l=>canDeliver(l)>EPS).length)} قطعه آماده تحویل`,'')));
 add('شماره حساب تأمین‌کننده منتظر بررسی','r',flag('confirm')?V('suppliers').filter(s=>s.bankNew).map(s=>row('suppliers',s,s.name,'ثبت‌کننده: '+uname(s.bankNew.by),isoOf(s.bankNew.at))):[]);
 add('بدون نرخ تبدیل','r',[...V('payments').filter(p=>paidOK(p)&&noRate(p)).map(p=>row('payments',p,p.number||'دریافت',caseNo(p.order),p.date)),...(flag('cost')?V('purchases').filter(p=>buyOn(p)&&noRate(p)).map(p=>row('purchases',p,p.number||'خرید',caseNo(p.order),p.date)):[])]);
 TD={ix:ix(),day:t,me,g};return g}
const todoCount=()=>sum(todoGroups(),x=>x.rows.length);
/* one ordered list of what this person has to do now */
let MW=null;
function myWork(){if(MW&&MW.ix===ix()&&MW.day===today()&&MW.me===me&&MW.us===USERS)return MW.r;const t=today(),mine=[],wait=[];const add=(k,a,b,s,d,tone='')=>mine.push({k,a,b,s,d,tone});
 V('activities').filter(a=>a.owner===me&&isTask(a)&&!a.done&&(!a.due||a.due<=t||compOpen(a))).forEach(a=>add('activities:'+a.id,a.subject,compOpen(a)?'به این نارضایتی رسیدگی کنید و نتیجه نهایی را بنویسید.':'این وظیفه را انجام دهید و تیک بزنید.',a.rel?nm(a.rel,a.relId):'وظیفه',a.due,redIf(a.due)));
 const each=(c,r)=>{const all_=c==='rfqs'?[stepR(r)]:stepsO(r),my=all_.filter(x=>isMine(x,r.owner)),cu=custOf(r),k=c+':'+r.id;if(my.length){const x=my.find(x=>x.tone==='r')||my[0];add(k,cu,x.t,r.number,x.due,x.tone==='r'?'r':'')}else if(r.follow&&r.follow<=t&&r.owner===me)add(k,cu,'امروز باید با مشتری پیگیری کنید.',r.number,r.follow,redIf(r.follow));else if(all_[0]&&all_[0].w&&r.owner===me)wait.push({k,a:cu,b:all_[0].t,s:r.number,w:all_[0].own?uname(all_[0].own):whoTxt(all_[0].w,r.owner)})};
 V('rfqs').filter(open_).forEach(r=>each('rfqs',r));V('orders').forEach(o=>each('orders',o));
 V('leads').filter(l=>(leadOpen(l)||!l.status)&&l.owner===me&&can('leads',2)&&(!l.follow||l.follow<=t)).forEach(l=>add('leads:'+l.id,pname(l)||l.subject,l.follow?'امروز باید دوباره تماس بگیرید.':'تماس بگیرید و ببینید چه می‌خواهد.',l.subject,l.follow||isoOf(l.createdAt),redIf(l.follow)));
 if(flag('confirm'))V('suppliers').filter(s=>s.bankNew&&s.bankNew.by!==me).forEach(s=>add('suppliers:'+s.id,s.name,'شماره حساب تازه این تأمین‌کننده را از راه دیگری بررسی و تأیید کنید.','حساب بانکی',isoOf(s.bankNew.at),'r'));
 if(flag('confirm'))for(const c of['accounts','contacts'])V(c).filter(r=>r.creditNew&&r.creditNew.by!==me).forEach(r=>add(c+':'+r.id,E[c].name(r),`سقف اعتبار پیشنهادی ${money(r.creditNew.v)} ${r.creditNew.cur} را بررسی و تأیید یا رد کنید.`,'سقف اعتبار',isoOf(r.creditNew.at)));
 if(flag('confirm')&&persona()==='finance')V('rates').filter(r=>!r.ok).slice(0,5).forEach(r=>add('rates:'+r.id,E.rates.name(r),`نرخ ${fmtN(r.rate)} (${r.source}) منتظر تأیید مالی است.`,'نرخ ارز',r.date));
 if(persona()==='purchase')V('inquiries').filter(i=>i.status==='ارسال‌شده'&&!hasPrice(i)&&i.date&&i.date<addDays(t,-3)).forEach(i=>{const o=lineOrder(get('lines',i.line));if(o&&open_(o)&&!mine.some(m=>m.k==='rfqs:'+o.id))add('inquiries:'+i.id,supName(i.supplier),`هنوز قیمت ${nm('lines',i.line)} را نداده؛ پیگیری کنید.`,caseNo(o.id),i.date,'r')});
 if(['purchase','finance'].includes(persona())&&canTime())timeAsk(persona()).forEach(([c,r,k])=>{if(!mine.some(m=>m.k===c+':'+r.id))add(c+':'+r.id,custOf(r),`برای قطعی شدن زمان تحویل، بررسی کنید: ${k.join('، ')}.`,r.number,c==='rfqs'?rfqDue(r):'')});
 mine.sort((a,b)=>(b.tone==='r')-(a.tone==='r')||((a.d||'9')<(b.d||'9')?-1:1));MW={ix:ix(),day:t,me,us:USERS,r:{mine,wait}};return MW.r}
const wkRow=r=>`<button type="button" class="wk ${r.tone||''}" data-open="${esc(r.k)}"><span class="wt"><b>${esc(fa(r.a||'—'))}</b><small><bdi>${esc(fa(r.s||''))}</bdi>${r.d?` · ${jd(r.d)}`:''}</small></span><span class="wb">${esc(fa(r.b))}</span><span class="wg">${r.w?tag('x','منتظر '+r.w):'باز کردن ‹'}</span></button>`;
const PATH=[['سرنخ و تماس','sales'],['درخواست و لیست قطعه‌ها','sales'],['قیمت از تأمین‌کننده','purchase'],['قیمت فروش، زمان تحویل و پیشنهاد','sales'],['قبول مشتری و سفارش','sales'],['پیش‌پرداخت و آزادسازی خرید','finance'],['خرید و رسیدن کالا','purchase'],['تحویل و تسویه','sales']];
const pathHTML=p=>`<details class="card how"><summary>مسیر یک درخواست تا تسویه و اینکه هر مرحله با کیست</summary><ol>${PATH.map(([t,w])=>`<li class="${w===p?'me':''}"><b>${t}</b><small>${w===p?'شما':'واحد '+WHO[w]}</small></li>`).join('')}</ol></details>`;
/* amounts of several currencies are never added together */
const multi=(rows,cur,f)=>{const g=groupSum(rows,cur,f,9).filter(x=>x[1]>EPS);return g.length?g.map(x=>`<span class="ln">${mc(x[1],x[0])}</span>`).join(''):fa(0)};
function workPage(){const p=persona(),{mine,wait}=myWork(),t=today(),[y,m]=g2j(...parts(t)),ms=jStart(y,m);const B={sales:[['rfqs','+ درخواست قیمت','p'],['leads','+ سرنخ','']],purchase:[['suppliers','+ تأمین‌کننده',''],['rates','+ نرخ ارز','']],finance:[['payments','+ ثبت دریافت','p'],['rates','+ نرخ ارز','']]}[p].filter(([c])=>can(c,2));
 const K=p==='sales'?[kpi('درخواست‌های باز',fa(nvN('rfqs','open')),'','','#rfqs/open'),kpi('منتظر جواب مشتری',fa(nvN('rfqs','sent')),'','','#rfqs/sent'),kpi('سفارش قطعی این ماه',multi(V('orders').filter(o=>isSale(o)&&o.date>=ms),oCur,orderNet),'','','#orders/month')]
  :p==='purchase'?[kpi('استعلام بی‌پاسخ',fa(nvN('inquiries','wait')),'','','#inquiries/wait'),kpi('خرید در راه',fa(nvN('purchases','way')),'','','#purchases/way'),kpi('خرید دیرکرده',fa(nvN('purchases','late')),'','','#purchases/late')]
  :[kpi('دریافت منتظر تأیید',fa(nvN('payments','ok')),'','','#payments/ok'),kpi('سررسید گذشته',fa(nvN('schedules','late')),'','','#schedules/late'),kpi('پرداخت‌های تسویه‌نشده به تأمین‌کننده',fa(nvN('supppays','due')),'','','#supppays/due')];
 return`<div class="hello"><div><h2>سلام ${esc(ME.name.split(' ')[0])}</h2><p>${mine.length?`${fa(mine.length)} کار منتظر شماست. از بالای فهرست شروع کنید.`:'الان کاری منتظر شما نیست.'}</p></div><div class="flow">${B.map(([c,l,k])=>`<button type="button" class="btn ${k}" data-new="${c}">${l}</button>`).join('')}</div></div>
 ${mine.length?`<section class="card tight wks">${mine.slice(0,40).map(wkRow).join('')}${mine.length>40?`<p class="note">و ${fa(mine.length-40)} کار دیگر؛ با انجام این‌ها نمایش داده می‌شود.</p>`:''}</section>`:''}
 ${p==='sales'&&wait.length?`<h3 class="sech">پرونده‌های شما که دست دیگران است</h3><section class="card tight wks dim">${wait.slice(0,15).map(wkRow).join('')}</section>`:''}
 <h3 class="sech">خلاصه</h3><div class="kpis">${K.join('')}</div>${pathHTML(p)}`}
function todoPage(){const g=todoGroups();if(!g.length)return`<div class="card empty blank">${lotus()}<p>همه کارها انجام شده است.</p></div>`;return`<div class="tdg">${g.map(x=>`<section class="card"><div class="ct"><b>${esc(x.ti)}</b><span class="tag ${x.tone}">${fa(x.rows.length)}</span></div>${x.why?`<p class="note" style="margin:-8px 0 8px">${esc(x.why)}</p>`:''}${x.rows.sort((a,b)=>(a.d||'9')<(b.d||'9')?-1:1).slice(0,30).map(r=>`<button type="button" class="hitrow" data-open="${esc(r.k)}"><b>${esc(fa(r.a))}</b><span>${esc(fa(r.b))}</span><time>${r.d?jd(r.d):''}</time></button>`).join('')}${x.rows.length>30?`<p class="note">و ${fa(x.rows.length-30)} مورد دیگر</p>`:''}</section>`).join('')}</div>`}
