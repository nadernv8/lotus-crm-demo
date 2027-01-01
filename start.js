/* Lotus OS: what each button does, search, keyboard, and opening the program */
'use strict';
const back_=(c,id,set)=>({l:'بازگردانی',fn:()=>patch(c,id,set).catch(e=>toast(errText(e),'e'))});
const X_={
 rback:()=>rBack(),incok:()=>rBack(),follow:()=>followDlg(),inc:()=>incDlg(),pause:()=>pauseDlg(),rlost:()=>rLostDlg(),
 grid:()=>openGrid(drawerRef.id),gridp:()=>openGrid(drawerRef.id,1),bulkinq:()=>bulkInq(),answer:()=>answerDlg(),priceall:()=>priceAllDlg(),
 async picksrc(){const i=curRec();await chooseSrc([[i.line,i.id]]);toast(`${supName(i.supplier)} برای این قطعه انتخاب شد`)},
 quote:()=>quoteDlg(),quoteok:()=>quoteOkDlg(),qpdf:()=>printQuote(),qxls:()=>excelQuote(),sent:()=>sentDlg(),accept:()=>acceptDlg(),commit:()=>commitDlg(),delay:()=>delayDlg(),
 gopay:()=>goTab('پول'),refund(){const o=curRec();openForm('payments',null,{order:o.id,currency:oCur(o),kind:REFUND,amount:orderPaid(o),status:PAID})},
 autosched:()=>makeSchedule(curRec()),release:()=>releaseDlg(),
 unrelease(){const id=drawerRef.id;whyDlg('برداشتن آزادسازی خرید','برداشتن',why=>act('release',{order:id,undo:true,why}),'آزادسازی خرید برداشته شد','تا آزادسازی دوباره، برای این سفارش خرید ثبت نمی‌شود.')},
 buy:()=>buyDlg(),arrive:()=>arriveDlg(),arrive1:()=>arriveDlg(1),deliver:()=>deliverDlg(),return:()=>returnDlg(),offdlg:()=>offDlg(),invno:()=>invDlg(),
 costs(){const id=drawerRef.id;ask('همه هزینه‌های این سفارش ثبت شده است؟','بستن هزینه‌ها',async()=>{await act('costs',{order:id});closeForm();toast('هزینه‌ها بسته شد؛ از این به بعد سود این سفارش «واقعی» است')},'<p>قبل از بستن مطمئن شوید قیمت خرید، حمل، کارمزد، گمرک و بقیه هزینه‌ها وارد شده است.</p>')},
 uncosts(){const id=drawerRef.id;whyDlg('باز کردن هزینه‌های سفارش','باز کردن',why=>act('costs',{order:id,undo:true,why}),'هزینه‌ها باز شد؛ سود دوباره «موقت» است')},
 cancelorder:()=>cancelDlg(),reopen:()=>reopenOrder(),convert:()=>convertLead(),lost:()=>lostDlg(),linkpeople:()=>linkPeople(),
 async deact(){const{c,id}=drawerRef,o=get(c,id).status||'';await patch(c,id,{status:'غیرفعال'});toast('غیرفعال شد','',back_(c,id,{status:o}))},
 bankok:()=>bankDlg(false),bankno:()=>bankDlg(true),
 async chqok(){const p=curRec();if(noRate(p)){openForm('payments',p);toast('اول نرخ تبدیل را وارد کنید','e');return}await patch('payments',p.id,{status:PAID,clearDate:today()});toast('چک وصول شد؛ حالا واحد مالی تأییدش می‌کند','',back_('payments',p.id,{status:p.status,clearDate:p.clearDate||''}))},
 async chqback(){const p=curRec();await patch('payments',p.id,{status:'چک برگشتی',clearDate:''});toast('چک برگشتی ثبت شد','',back_('payments',p.id,{status:p.status,clearDate:p.clearDate||''}))},
 async payin(){const p=curRec();if(noRate(p)){openForm('payments',p);toast('اول نرخ تبدیل را وارد کنید','e');return}await patch('payments',p.id,{status:PAID});toast('دریافت ثبت شد؛ حالا واحد مالی تأییدش می‌کند','',back_('payments',p.id,{status:p.status}))},
 sppaid:()=>spPaidDlg(),unok(){const{c,id}=drawerRef;whyDlg('برداشتن تأیید مالی','برداشتن تأیید',why=>act('confirm',{c,id,undo:true,why}),'تأیید مالی برداشته شد')},
 arch:()=>archDlg(),back:()=>drawerBack(),close:()=>closeDrawer(),cancel:()=>requestClose(),ok:()=>askOk(),force:()=>form&&form.c?submitForm(true):askOk(true),
 draft:()=>useDraft(),nodraft(){dropDraft();$('#draftBar')?.remove()},nav:()=>navOpen(!document.body.classList.contains('nav')),navmore(){setUI({nav:UI.nav?0:1});drawNav(route())},find:()=>openFind(),
 credit:()=>creditDlg(),credok:()=>creditOkDlg(),
 csv:()=>exportList(),csvrep:()=>exportRep(),more(){const v=S0(route());v.lim=(v.lim||100)+100;render()},
 clearf(){const v=S0(route()),nv=v.nv;v.q='';v.f={};v.nv='';v.lim=0;if(nv)location.hash='#'+route();else render();$('#q')?.focus()},
 savef(){const c=route(),s=S0(c);ask('ذخیره این فیلتر','ذخیره',async()=>{const n=must(val('sf_n'),'یک نام کوتاه بنویسید','sf_n');setF(c,[...myF(c).filter(x=>x.n!==n),{n,q:s.q,f:{...s.f},nv:s.nv}]);closeForm();$('#view')._h=null;render();toast('فیلتر ذخیره شد')},`<div class="fg">${inp('sf_n','نام فیلتر','','w1')}</div>`)},
 gridAdd:()=>gridClick({dataset:{x:'gridAdd'}}),gridSave:()=>gridSave(),gridCancel:()=>requestClose(),gridfull:()=>gridClick({dataset:{x:'gridfull'}}),
 savePi:()=>saveSetup('savePi'),savelists:()=>saveSetup('savelists'),saveterms:()=>saveSetup('saveterms'),mypw:()=>openPw(),totp:()=>totpDlg(),
 logout:()=>ask('از حساب خارج می‌شوید؟','خروج',async()=>{closeForm();await logout()})};
