/* Lotus OS: every number is worked out here and nowhere else */
'use strict';
const EPS=0.005,sum=(a,f)=>a.reduce((s,x)=>s+(f?f(x):x),0);
const open_=r=>![WON,LOST].includes(r.stage),caseOf=id=>get('orders',id)||get('rfqs',id);
const orderOf=r=>get('orders',r.order),lineOrder=l=>l&&caseOf(l.order);
const isRfq=r=>!!r&&!!D.rfqs[r.id];

/* ================= currencies ================= */
/* rate: when the case is in Rial or Toman one foreign unit = rate case units; otherwise one case unit = rate foreign units */
const IRR={'ریال':1,'تومان':10};
const needsRate=(pc,oc)=>pc!==oc&&!(IRR[pc]&&IRR[oc]);
const conv=(a,pc,oc,rate)=>{if(!pc||pc===oc)return a;if(IRR[pc]&&IRR[oc])return a*IRR[pc]/IRR[oc];const r=num(rate);return r>0?(IRR[oc]?a*r:a/r):0};
/* an amount that can really be paid: whole Rials and Tomans, cents for the rest */
const rnd=(v,oc)=>IRR[oc]?Math.round(v):Math.round(v*100)/100;
const byDate=(a,b)=>(a.date||'')<(b.date||'')?1:(a.date||'')>(b.date||'')?-1:(b.createdAt||0)-(a.createdAt||0);
const rateRec=(a,b)=>all('rates').filter(r=>r.cur===a&&r.to===b).sort(byDate)[0];
/* the newest recorded rate between two currencies, said the way conv() wants it */
function rateFor(pc,oc){if(!needsRate(pc,oc))return null;const f=IRR[oc]?[pc,oc]:[oc,pc];let r=rateRec(...f);if(r)return{rate:num(r.rate),rec:r};
 if(IRR[oc]){const o=oc==='ریال'?'تومان':'ریال';r=rateRec(pc,o);if(r)return{rate:num(r.rate)*IRR[o]/IRR[oc],rec:r};return null}
 r=rateRec(pc,oc);if(r&&num(r.rate)>0)return{rate:1/num(r.rate),rec:r};const x=rateRec(oc,'ریال'),y=rateRec(pc,'ریال');return x&&y&&num(y.rate)>0?{rate:num(x.rate)/num(y.rate),rec:x}:null}
const oCur=o=>(o&&o.currency)||'ریال';
const payCurs=p=>{const oc=oCur(orderOf(p));return[p.currency||oc,oc]};
const noRate=p=>needsRate(...payCurs(p))&&!(num(p.rate)>0);

/* ================= parts ================= */
const linesOf=id=>pick('lines',id);
const linesSorted=id=>[...linesOf(id)].sort((a,b)=>(num(a.pos)||1e9)-(num(b.pos)||1e9)||byAt(a,b));
/* options for one requested part share an "alt" mark; the same part number twice is simply two rows */
function lineGroups(id){const G=ix().grp;if(G.has(id))return G.get(id);const g=[],m=new Map();for(const l of linesSorted(id)){const k=l.alt||l.id;if(!m.has(k)){m.set(k,g.length);g.push([])}g[m.get(k)].push(l)}G.set(id,g);return g}
const usable=l=>![NOSTOCK,NOPRICE].includes(l.st);
/* one row per requested part: the first one that can be offered */
const activeLines=id=>lineGroups(id).map(g=>g.find(l=>usable(l)&&num(l.price)>0)||g.find(usable)||g[0]);
const qtyOn=l=>Math.max(0,num(l.qty)-num(l.off));
const lineTotal=l=>{const q=num(l.qty),n=qtyOn(l);return n*num(l.price)-(q>0?num(l.discount)*n/q:0)};
const isSubL=l=>!!l.existPN&&pnKey(l.existPN)!==pnKey(l.reqPN);
/* supplier prices. A person without the right to see costs still knows that a price has come */
const hasPrice=i=>num(i.price)>0||(i._hid||[]).includes('price');
const inqsOf=l=>pick('inqL',l.id),quotesOf=l=>inqsOf(l).filter(hasPrice),liveInq=l=>inqsOf(l).filter(i=>hasPrice(i)||i.status!=='بدون خرید');
const srcInq=l=>{const q=quotesOf(l);return q.find(i=>i.id===l.inq)||q.find(i=>i.status==='منجر به خرید')||(q.length===1?q[0]:null)};
const inqExpiry=i=>{if(i.expiry)return i.expiry;const b=i.respDate||i.date;return b&&num(i.validity)?addDays(b,num(i.validity)):''};
/* in the offer the customer has now */
const offered=l=>{const q=sentQ(l.order);return!!q&&q.status===QSENT&&(q.items||[]).some(i=>i.line===l.id)};
const lineSt=l=>l.st||(offered(l)?'پیشنهاد شد':num(l.price)>0?'قیمت‌گذاری شد':quotesOf(l).length?'قیمت رسید':liveInq(l).length?'استعلام شد':'جدید');
const dupLines=id=>{const m=new Map();for(const g of lineGroups(id)){const k=pnKey(g[0].reqPN);m.set(k,(m.get(k)||0)+1)}return[...m].filter(x=>x[0]&&x[1]>1).map(x=>x[0])};