const busyBtn=new Set();
document.addEventListener('click',async e=>{const el=e.target;if(!el.closest||!ME)return;
 const t=el.closest('[data-x],[data-new],[data-edit],[data-editrec],[data-ok],[data-ret],[data-src],[data-srcall],[data-qpdf],[data-qxls],[data-copy],[data-spareon],[data-done],[data-tab],[data-bstage],[data-sort],[data-svf],[data-svx],[data-rmf],[data-galt],[data-gdel],[data-go],button[data-cur],[data-open]');if(!t||t.disabled)return;const d=t.dataset;
 /* one press is one action, even when the network is slow */
 if(busyBtn.has(t))return;busyBtn.add(t);
 try{
  if(d.x){const f=X_[d.x];if(f)await f(t)}
  else if(d.new){e.preventDefault();openForm(d.new,null,d.pre?JSON.parse(d.pre):{})}
  else if(d.edit)openForm(drawerRef.c,curRec());
  else if(d.editrec){const[c,id]=d.editrec.split(':');if(get(c,id))openForm(c,get(c,id))}
  else if(d.ok)okDlg(d.ok);
  else if(d.ret)retDlg(d.ret);
  else if(d.src){await chooseSrc([d.src.split(':')]);toast('تأمین‌کننده این قطعه انتخاب شد')}
  else if(d.srcall)await srcAll(d.srcall);
  else if(d.qpdf)await printQuote(d.qpdf);else if(d.qxls)await excelQuote(d.qxls);
  else if(d.copy){await copyTxt(d.copy);toast('کپی شد')}
  else if(d.spareon!==undefined){const r=[...$('#mbox').querySelectorAll('[data-spare]')].find(x=>x.hidden);if(r){r.hidden=false;r.querySelector('select,input')?.focus()}if(![...$('#mbox').querySelectorAll('[data-spare]')].some(x=>x.hidden))t.hidden=true}
  else if(d.done&&get('activities',d.done)?.type===COMPL)compDlg(d.done);
  else if(d.done){await patch('activities',d.done,{done:true});toast('انجام شد','',back_('activities',d.done,{done:false}))}
  else if(d.tab!==undefined){dTab=+d.tab;renderDrawer();$('#db').scrollTop=0}
  else if(d.bstage){const p=curRec();if(p.status!==d.bstage){await patch('purchases',p.id,{status:d.bstage});toast(`وضعیت خرید: ${d.bstage}`,'',back_('purchases',p.id,{status:p.status}))}}
  else if(d.sort!==undefined){if(t.classList.contains('sortb')){const s=S0(route()),i=+d.sort;if(s.sort===i)s.dir*=-1;else{s.sort=i;s.dir=1}render()}}
  else if(d.svf!==undefined){const c=route(),x=myF(c)[+d.svf],s=S0(c);if(x){s.q=x.q||'';s.f={...x.f};s.lim=0;const h='#'+c+(x.nv?'/'+x.nv:'');if(location.hash!==h)location.hash=h;else render()}}
  else if(d.svx!==undefined){const c=route();setF(c,myF(c).filter((x,i)=>i!==+d.svx));$('#view')._h=null;render()}
  else if(d.rmf){const[k,i]=d.rmf.split(':');form.files[k].splice(+i,1);mdirty=true;drawFiles(k)}
  else if(d.galt!==undefined||d.gdel!==undefined)gridClick(t);
  else if(d.go){const[c,id]=d.go.split(':');closeForm();openRec(c,id)}
  else if(d.cur!==undefined){RF.cur=d.cur;render()}
  else if(d.open){if(modalOpen)return;const[c,id]=d.open.split(':');openRec(c,id)}
 }catch(x){if(!(x&&x.msg))console.error(x);if(modalOpen&&$('#msg'))showErr(errText(x),x&&x.k);else toast(errText(x),'e')}finally{busyBtn.delete(t)}});