/* ================= quotes ================= */
const quotesR=id=>[...pick('quo',id)].sort((a,b)=>num(b.ver)-num(a.ver));
const lastQ=id=>quotesR(id)[0];
/* the offer that is ready or in the customer's hands, against the parts as they are now: it never changes by itself, so people must be told */
function quoteDiff(r){const q=lastQ(r.id);if(!q||!open_(r)||![QREADY,QWAIT,QSENT].includes(q.status))return null;const ne=(a,b)=>Math.abs(num(a)-num(b))>1e-6,cs=q.est&&q.est.costs||{},ch=[],co=[];
 for(const i of q.items||[]){const l=get('lines',i.line);if(!l||!usable(l)||ne(l.price,i.price)||ne(l.qty,i.qty)||ne(l.discount,i.discount)||pnKey(l.existPN)!==pnKey(i.existPN))ch.push(i.reqPN);if(l&&num(cs[i.line])>0&&num(l.cost)>0&&Math.abs(num(l.cost)/num(cs[i.line])-1)>.001)co.push(i.reqPN)}return ch.length||co.length?{q,ch,co}:null}
const sentQ=id=>quotesR(id).find(q=>[QSENT,QYES,QPART,QNO].includes(q.status));
const quoteExp=q=>q&&q.status===QSENT?q.validTo||'':'';
const quoteLate=q=>{const x=quoteExp(q);return!!x&&x<today()};
const rfqNet=r=>{const q=lastQ(r.id);return q?num(q.net):sum(activeLines(r.id).filter(usable),lineTotal)};
/* cost, profit, margin (share of the price) and markup (share of the cost), always both */
const marg=(net,cost)=>({net,cost,v:net-cost,margin:net>0?(net-cost)/net*100:null,markup:cost>0?(net-cost)/cost*100:null});
const p1=x=>x==null||!isFinite(x)?'—':fa(String(Math.round(x*10)/10))+'٪';
function estOf(ls){ls=ls.filter(l=>usable(l)&&num(l.price)>0);if(!ls.length||!ls.every(l=>num(l.cost)>0))return null;return marg(sum(ls,lineTotal),sum(ls,l=>num(l.cost)*qtyOn(l)))}