document.addEventListener('submit',e=>{if(e.target.id==='frm'){e.preventDefault();submitForm(false)}});
/* Enter in a short question confirms it */
document.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&ask.cb&&modalOpen&&t.matches&&t.matches('#mbox input:not([type=checkbox]):not([type=radio]):not([data-date]):not([data-lkq])')&&!t.closest('table')){e.preventDefault();askOk()}});

/* ================= changes inside forms and pages ================= */
document.addEventListener('change',e=>{const t=e.target,d=t.dataset||{};
 if(d.f!==undefined&&t.closest('#view')){const v=S0(route());v.f[d.f]=t.value;v.lim=0;render();return}
 if(t.id==='rfPer'){RF.per=t.value;render()}if(t.id==='rfOwner'){RF.owner=t.value;render()}if(t.id==='rfCur'){RF.cur=t.value;render()}
 if(t.id==='fileIn'){const f=t.files[0];t.value='';if(f)importFile(f);return}
 if(d.up){const k=d.up,fl=[...t.files];t.value='';uploadFiles(k,fl);return}
 if(d.g&&grid){gridInput(t);return}if(!form||!form.c)return;const c=form.c,re=k=>{form.rec={...form.rec,...readForm().out};E[c].fields.filter(f=>f.dep===k).forEach(f=>{const x=$('#f_'+f.k);if(x){x._all=null;x.innerHTML=opts(f,'',form.rec);form.rec[f.k]=''}})},set=(k,v)=>{const x=$('#f_'+k);if(x&&v!=null&&v!=='')x.value=v};
 if(t.id==='f_order'){re('order');const o=get('orders',t.value);if(o&&form.isNew&&c==='payments')set('currency',oCur(o))}
 if(t.id==='f_customer')re('customer');
 if(form.isNew&&(c==='purchases'||c==='deliveries')&&t.id==='f_line'){const l=get('lines',t.value);if(l){set('qty',fmtN(c==='purchases'?toBuy(l):Math.min(toDeliver(l),Math.max(0,inStock(l))||toDeliver(l))));if(c==='purchases'){const i=srcInq(l);if(i&&!$('#f_price')?.value){set('supplier',i.supplier);set('price',fmtN(i.price));set('currency',i.currency||'')}}}}
 if(c==='supppays'&&t.id==='f_purchase'){const p=get('purchases',t.value);if(p){set('supplier',p.supplier);set('currency',p.currency);if(!num($('#f_amount')?.value))set('amount',fmtN(Math.max(0,buyOwe(p))))}}
 if(c==='payments'){if(t.id==='f_schedule'){const s=get('schedules',t.value),a=$('#f_amount');if(s&&a&&!a.value&&$('#f_currency').value===curOf('schedules',s)&&schedDue(s)>0)a.value=fmtN(schedDue(s))}if(t.id==='f_instrument'&&isChq(t.value)&&(form.isNew||$('#f_status').value==='ثبت اولیه'))set('status','در انتظار وصول چک')}
 if(form.isNew&&t.id==='f_supplier'&&c==='inquiries')set('currency',get('suppliers',t.value)?.currency);
 if(t.id==='f_country'){Object.assign(form.rec,{country:t.value,province:'',city:'',_cityOther:false});geoRedraw(['province','city'])}
 if(t.id==='f_province'&&t.tagName==='SELECT'){Object.assign(form.rec,{province:t.value,city:'',_cityOther:false});geoRedraw(['city'])}
 if(t.id==='f_city'&&t.tagName==='SELECT'){if(t.value===OTHER){form.rec._cityOther=true;form.rec.city='';geoRedraw(['city']);$('#f_city_other')?.focus()}else{form.rec.city=t.value;form.rec._cityOther=false}}});
/* numbers get their separators while they are typed */
function liveNum(el){const raw=el.value,at=el.selectionStart??raw.length,before=en(raw.slice(0,at)).replace(/[^\d.]/g,'').length;let v=en(raw).replace(/[^\d.]/g,'');const i=v.indexOf('.');if(i>=0)v=v.slice(0,i+1)+v.slice(i+1).replace(/\./g,'');
 const dot=v.indexOf('.'),out=v===''?'':fmtN(dot<0?v:v.slice(0,dot)||'0')+(dot<0?'':fa(v.slice(dot)));el.value=out;let c=0,k=0;while(k<out.length&&c<before){if(/[\d۰-۹.]/.test(out[k]))c++;k++}try{el.setSelectionRange(k,k)}catch(e){}}
/* the closest choices come first; the one already chosen stays in the list */
function filterOpts(q){const s=document.getElementById(q.dataset.lkq);if(!s)return;if(!s._all||s._n!==s.innerHTML)s._all=[...s.options].map(o=>[o.value,o.textContent]);const cur=s.value,W=qWords(q.value),A=s._all.filter(x=>x[0]),none=(s._all.find(x=>!x[0])||['',''])[1];
 const hit=W.length?A.map(x=>{const i=fItem('',x[1],0,'c');return[x,i&&rankOf([i],W)]}).filter(x=>x[1]).sort((a,b)=>a[1].s-b[1].s).map(x=>x[0]):A;
 s.innerHTML=[['',W.length&&!hit.length?'چیزی پیدا نشد':none],...hit,...A.filter(x=>x[0]===cur&&!hit.includes(x))].map(([v,l])=>`<option value="${esc(v)}" ${v===cur?'selected':''}>${esc(l)}</option>`).join('');s._n=s.innerHTML}
document.addEventListener('input',e=>{const t=e.target,d=t.dataset||{};if(d.g&&grid&&t.tagName!=='SELECT'){gridInput(t);return}if(d.num){liveNum(t);return}if(d.lkq){filterOpts(t);return}if(t.id==='q'){const v=S0(route());v.q=t.value;v.lim=0;clearTimeout(liveNum.q);liveNum.q=setTimeout(render,180)}},true);

/* ================= keyboard ================= */
document.addEventListener('keydown',e=>{const t=e.target;if(!ME)return;
 if(e.key==='Escape'){if($('#dirtyBar')){$('#dirtyBar').remove();return}if(document.body.classList.contains('nav')){navOpen(false);return}if(modalOpen)requestClose();else if(drawerRef)drawerBack();return}
 if(e.key==='Enter'&&t.dataset&&t.dataset.lkq){e.preventDefault();if(!qWords(t.value).length)return;const s=$('#'+t.dataset.lkq),o=[...s.options].find(x=>x.value);if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));s.focus()}return}
 if(!modalOpen&&(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!t.matches('input,textarea,select')))){e.preventDefault();openFind();return}
 if(t.matches&&t.matches('#dtabs [role=tab]')&&/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)){e.preventDefault();const n=$('#dtabs').querySelectorAll('[role=tab]').length;dTab=e.key==='Home'?0:e.key==='End'?n-1:(dTab+(e.key==='ArrowLeft'?1:-1)+n)%n;renderDrawer();$('#dt'+dTab)?.focus();return}
 if((e.key==='Enter'||e.key===' ')&&t.matches&&t.matches('tr[data-open]')){e.preventDefault();t.click()}});
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('[data-dirty]');if(d){e.stopImmediatePropagation();if(d.dataset.dirty==='discard')closeForm();else $('#dirtyBar')?.remove();return}const s=e.target.closest&&e.target.closest('[data-skip]');if(s){e.preventDefault();e.stopImmediatePropagation();$('#main').focus()}},true);
window.addEventListener('beforeunload',e=>{if(isDirty()||setupDirty){e.preventDefault();e.returnValue=''}});