/* ================= orders: owed and paid ================= */
const orderNet=o=>{const m=ix().tot;if(!m.has(o.id))m.set(o.id,sum(linesOf(o.id),lineTotal));return m.get(o.id)};
const vatOf=o=>o.official||num(o.vat)>0?num(o.vat):0;
/* a tax nobody has settled is unknown, never zero: there is a rate, or somebody chose «معاف» */
const taxOf=o=>vatOf(o)>0?'rate':o.vatFree?'free':'',taxTxt=o=>({rate:`با ${fa(vatOf(o))}٪ مالیات`,free:'معاف از مالیات'})[taxOf(o)]||'مالیات مشخص نشده و حساب نشده',sumT=o=>vatOf(o)>0?`جمع با ${fa(vatOf(o))}٪ مالیات`:o.vatFree?'جمع (معاف از مالیات)':'جمع بدون مالیات (مالیات مشخص نشده)';
const orderTotal=o=>rnd(orderNet(o)*(1+vatOf(o)/100),oCur(o));
/* money counts only after finance has confirmed it */
const paidOK=p=>p.status===PAID&&!!p.ok,payWait=p=>p.status===PAID&&!p.ok;
const isRefund=p=>p.kind===REFUND;
const payVal=p=>(isRefund(p)?-1:1)*conv(num(p.amount),...payCurs(p),p.rate);
const payDate=p=>p.clearDate||p.date;
const orderPaid=o=>sum(pick('pays',o.id).filter(paidOK),payVal);
const orderWait=o=>sum(pick('pays',o.id).filter(payWait),payVal);
const orderChq=o=>sum(pick('pays',o.id).filter(p=>p.status==='در انتظار وصول چک'),payVal);
const orderDue=o=>o.stage===CANC?0:Math.max(0,orderTotal(o)-orderPaid(o));
const orderStatus=o=>{const t=orderTotal(o),p=orderPaid(o);if(o.stage===CANC)return CANC;if(!t)return'بدون مبلغ';if(p<=EPS)return'پرداخت‌نشده';return p>=t-EPS?'تسویه کامل':'پرداخت ناقص'};
const isSale=o=>o.stage!==CANC;
/* what must be in before finance releases the purchase */
const advNeed=o=>sum(pick('sch',o.id).filter(s=>!s.cancelled&&['پیش‌پرداخت','قبل از سفارش'].includes(s.stageType)),schedPlanned);