/* ================= search in everything this person may see ================= */
const FINDC=['rfqs','orders','accounts','contacts','leads','suppliers','lines','inquiries','purchases','supppays','deliveries','payments','schedules','activities'];
function openFind(){if(isTech())return;closeDP();modalOpen=true;form=null;grid=null;ask.cb=null;ask.live=null;mdirty=false;const b=$('#mbox');b.className='';b.innerHTML='<div class="mhead"><h3>جستجو در همه بخش‌ها</h3><button type="button" class="mx" data-x="cancel" aria-label="بستن" title="بستن">✕</button></div><input type="search" id="fq" class="big" placeholder="نام مشتری، شماره، پارت نامبر، موبایل…" aria-label="جستجو در همه بخش‌ها" autocomplete="off"><div id="fr" aria-live="polite"><p class="note">حداقل دو حرف بنویسید.</p></div>';$('#modal').classList.add('on');
 const q=$('#fq'),box=$('#fr'),ss=(c,r)=>c==='rfqs'||c==='orders'?`${custOf(r)} · ${stL(r.stage)}`:c==='lines'?`${custOf(lineOrder(r)||{})} · ${fa(caseNo(r.order))}`:c==='contacts'||c==='leads'?fa(r.mobile||''):c==='inquiries'?`${supName(r.supplier)} · ${nm('lines',r.line)}`:c==='purchases'||c==='supppays'?`${supName(r.supplier)} · ${fa(caseNo(r.order))}`:r.order?fa(caseNo(r.order)):r.city||'';q.focus();let tm=0,big='';
 /* the words are made ready while the person is still typing */
 const all_=FINDC.flatMap(c=>V(c).map(r=>[c,r]));let wi=0;(function warm(){const e=performance.now()+25;while(wi<all_.length&&performance.now()<e){findWords(...all_[wi++])}if(wi<all_.length&&document.contains(q))setTimeout(warm,8)})();
 /* what was found but is not in the two texts of the row is written under it, with its name */
 const why=(h,vis)=>{const c=fItem('',vis,1,'c'),seen=w=>hitOf(c,w)>=0||w.d&&w.n>=4&&c.c.includes(w.t),L_=new Map();for(const[w,it]of h)if(it.g&&!seen(w)&&!L_.has(it)){let v=it.v.replace(/\s+/g,' ');if(v.length>64){const p=(spots(v,w.s)[0]||[0])[0],a=Math.max(0,p-20);v=(a?'…':'')+v.slice(a,a+60)+(a+60<v.length?'…':'')}L_.set(it,`<span class="why">${esc(it.l)}: <bdi>${esc(it.k==='c'?v:fa(v))}</bdi></span>`)}return[...L_.values()].join('')};
 const draw=()=>{if(!document.contains(box))return;const W=qWords(q.value);if(W.reduce((a,w)=>a+w.n,0)<2){box.innerHTML='<p class="note">حداقل دو حرف بنویسید.</p>';paint('hits',[]);return}
  /* the part with the closest result comes first */
  const G=FINDC.map(c=>[c,findIn(c,W)]).filter(g=>g[1].length).sort((a,b)=>a[1][0][1].s-b[1][0][1].s),H=[];
  box.innerHTML=G.map(([c,m])=>`<h4>${esc(E[c].t)} <span class="tag">${fa(m.length)}</span></h4>${m.slice(0,big===c?200:6).map(([r,x])=>{const n=c==='lines'?E[c].name(r):fa(E[c].name(r)),s=ss(c,r);H.push(x.h);return`<button type="button" class="hitrow" data-go="${c}:${esc(r.id)}"><b>${esc(n)}</b><span>${esc(s)}</span>${why(x.h,n+' | '+s)}</button>`}).join('')}${m.length>6&&big!==c?`<button type="button" class="btn s lnk" data-all="${c}">${m.length>200?'نمایش ۲۰۰ مورد اول':`نمایش همه ${fa(m.length)} مورد`}</button>`:''}`).join('')||'<p class="note">چیزی پیدا نشد. بخشی از نام، شماره یا پارت نامبر را بنویسید.</p>';
  paint('hits',[...box.querySelectorAll('.hitrow')].map((e,i)=>[e,H[i]]))};
 q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{big='';draw()},120)});
 box.addEventListener('click',e=>{const t=e.target.closest('[data-all]');if(!t)return;big=t.dataset.all;const g=t.previousElementSibling.dataset.go;draw();[...box.querySelectorAll('.hitrow')].find(x=>x.dataset.go===g)?.focus()})}

/* ================= around the page ================= */
function navOpen(on){document.body.classList.toggle('nav',on);const b=$('#navBtn');b.setAttribute('aria-expanded',on);if(on)$('#nav a.on, #nav a:not([hidden])')?.focus();else if(document.activeElement&&$('#side').contains(document.activeElement))b.focus()}
$('#ovn').onclick=()=>navOpen(false);$('#nav').addEventListener('click',e=>{if(e.target.closest('a'))navOpen(false)});
{const tip=$('#tip');document.addEventListener('pointermove',e=>{const m=e.target.closest&&e.target.closest('[data-tip]');if(!m){tip.hidden=true;return}tip.textContent=m.dataset.tip;tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX-w/2))+'px';tip.style.top=(e.clientY-h-14<8?e.clientY+18:e.clientY-h-14)+'px'});document.addEventListener('scroll',()=>tip.hidden=true,true)}
document.addEventListener('click',e=>{const d=$('#uchip');if(d&&d.open&&!e.target.closest('#uchip summary'))d.open=false;document.querySelectorAll('.mnu[open]').forEach(m=>{if(!e.target.closest('.mnu summary'))m.open=false})});
/* the page behind a window is inert and does not scroll; focus returns to the control that opened it */
{const up=()=>$('#top').classList.toggle('up',scrollY>6);addEventListener('scroll',up,{passive:true});up()}
{let lastM=null,lastD=null,outM=null,outD=null;const track=e=>{const t=e.target&&e.target.closest&&e.target.closest('button,a,[tabindex],input,select,textarea');if(!t||t.closest('#modal'))return;outM={el:t,k:keyOf(t)};if(!t.closest('#drawer'))outD=outM};document.addEventListener('focusin',track,true);document.addEventListener('pointerdown',track,true);
 const back=d=>{if(!d)return;const t=document.contains(d.el)?d.el:d.k&&[...document.querySelectorAll(d.k)].find(x=>x.offsetParent);if(t&&!t.closest('[inert]'))t.focus({preventScroll:true})},md=$('#modal'),dr=$('#drawer'),app=$('#app');let m0=false,d0=false;
 const sync=()=>{const m=md.classList.contains('on'),d=dr.classList.contains('on');app.inert=m||d;dr.inert=m||!d;document.body.classList.toggle('noscroll',m||d);if(d&&!d0)lastD=outD;if(m&&!m0)lastM=outM;if(!m&&m0)setTimeout(()=>{if(!md.classList.contains('on'))back(lastM)},0);else if(!d&&d0)setTimeout(()=>{if(!md.classList.contains('on'))back(lastD)},0);m0=m;d0=d};
 const mo=new MutationObserver(sync);[md,dr].forEach(x=>mo.observe(x,{attributes:true,attributeFilter:['class']}));sync();
 const tc=()=>{const m=$('#themeColor');if(m)m.content=getComputedStyle(document.body).backgroundColor};new MutationObserver(tc).observe(document.documentElement,{attributes:true,attributeFilter:['data-ui','data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>setTimeout(tc,0));setTimeout(tc,0);
 let rw=innerWidth<700;addEventListener('resize',()=>{const n=innerWidth<700;if(n!==rw){rw=n;if(!setupDirty)render()}})}
document.querySelectorAll('[data-ic]').forEach(x=>{if(!x.querySelector('svg'))x.insertAdjacentHTML('afterbegin',ic(x.dataset.ic))});

/* ================= opening ================= */
async function boot(){showAuth('wait');let s;try{s=await api('state')}catch(e){showAuth('net');return}TEST=!!s.test;VER=s.version||'';if(s.setup)showAuth('setup');else if(s.me)signIn(s.me);else showAuth('login')}
boot();