/* ================= payment plan ================= */
const schedOff=s=>!!s.cancelled||orderOf(s)?.stage===CANC;
/* the stages are cut from the running total, so together they are exactly the total and no odd Rial is left over */
const schedOrd=(a,b)=>(num(a.seq)||99)-(num(b.seq)||99)||((a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:byAt(a,b));
function schedPlanned(s){if(num(s.planned))return num(s.planned);const o=orderOf(s);if(!o)return 0;const t=orderTotal(o),c=oCur(o),p=num(s.percent);if(s.cancelled)return rnd(p*t/100,c);const b=sum(pick('sch',o.id).filter(x=>!x.cancelled&&!num(x.planned)&&x.id!==s.id&&schedOrd(x,s)<0),x=>num(x.percent));return Math.round((rnd((b+p)*t/100,c)-rnd(b*t/100,c))*100)/100}
/* payments linked to a stage go there; unlinked ones and any surplus fill the stages in order */
function allocOf(oid){const A=ix().alloc;if(A.has(oid))return A.get(oid);const ss=pick('sch',oid).filter(s=>!s.cancelled).sort(schedOrd);const m=new Map(ss.map(s=>[s.id,0]));let free=0;
 pick('pays',oid).filter(paidOK).forEach(p=>{const v=payVal(p);if(m.has(p.schedule))m.set(p.schedule,m.get(p.schedule)+v);else free+=v});
 ss.forEach(s=>{const pl=schedPlanned(s),x=m.get(s.id)-pl;if(pl>0&&x>0){m.set(s.id,pl);free+=x}});
 /* a refund is taken back from the last stages first */
 if(free<0)[...ss].reverse().forEach(s=>{const t=Math.min(-free,Math.max(0,m.get(s.id)));m.set(s.id,m.get(s.id)-t);free+=t});
 ss.forEach(s=>{const t=Math.min(Math.max(0,free),Math.max(0,schedPlanned(s)-m.get(s.id)));if(t>0){m.set(s.id,m.get(s.id)+t);free-=t}});A.set(oid,m);return m}
const schedPaid=s=>allocOf(s.order).get(s.id)||0;
const schedDue=s=>Math.max(0,schedPlanned(s)-schedPaid(s));
const schedStatus=s=>{if(schedOff(s))return'لغو شده';const pl=schedPlanned(s),pd=schedPaid(s);if(pl>0&&pd>=pl-EPS)return'پرداخت کامل';if(s.due&&s.due<today())return'سررسید گذشته';if(pd>0)return'پرداخت ناقص';return'در انتظار پرداخت'};
/* stages implied by a settlement text such as «پیش‌پرداخت ۷۰٪، مانده ۳۰٪» */
const settlePlan=t=>{const n=(en(t||'').match(/\d+(?=[٪%])/g)||[]).map(Number);return n.length&&n.reduce((a,b)=>a+b,0)===100?n:null};

/* ================= purchase, arrival, delivery ================= */
const buyOn=p=>p.status!=='لغو شده';
const goodQ=p=>p.status===ARR?(p.got===undefined||p.got===''?num(p.qty):Math.max(0,num(p.got)-num(p.bad))):0;
/* goods that came short or faulty are free to be bought again */
const boughtQ=(l,not)=>sum(pick('buyL',l.id).filter(p=>buyOn(p)&&p.id!==not),p=>p.status===ARR?goodQ(p):num(p.qty));
const bought=l=>boughtQ(l),arrivedQ=l=>sum(pick('buyL',l.id).filter(buyOn),goodQ);
const isReturn=d=>d.kind===RETURN;
const sentQty=l=>sum(pick('dlvL',l.id).filter(d=>!isReturn(d)),d=>num(d.qty)),retQty=l=>sum(pick('dlvL',l.id).filter(d=>isReturn(d)&&d.ok),d=>num(d.qty));
/* a return counts only after the technical check and then finance have accepted it */
const retWait=d=>isReturn(d)&&!d.ok&&!d.retNo,retAsk=l=>sum(pick('dlvL',l.id).filter(retWait),d=>num(d.qty)),retSt=d=>d.ok?'مرجوعی تأیید شد':d.retNo?'مرجوعی رد شد':d.techOk?'منتظر تأیید مالی':'منتظر تأیید فنی';
const delivered=l=>sentQty(l)-retQty(l);
const toBuy=l=>Math.max(0,qtyOn(l)-bought(l)),toDeliver=l=>Math.max(0,qtyOn(l)-delivered(l));
const inStock=l=>Math.max(0,arrivedQ(l)-delivered(l)),canDeliver=l=>Math.min(toDeliver(l),inStock(l));
const overBuy=(g,r)=>{const l=get('lines',g('line'));return!!l&&num(g('qty'))+boughtQ(l,r&&r.id)>qtyOn(l)+EPS};
const buyAmt=p=>num(p.qty)*num(p.price);
const BPARTS=['cShip','cFee','cIns','cCust','cOther','extra'];
const buyCost=p=>buyOn(p)?conv(buyAmt(p),...payCurs(p),p.rate)+sum(BPARTS,k=>num(p[k])):0;
const orderCost=o=>sum(pick('buys',o.id),buyCost);
const costKnown=o=>linesOf(o.id).length>0&&linesOf(o.id).every(l=>toBuy(l)<EPS)&&!pick('buys',o.id).some(p=>buyOn(p)&&noRate(p));
/* the profit of an order and how much it can be trusted */
function profitOf(o){if(!flag('cost'))return null;const ls=linesOf(o.id),ret=pick('dlv',o.id).some(d=>isReturn(d)&&!d.retNo),net=orderNet(o);
 if(costKnown(o))return{...marg(net,orderCost(o)),t:o.costsDone?'واقعی':'موقت',ret};
 if(ls.length&&ls.every(l=>num(l.cost)>0))return{...marg(net,sum(ls,l=>num(l.cost)*qtyOn(l))),t:'برآوردی',ret,sure:!!(o.est&&o.est.sure)};return null}
const PROFN={'واقعی':'سود واقعی','موقت':'سود موقت (هزینه‌ها بسته نشده)','برآوردی':'سود برآوردی'};

/* ================= credit limit of a customer: what is still to be paid on all orders, in the currency of the limit ================= */
const inRial=c=>{if(IRR[c])return IRR[c];const r=all('rates').filter(r=>r.cur===c&&IRR[r.to]).sort(byDate)[0];return r?num(r.rate)*IRR[r.to]:0};
function owedBy(key,cur){let s=0;for(const o of pick('orders',key)){const v=orderDue(o),c=oCur(o);if(v<=EPS)continue;if(c===cur){s+=v;continue}const a=inRial(c),b=inRial(cur);if(!a||!b)return null;s+=v*a/b}return s}
function creditOf(key){const r=key&&get(...key.split(':')),c=r&&r.credit;if(!c||!can('payments',1))return null;const owe=owedBy(key,c.cur);return{v:num(c.v),cur:c.cur,owe,left:owe==null?null:num(c.v)-owe,over:owe!=null&&owe>num(c.v)+1}}
/* no limit on record is no credit, never an endless one: what such a customer still owes needs a reason before anything is bought */
function creditGap(key,cur,more=0){if(!key||!can('payments',1)||!get(...key.split(':')))return null;const c=creditOf(key),k=c?c.cur:cur,a=inRial(cur),b=inRial(k),owe=owedBy(key,k),sum_=owe==null||more&&(!a||!b)?null:owe+(more?more*a/b:0);return sum_==null||sum_>(c?c.v:0)+(IRR[k]?1:.01)?{none:!c,owe:sum_,v:c?c.v:0,cur:k}:null}
/* who asks the customer for this money: the chosen person, otherwise the expert of the case */
const collWho=s=>{const u=USERS[s.owner];return u&&u.active!==false?s.owner:orderOf(s)?.owner||''};

/* ================= what we owe suppliers ================= */
const spOn=s=>s.status!=='لغو شده',spDone=s=>s.status===PAID&&!!s.ok;
const spVal=(s,p)=>conv(num(s.amount),s.currency||p.currency,p.currency,s.rate);
const buySettled=p=>sum(pick('spP',p.id).filter(spDone),s=>spVal(s,p))+num(p.paid);
const buyOwe=p=>buyOn(p)?Math.max(0,buyAmt(p)-buySettled(p)):0;
const buyUnplanned=p=>buyOn(p)?Math.max(0,buyAmt(p)-num(p.paid)-sum(pick('spP',p.id).filter(spOn),s=>spVal(s,p))):0;
/* before money leaves: how much of the customer's money is in, what is still to be paid, and what a new rate does */
function riskOf(o){if(!flag('cost'))return null;const oc=oCur(o),got=orderPaid(o),ls=linesOf(o.id);let owe=0,buy=0,unk=0;
 for(const p of pick('buys',o.id))if(buyOn(p)){if(noRate(p))unk++;owe+=conv(buyOwe(p),...payCurs(p),p.rate)}
 for(const l of ls){const q=toBuy(l);if(q<EPS)continue;if(num(l.cost)>0)buy+=num(l.cost)*q;else unk++}
 const paid=sum(pick('buys',o.id).filter(buyOn),p=>conv(buySettled(p),...payCurs(p),p.rate));
 const fx=[];for(const l of ls){const c=l.costs;if(!c||!c.cur||!needsRate(c.cur,oc)||toBuy(l)<EPS)continue;const n=rateFor(c.cur,oc);if(n&&num(c.rate)>0&&Math.abs(n.rate/num(c.rate)-1)>.005&&!fx.some(x=>x.cur===c.cur))fx.push({cur:c.cur,was:num(c.rate),now:n.rate,d:n.rec.date})}
 const lift=sum(ls.filter(l=>l.costs&&toBuy(l)>EPS),l=>{const x=fx.find(x=>x.cur===l.costs.cur);return x?conv(num(l.costs.buy),l.costs.cur,oc,x.now)*toBuy(l)-conv(num(l.costs.buy),l.costs.cur,oc,x.was)*toBuy(l):0});
 const nextIn=pick('sch',o.id).filter(s=>!schedOff(s)&&schedDue(s)>EPS&&s.due).sort((a,b)=>a.due<b.due?-1:1)[0],nextOut=pick('spO',o.id).filter(s=>spOn(s)&&!spDone(s)&&s.due).sort((a,b)=>a.due<b.due?-1:1)[0];
 return{got,need:owe+buy,free:got-paid,gap:Math.max(0,owe+buy-(got-paid)),unk,fx,lift,nextIn,nextOut,adv:advNeed(o)}}

/* ================= names ================= */
const custName=v=>{if(!v)return'—';const[c,id]=v.split(':');const r=get(c,id);return r?E[c].name(r):'مشتری (بدون دسترسی)'};
const custOf=r=>!r?'—':r.masked?'مشتری محرمانه':custName(r.customer);
const custLink=r=>r&&!r.masked&&r.customer&&get(...r.customer.split(':'))?r.customer:'';
const nm=(c,id)=>{const r=id&&get(c,id);return r?E[c].name(r):'—'};
const caseNo=id=>{const r=caseOf(id);return r?r.number||'—':'—'};
const supName=id=>{const r=id&&get('suppliers',id);return r?(r.name||'بدون نام'):'—'};
const curOf=(c,r)=>{if(!r)return'';if(c==='lines'||c==='schedules')return oCur(lineOrder(r));return r.currency||''};
function custInfo(o){const id=custLink(o),r=id&&get(...id.split(':')),p=o.contact&&get('contacts',o.contact);if(!r)return{name:'',phone:'',addr:''};return{name:id.startsWith('accounts')?r.name:pname(r),phone:(p&&(p.mobile||p.phone))||r.mobile||r.phone||'',addr:[r.city,r.address].filter(Boolean).join('، ')}}
/* the step with its place among the steps */
const trk=o=>{const T=isRfq(o)?RSTEPS:OSTEPS,i=T.indexOf(o.stage);return i<0?tag(o.stage,stL(o.stage)):`<span class="stg">${esc(stL(o.stage))}<span class="trk ${i===T.length-1?'f':''}" aria-hidden="true">${T.map((x,k)=>`<i class="${k<i?'d':k===i?'c':''}"></i>`).join('')}</span></span>`};
const mc=(n,cur)=>money(n)+(cur?` <small class="cur">${esc(cur)}</small>`:'');
const fmtN=v=>{if(v===''||v==null)return'';let t=en(String(v)).replace(/[^\d.\-]/g,'');if(!t)return'';const neg=t.startsWith('-');t=t.replace(/-/g,'');let[i,d]=t.split('.');i=(i||'0').replace(/^0+(?=\d)/,'');return fa((neg?'-':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(d!==undefined?'.'+d:''))};
/* parts of a case in a few words */
const partsTxt=id=>{const g=lineGroups(id);return g.length?`<span class="ltr">${esc(g[0][0].reqPN)}</span>${g.length>1?` <small class="cur">و ${fa(g.length-1)} قطعه دیگر</small>`:''}`:'<small class="cur">بدون قطعه</small>'};
/* when something is expected, late in red */
const dueTxt=(d,on=true)=>!d?'—':on&&d<today()?`<span class="neg">${jd(d)}</span>`:jd(d);
const rfqDue=r=>r.stage===SENT||r.stage===PAUSE?r.follow||'':[r.deadline,r.follow].filter(Boolean).sort()[0]||'';
const rfqLate=r=>{const d=open_(r)&&rfqDue(r);return!!d&&d<today()};

/* formulas such as (528+50)*120% typed in a price box */
function evalExpr(src){const s=cleanExpr(src);if(!s||!/^[\d.+\-*/()%]+$/.test(s))return null;let i=0;const peek=()=>s[i];
 function atom(){if(peek()==='('){i++;const v=add();if(s[i++]!==')')throw 0;return post(v)}if(peek()==='-'){i++;return-atom()}if(peek()==='+'){i++;return atom()}const m=/^\d*\.?\d+|^\d+\.?/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return post(+m[0])}
 function post(v){while(peek()==='%'){i++;v/=100}return v}
 function mul(){let v=atom();while(peek()==='*'||peek()==='/'){const o=s[i++],r=atom();v=o==='*'?v*r:v/r}return v}
 function add(){let v=mul();while(peek()==='+'||peek()==='-'){const o=s[i++],r=mul();v=o==='+'?v+r:v-r}return v}
 try{const v=add();if(i!==s.length||!isFinite(v))return null;return Math.round(v*1e6)/1e6}catch(e){return null}}
const cleanExpr=s=>en(String(s??'')).replace(/^\s*=/,'').replace(/[×xX]/g,'*').replace(/÷/g,'/').replace(/٪/g,'%').replace(/[,٬،\s]/g,'');
const isFormula=s=>!!s&&/[+\-*/()%]/.test(cleanExpr(s).replace(/^-/,''));
