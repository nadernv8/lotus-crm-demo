/* Lotus OS: choices, the fields of each kind of record, and the lists */
'use strict';
/* ================= states (the process depends on these words, so they are fixed) ================= */
const INC='در انتظار تکمیل',INQ='استعلام قیمت',ASKP='ساخت پیش‌فاکتور',SENT='پیش‌فاکتور ارسال‌شده',WON='برد',LOST='باخت',PAUSE='متوقف موقت';
const CONF='تأیید مشتری',SUPP='در حال تأمین',SHIP='ارسال‌شده',DONE='تحویل‌شده',CANC='لغو شده';
const QREADY='آماده ارسال',QWAIT='منتظر اجازه',QSENT='ارسال شد',QREPL='جایگزین شد',QYES='پذیرفته شد',QPART='بخشی پذیرفته شد',QNO='رد شد';
const PAID='پرداخت شده',PLAN='برنامه‌ریزی‌شده',ARR='رسیده',RETURN='مرجوعی از مشتری',REFUND='برگشت وجه به مشتری',NOSTOCK='بدون موجودی',NOPRICE='غیرقابل‌قیمت‌گذاری',COMPL='نارضایتی مشتری',ASKW='منتظر';
const RSTEPS=[INQ,ASKP,SENT,WON],OSTEPS=[CONF,SUPP,SHIP,DONE];
/* stored names stay as they were; people read what the step really is */
const STN={[INQ]:'قیمت از تأمین‌کننده',[ASKP]:'ساخت پیشنهاد',[SENT]:'منتظر جواب مشتری',[WON]:'برد',[CONF]:'منتظر خرید',[SHIP]:'بخشی تحویل شد'};
const stL=x=>STN[x]||x||'';

/* ================= lists ================= */
const DEF={
 sources:['جست‌وجوی اینترنتی','شبکه‌های اجتماعی','نمایشگاه','معرفی مشتری','معرفی تأمین‌کننده','تماس تلفنی','بازدید حضوری','مناقصه','سایر'],
 contactMethods:['تلفن','موبایل','ایمیل','واتساپ','وی‌چت (WeChat)','تلگرام','حضوری'],
 leadTypes:['حقیقی (شخص)','حقوقی (شرکت)'],
 leadStatus:['جدید','در حال پیگیری','تبدیل‌شده','رد شده'],
 areas:['الکترونیک صنعتی','اتوماسیون صنعتی','نفت و گاز','پتروشیمی','فولاد','نیروگاه و برق','تجهیزات پزشکی','خودرو','مخابرات','تعمیرات','سایر'],
 companyTypes:['تولیدکننده','تأمین‌کننده و واردکننده','تعمیرکار یا مرکز خدمات','خریدار شخصی','سایر'],
 custKinds:['مشتری تأمین','مشتری ترخیص','مشتری مشترک'],
 accountStatus:['بالقوه','فعال','راکد','غیرفعال'],
 contactStatus:['فعال','غیرفعال'],
 priorities:['عادی','مهم','فوری'],
 rfqStages:[INC,INQ,ASKP,SENT,WON,LOST,PAUSE],
 orderStages:[CONF,SUPP,SHIP,DONE,CANC],
 settlement:['پیش‌پرداخت ۵۰٪، مانده ۵۰٪','پیش‌پرداخت ۷۰٪، مانده ۳۰٪','پیش‌پرداخت ۳۰٪، مانده ۷۰٪','پیش‌پرداخت ۱۰۰٪','درصد دلخواه در دو مرحله','پرداخت سه‌مرحله‌ای','تسویه به تفکیک محموله','نقد و چک','تماماً چکی','پیش‌پرداخت و اقساط','تماماً اقساطی','تسویه دوره‌ای','پرداخت هنگام تحویل','سایر'],
 currencies:['ریال','تومان','دلار','درهم','یوان','یورو'],
 stageTypes:['پیش‌پرداخت','قبل از سفارش','قبل از حمل','بعد از ترخیص','قبل از تحویل','هنگام تحویل','قسط','تسویه دوره‌ای','سایر'],
 instruments:['پایا / ساتنا','کارت‌به‌کارت','چک صیادی / تضمین‌شده بانکی','وجه نقد','پرداخت ارزی','چند ابزار پرداخت','سایر'],
 payStatus:['ثبت اولیه','در انتظار وصول چک',PAID,'چک برگشتی','لغو شده'],
 supPayStatus:[PLAN,'حواله شد',PAID,'لغو شده'],
 payKinds:['دریافت از مشتری',REFUND],
 buyStatus:['ثبت شده','ارسال از مبدأ','در گمرک / ترخیص',ARR,'لغو شده'],
 dlvKinds:['تحویل به مشتری',RETURN],
 shipMethods:['پیک','تیپاکس','پست','باربری','تحویل حضوری','سایر'],
 lostReasons:['قیمت بالا','زمان تحویل طولانی','عدم موجودی','شرایط معامله','خرید از رقیب','عدم پاسخ مشتری','توقف پروژه مشتری','سایر'],
 prodSources:['New Original','Made in China','Refurbished','Used','Compatible','سایر'],
 auths:['اصل','سازگار (Compatible)','نامشخص'],
 conds:['نو','بازسازی‌شده','کارکرده'],
 supplierTypes:['تولیدکننده (کارخانه)','توزیع‌کننده رسمی','بازرگان / Broker','نماینده فروش','سایر'],
 supplierStatus:['فعال','در حال ارزیابی','غیرفعال'],
 trusts:['اعلامی','ارزیابی‌شده','اثبات‌شده'],
 partTypes:['خازن','مقاومت','برد','آی‌سی','ترانزیستور','دیود','کانکتور','رله','سنسور','ماژول','سایر'],
 uoms:['عدد','حلقه','رول','بسته','متر','کیلوگرم'],
 inqStatus:['پیش‌نویس','ارسال‌شده','دریافت پاسخ','منجر به خرید','بدون خرید'],
 payTerms:['پیش‌پرداخت ۱۰۰٪','۵۰٪ پیش، ۵۰٪ قبل از حمل','پرداخت پس از تحویل','اعتباری ۳۰ روزه','اعتباری ۶۰ روزه','سایر'],
 shipTerms:['EXW (درِ انبار فروشنده)','FCA','FOB','CIF','DDP (تحویل با همه هزینه‌ها)','سایر'],
 actTypes:['یادداشت','تماس تلفنی','جلسه','ایمیل','پیام','وظیفه','پست',COMPL],
 returnReasons:['معیوب','مغایر با سفارش','اشتباه مشتری','آسیب در حمل','سایر'],
 channels:['واتساپ','ایمیل','تلگرام','حضوری','پست / نامه','سایر'],
 delayCauses:['دیرکرد تأمین‌کننده','حمل','ترخیص و گمرک','مجوز','پرداخت دیر مشتری','آماده نبودن پول خرید','کسری یا معیوبی کالا','برآورد نادرست زمان','تغییر خواسته مشتری','سایر'],
 delayUnits:['فروش','تأمین و خرید','مالی','حمل و ترخیص','انبار'],
 approveHow:['سفارش خرید کتبی','نامه','ایمیل','واتساپ','پیش‌فاکتور مهرشده','تلفنی','سایر'],
};
const EDITABLE={areas:'حوزه‌های کاری',sources:'طریقه آشنایی',companyTypes:'نوع شرکت',partTypes:'نوع قطعه',prodSources:'منبع تولید',supplierTypes:'نوع تأمین‌کننده',uoms:'واحد محصول',currencies:'ارزها',lostReasons:'دلایل باخت و لغو',shipMethods:'روش‌های ارسال',payTerms:'شرایط پرداخت تأمین‌کننده',settlement:'نحوه تسویه',instruments:'ابزار پرداخت',contactMethods:'روش تماس ترجیحی',delayCauses:'علت‌های تأخیر تحویل',delayUnits:'واحدهای مسئول تأخیر',returnReasons:'دلایل مرجوعی'};
const ENSURE={prodSources:['Made in China'],settlement:['پیش‌پرداخت ۷۰٪، مانده ۳۰٪'],contactMethods:['وی‌چت (WeChat)'],lostReasons:['شرایط معامله','سایر']};
const L=k=>{if(!EDITABLE[k])return DEF[k]||[];const c=CFG.lists[k];if(!(c&&c.length))return DEF[k];const add=(ENSURE[k]||[]).filter(x=>!c.includes(x));const n=c[c.length-1]==='سایر'?c.length-1:c.length;return add.length?[...c.slice(0,n),...add,...c.slice(n)]:c};
/* reason «سایر» lets people write the reason themselves; the written text is kept next to it, so reports still group by reason */
const WHYO='سایر',whyTxt=(r,n)=>r===WHYO&&n?`${r}: ${n}`:r||'';
const whyFld=(id,l,list='lostReasons',v='',n='')=>`<label class="w" for="${id}"><span>${l}</span><select id="${id}" data-why="${id}_t"><option value="">— انتخاب —</option>${[...new Set([...L(list),...(v?[v]:[])])].map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select></label><label class="w" for="${id}_t" ${v===WHYO?'':'hidden'}><span>علت را بنویسید</span><input id="${id}_t" autocomplete="off" maxlength="300" value="${esc(n)}"></label>`;
const whyNote=id=>$('#'+id).value===WHYO?$('#'+id+'_t').value.trim():'';
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.why,i=k&&document.getElementById(k);if(!i)return;const on=e.target.value===WHYO;i.closest('label').hidden=!on;if(on)i.focus()});

/* ================= fields ================= */
const F=(k,l,t='text',o={})=>({k,l,t,...o});
const S=t=>({sec:t});
const PERSON=[F('firstname','نام'),F('lastname','نام خانوادگی'),F('fullname','نام کامل مشتری / شخص','text',{h:'خالی بماند = نام + نام خانوادگی'}),
 F('area','حوزه کاری','choice',{list:'areas'}),F('source','طریقه آشنایی','choice',{list:'sources'}),F('jobtitle','سمت'),
 S('اطلاعات تماس'),F('phone','شماره تماس / تلفن','phone'),F('ext','داخلی تلفن'),F('mobile','موبایل','phone'),F('email','ایمیل','email'),F('website','سایت','url'),F('prefContact','راه ارتباطی / روش تماس ترجیحی','choice',{list:'contactMethods'}),
 S('آدرس'),F('country','کشور','country',{def:'ایران'}),F('province','استان','province'),F('city','شهر','city'),F('postal','کدپستی'),F('birth','تاریخ تولد','date')];
const ADDR=F('address','آدرس','textarea');
const FILES=l=>F('files',l,'files');
const pname=r=>(r.fullname||[r.firstname,r.lastname].filter(Boolean).join(' ')||'بدون نام');
const isSub=g=>!!g('existPN')&&pnKey(g('existPN'))!==pnKey(g('reqPN'));
const pnKey=s=>en(s||'').toUpperCase().replace(/[\s\-_/.]/g,'');
const isChq=v=>/چک/.test(v||'');
/* hidden: kept in the detail list but not asked in the form. pr:1 = only for people who may see costs */
const E={
 leads:{t:'سرنخ‌ها',one:'سرنخ',name:r=>r.subject||pname(r),fields:[S('اطلاعات سرنخ'),F('subject','موضوع سرنخ','text',{req:1}),F('leadType','نوع سرنخ','choice',{list:'leadTypes'}),F('status','وضعیت سرنخ','choice',{list:'leadStatus',def:'جدید'}),F('lostReason','دلیل رد شدن','choice',{list:'lostReasons',req:1,show:g=>g('status')==='رد شده'}),F('lostNote','علت (خودتان بنویسید)','text',{w:1,show:g=>g('status')==='رد شده'&&g('lostReason')===WHYO}),F('follow','تاریخ پیگیری بعدی','date',{show:g=>['جدید','در حال پیگیری',''].includes(g('status'))}),F('company','نام شرکت (برای سرنخ حقوقی)'),F('need','مشتری چه می‌خواهد؟','textarea'),S('مشخصات شخص'),...PERSON,S('مالکیت'),F('owner','کارشناس مالک','owner')]},
 contacts:{t:'اشخاص',one:'شخص',name:pname,fields:[S('مشخصات'),...PERSON.slice(0,6),F('decider','تصمیم‌گیرنده خرید است','bool'),F('nationalId','کد ملی','text',{ltr:1}),...PERSON.slice(6),ADDR,S('شرکت‌ها و وضعیت'),F('accounts','عنوان شرکت (یک شخص می‌تواند در چند شرکت باشد)','multi',{ent:'accounts'}),F('status','وضعیت','choice',{list:'contactStatus',def:'فعال'}),F('owner','کارشناس مالک','owner'),S('پیوست‌ها'),FILES('فایل‌ها و اسناد مشتری')]},
 accounts:{t:'شرکت‌ها (مشتریان)',one:'شرکت',name:r=>r.name||'بدون نام',fields:[S('مشخصات شرکت'),F('name','نام مشتری حقوقی / نام شرکت','text',{req:1}),F('kind','نوع مشتری','choice',{list:'custKinds',def:'مشتری تأمین'}),F('introBy','معرف (مشتری ترخیص یا مشترک)','text',{show:g=>g('kind')&&g('kind')!=='مشتری تأمین'}),F('restrict','محرمانه: فقط کارشناس مالک و مدیر سیستم ببینند','bool',{w:1}),F('restrictWhy','محدودیت تجاری یا محرمانگی','text',{w:1,show:g=>g('restrict')}),F('nationalId','شناسه ملی','text',{ltr:1}),F('companyType','نوع شرکت','choice',{list:'companyTypes'}),F('area','حوزه کاری','choice',{list:'areas'}),F('source','طریقه آشنایی','choice',{list:'sources'}),F('status','وضعیت فعلی مشتری','choice',{list:'accountStatus',def:'بالقوه'}),
  S('شخص اصلی'),F('primary','شخص اصلی','lookup',{ent:'contacts'}),F('jobtitle','سمت شخص اصلی'),F('mobile','موبایل شخص اصلی','phone'),
  S('اطلاعات تماس'),F('phone','شماره تماس / تلفن','phone'),F('ext','داخلی تلفن'),F('email','ایمیل','email'),F('website','سایت','url'),
  S('آدرس'),F('country','کشور','country',{def:'ایران'}),F('province','استان','province'),F('city','شهر','city'),F('postal','کدپستی'),ADDR,S('مالکیت'),F('owner','کارشناس مالک','owner'),S('پیوست‌ها'),FILES('فایل‌ها و اسناد مشتری')]},
 suppliers:{t:'تأمین‌کنندگان',one:'تأمین‌کننده',name:r=>r.name||'بدون نام',fields:[S('مشخصات تأمین‌کننده'),F('name','نام تأمین‌کننده / شرکت','text',{req:1,ltr:1}),F('supplierType','نوع تأمین‌کننده','choice',{list:'supplierTypes'}),F('status','وضعیت','choice',{list:'supplierStatus',def:'فعال'}),F('trust','سطح اعتماد','choice',{list:'trusts',def:'اعلامی'}),F('trustWhy','شاهد ارزیابی (خرید آزمایشی، مدرک، بازدید…)','text',{w:1,show:g=>g('trust')&&g('trust')!=='اعلامی'}),F('brands','برندها / تولیدکنندگان تحت پوشش','text',{w:1}),F('products','محصولات / نوع قطعات','text',{w:1}),F('source','طریقه آشنایی','choice',{list:'sources'}),
  S('اطلاعات تماس'),F('contactName','نام شخص رابط'),F('jobtitle','سمت شخص رابط'),F('prefContact','روش تماس ترجیحی','choice',{list:'contactMethods'}),F('wechat','WeChat ID','text',{ltr:1}),F('whatsapp','WhatsApp','phone'),F('mobile','موبایل','phone'),F('phone','تلفن','phone'),F('email','ایمیل','email'),F('website','سایت','url'),
  S('آدرس'),F('country','کشور','country',{def:'چین'}),F('province','استان / ایالت','province'),F('city','شهر','city'),F('address','آدرس','textarea'),
  S('شرایط تجاری'),F('payTerms','شرایط پرداخت معمول','choice',{list:'payTerms'}),F('currency','ارز معاملات','choice',{list:'currencies',def:'یوان'}),F('delivery','زمان تحویل معمول (روز)','num'),F('bank','اطلاعات بانکی / حساب','textarea',{h:'حساب تازه تا وقتی نفر دوم آن را بررسی نکند استفاده نمی‌شود'}),F('notes','توضیحات','textarea'),F('owner','کارشناس مسئول','owner'),
  S('پیوست‌ها'),FILES('فایل‌ها (کاتالوگ، قرارداد، پیش‌فاکتورها)')]},
 rfqs:{t:'درخواست‌های قیمت',one:'درخواست قیمت',name:r=>r.number||'درخواست',fields:[S('درخواست مشتری'),F('customer','مشتری (شرکت یا شخص)','cust',{req:1}),F('contact','رابط در این درخواست','lookup',{ent:'contacts',dep:'customer'}),F('description','مشتری چه می‌خواهد؟ (متن خودش)','textarea'),F('priority','اولویت','choice',{list:'priorities',def:'عادی'}),F('deadline','مهلت جواب دادن به مشتری','date'),F('needBy','زمان نیاز مشتری','date'),F('source','از کجا آمد؟','choice',{list:'sources'}),F('currency','ارز فروش','choice',{list:'currencies',def:'ریال'}),F('follow','تاریخ پیگیری بعدی','date'),F('owner','کارشناس مالک','owner'),F('number','شماره درخواست','text',{auto:1}),S('پیوست‌ها'),FILES('فهرست قطعه‌ها (BOM)، دیتاشیت، عکس')]},
 quotes:{t:'پیشنهادها',one:'پیشنهاد',name:r=>(r.number||'پیشنهاد')+(r.ver>1?' نسخه '+r.ver:''),fields:[]},
 orders:{t:'سفارش‌ها',one:'سفارش',name:r=>r.number||'سفارش',fields:[S('سفارش'),F('customer','مشتری','cust',{ro:1}),F('contact','رابط','lookup',{ent:'contacts',ro:1}),F('quoteNo','شماره پیشنهاد','text',{ltr:1,ro:1}),F('currency','ارز سفارش','text',{ro:1}),F('settlement','نحوه تسویه','text',{ro:1}),F('vat','مالیات بر ارزش افزوده (٪)','num',{ro:1}),F('cancelReason','دلیل لغو','text',{ro:1}),F('cancelNote','علت لغو','text',{ro:1}),F('invoiceNo','شماره فاکتور رسمی','text',{ltr:1,ro:1}),F('invoiceDate','تاریخ فاکتور رسمی','date',{ro:1}),F('follow','تاریخ پیگیری بعدی','date'),F('owner','کارشناس مالک','owner'),F('description','توضیحات','textarea'),S('پیوست‌ها'),FILES('قرارداد و مدارک سفارش')]},
 lines:{t:'قطعه‌ها',one:'قطعه',name:r=>r.reqPN||'قطعه',fields:[S('خواسته مشتری'),F('order','پرونده','lookup',{ent:'rfqs',req:1}),F('reqPN','پارت نامبر درخواستی','text',{req:1,ltr:1}),F('qty','تعداد','num',{req:1}),F('uom','واحد محصول','choice',{list:'uoms',def:'عدد'}),F('manufacturer','تولید کننده / برند'),F('tag','Tag یا مدل دستگاه','text',{ltr:1}),F('needBy','زمان نیاز','date'),F('spec','مشخصات فنی','textarea'),
  S('قطعه‌ای که می‌دهیم'),F('existPN','پارت نامبر موجود','text',{ltr:1,h:'اگر با درخواستی فرق دارد، تفاوت را هم بنویسید'}),F('diff','تفاوت با قطعه درخواستی','text',{w:1,req:1,show:isSub}),F('auth','اصالت','choice',{list:'auths'}),F('cond','وضعیت کالا','choice',{list:'conds'}),F('madeIn','کشور سازنده'),F('year','سال ساخت / Date Code'),F('package','پکیج'),F('prodSource','منبع تولید','choice',{list:'prodSources'}),F('delivery','زمان تحویل','text',{h:'مثلاً ۲ هفته'}),
  S('قیمت فروش'),F('price','قیمت هر عدد','money'),F('priceExpr','فرمول قیمت (اختیاری)','text',{ltr:1,h:'مثلاً (528+50)*120% — اگر پر شود، قیمت هر عدد از روی آن محاسبه می‌شود'}),F('discount','مبلغ تخفیف این ردیف','money'),
  S('وضعیت این قطعه'),F('st','اگر قابل پیشنهاد نیست','choice',{list:'lineSts'}),F('stWhy','دلیل','text',{req:1,show:g=>[NOSTOCK,NOPRICE].includes(g('st'))}),
  S('سایر'),F('notes','توضیحات (در پیشنهاد چاپ می‌شود)','textarea'),F('description','نام / شرح محصول','textarea'),F('partType','نوع قطعه','choice',{list:'partTypes'}),F('pos','ترتیب در پیشنهاد','num')]},
 inquiries:{t:'استعلام از تأمین‌کننده',one:'استعلام',name:r=>r.number||'استعلام',fields:[S('استعلام'),F('line','قطعه','lookup',{ent:'lines',req:1}),F('supplier','تأمین‌کننده','lookup',{ent:'suppliers',req:1}),F('status','وضعیت استعلام','choice',{list:'inqStatus',def:'ارسال‌شده'}),F('date','تاریخ استعلام','date',{def:'today'}),F('number','شماره استعلام','text',{auto:1}),
  S('جواب تأمین‌کننده'),F('price','قیمت هر عدد','money'),F('currency','ارز قیمت','choice',{list:'currencies',def:'یوان'}),F('stock','تعداد موجود','num'),F('moq','حداقل سفارش (MOQ)','num'),F('delivery','زمان تحویل (روز)','num'),F('respDate','تاریخ پاسخ','date'),F('validity','اعتبار قیمت (روز)','num'),F('payTerms','شرایط پرداخت','choice',{list:'payTerms'}),F('shipTerms','شرایط حمل','choice',{list:'shipTerms'}),F('priceNote','کیفیت، مدرک یا توضیح','textarea'),F('file','فایل پیش‌فاکتور تأمین‌کننده','files')]},
 purchases:{t:'خرید از تأمین‌کننده',one:'خرید',name:r=>r.number||'خرید',fields:[S('خرید'),F('order','برای سفارش','lookup',{ent:'orders',req:1}),F('line','قطعه','lookup',{ent:'lines',dep:'order',req:1}),F('supplier','تأمین‌کننده','lookup',{ent:'suppliers',req:1}),F('qty','تعداد','num',{req:1}),F('price','قیمت خرید هر عدد','money',{req:1}),F('currency','ارز خرید','choice',{list:'currencies',def:'یوان'}),F('rate','نرخ تبدیل','num'),F('date','تاریخ خرید','date',{def:'today',req:1}),F('due','تاریخ رسیدن وعده‌داده‌شده','date'),F('overWhy','دلیل خرید بیشتر از نیاز','text',{w:1,show:(g,r)=>overBuy(g,r)}),F('number','شماره خرید','text',{auto:1}),
  S('هزینه‌های این خرید (به ارز سفارش)'),F('cShip','حمل','money',{oc:1}),F('cFee','کارمزد حواله و صرافی','money',{oc:1}),F('cIns','بیمه','money',{oc:1}),F('cCust','گمرک و ترخیص','money',{oc:1}),F('cOther','سایر','money',{oc:1}),
  S('حمل و رسیدن'),F('status','وضعیت خرید','choice',{list:'buyStatus',def:'ثبت شده'}),F('carrier','شرکت حمل'),F('track','کد رهگیری','text',{ltr:1}),F('arrived','تاریخ رسیدن','date',{show:g=>g('status')===ARR}),F('got','تعداد رسیده','num',{show:g=>g('status')===ARR}),F('bad','از این تعداد، معیوب','num',{show:g=>g('status')===ARR}),F('qc','نتیجه بررسی کیفیت و کسری','text',{w:1,show:g=>g('status')===ARR}),F('notes','توضیحات','textarea'),S('پیوست‌ها'),FILES('فاکتور خرید، بارنامه')]},
 supppays:{t:'پرداخت به تأمین‌کننده',one:'پرداخت به تأمین‌کننده',name:r=>r.number||'پرداخت',fields:[S('پرداخت'),F('order','سفارش','lookup',{ent:'orders',req:1}),F('purchase','خرید','lookup',{ent:'purchases',dep:'order'}),F('supplier','تأمین‌کننده','lookup',{ent:'suppliers',req:1}),F('amount','مبلغ','money',{req:1}),F('currency','ارز','choice',{list:'currencies',def:'یوان'}),F('rate','نرخ تبدیل','num'),F('status','وضعیت','choice',{list:'supPayStatus',def:PLAN}),F('due','موعد پرداخت','date'),F('date','تاریخ پرداخت','date',{show:g=>[PAID,'حواله شد'].includes(g('status'))}),F('track','شماره حواله / پیگیری','text',{ltr:1,show:g=>[PAID,'حواله شد'].includes(g('status'))}),F('notes','توضیحات','textarea'),F('number','شماره','text',{auto:1}),S('پیوست'),FILES('رسید حواله')]},
 deliveries:{t:'تحویل به مشتری',one:'تحویل',name:r=>r.number||'تحویل',fields:[S('تحویل'),F('order','سفارش','lookup',{ent:'orders',req:1}),F('line','قطعه','lookup',{ent:'lines',dep:'order',req:1}),F('kind','نوع','choice',{list:'dlvKinds',def:'تحویل به مشتری'}),F('qty','تعداد','num',{req:1}),F('date','تاریخ','date',{def:'today',req:1}),F('reason','دلیل مرجوعی','choice',{list:'returnReasons',req:1,show:g=>g('kind')===RETURN}),F('reasonNote','توضیح دلیل','text',{w:1,show:g=>g('kind')===RETURN}),F('method','روش ارسال','choice',{list:'shipMethods'}),F('track','شماره بارنامه / رهگیری','text',{ltr:1}),F('receiver','نام تحویل‌گیرنده'),F('notes','توضیحات','textarea'),F('number','شماره حواله','text',{auto:1}),S('پیوست‌ها'),FILES('رسید تحویل یا بارنامه')]},
 schedules:{t:'زمان‌بندی پرداخت',one:'مرحله پرداخت',name:r=>(r.title||'مرحله'),fields:[S('مرحله پرداخت'),F('order','سفارش','lookup',{ent:'orders',req:1}),F('seq','شماره مرحله','num'),F('title','عنوان مرحله','text',{req:1}),F('stageType','نوع مرحله پرداخت','choice',{list:'stageTypes'}),F('percent','درصد پرداخت','num'),F('planned','مبلغ برنامه‌ریزی‌شده','money',{oc:1,h:'خالی بماند = درصد × جمع سفارش'}),F('due','تاریخ سررسید','date'),F('owner','مسئول پیگیری وصول','owner'),F('cancelled','لغو شده','bool'),F('condition','شرط پرداخت','textarea'),F('description','توضیحات','textarea')]},
 payments:{t:'دریافت از مشتری',one:'دریافت',name:r=>r.number||'دریافت',fields:[S('دریافت'),F('order','سفارش','lookup',{ent:'orders',req:1}),F('kind','نوع','choice',{list:'payKinds',def:'دریافت از مشتری'}),F('schedule','مرحله پرداخت (زمان‌بندی)','lookup',{ent:'schedules',dep:'order'}),F('date','تاریخ','date',{def:'today',req:1}),F('amount','مبلغ','money',{req:1}),F('currency','نوع ارز','choice',{list:'currencies',def:'ریال'}),F('rate','نرخ تبدیل','num'),F('instrument','ابزار پرداخت','choice',{list:'instruments'}),F('status','وضعیت','choice',{list:'payStatus',def:PAID,h:'فقط مبلغی که واحد مالی تأیید کند از مانده سفارش کم می‌شود'}),
  F('chequeNo','شماره چک / شناسه صیادی','text',{ltr:1,show:g=>isChq(g('instrument'))}),F('chequeBank','بانک صادرکننده','text',{show:g=>isChq(g('instrument'))}),F('chequeDue','تاریخ سررسید چک','date',{show:g=>isChq(g('instrument'))}),F('clearDate','تاریخ وصول','date',{show:g=>isChq(g('instrument'))&&g('status')===PAID}),
  F('tracking','شماره پیگیری','text',{ltr:1}),F('docNo','شماره سند حسابداری','text',{ltr:1}),F('account','شماره حساب / شبا','text',{ltr:1}),F('holder','نام صاحب حساب'),F('description','توضیحات','textarea'),F('number','شماره','text',{auto:1}),S('پیوست'),F('receipt','رسید پرداخت (پیوست)','files')]},
 rates:{t:'نرخ ارز',one:'نرخ ارز',name:r=>r.cur?`${r.cur} به ${r.to}`:'نرخ',fields:[F('cur','ارز','choice',{list:'currencies',def:'دلار',req:1}),F('to','به','choice',{list:'currencies',def:'ریال',req:1}),F('rate','نرخ (هر یک واحد)','num',{req:1}),F('date','تاریخ نرخ','date',{def:'today',req:1}),F('source','منبع نرخ','text',{req:1,w:1,h:'مثلاً نام صرافی یا سایت، با ساعت'})]},
 activities:{t:'فعالیت‌ها',one:'فعالیت',name:r=>r.subject||r.type,fields:[F('type','نوع','choice',{list:'actTypes',def:'یادداشت'}),F('subject','موضوع','text',{req:1}),F('date','تاریخ','date',{def:'today'}),F('owner','مسئول انجام یا رسیدگی','owner'),F('due','موعد انجام','date',{show:g=>isTask({type:g('type')})}),F('body','شرح','textarea'),F('done','انجام شد','bool',{show:(g,r)=>isTask({type:g('type')})&&!(g('type')===COMPL&&!(r&&r.id))}),F('result','نتیجه نهایی رسیدگی','textarea',{req:1,show:g=>g('type')===COMPL&&!!g('done')}),F('doneAt','تاریخ بسته شدن','date',{ro:1})]},
};
DEF.lineSts=[NOSTOCK,NOPRICE];
const NOCREATE=['orders','quotes'];
const fieldDef=(c,k)=>E[c].fields.find(f=>f.k===k);
const STAT_TONE={'قطعی':'g','تقریبی':'y','منتظر بررسی':'y','جدید':'b','در حال پیگیری':'y','تبدیل‌شده':'g','رد شده':'r','فعال':'g','غیرفعال':'','بالقوه':'b','راکد':'y','تسویه کامل':'g','پرداخت ناقص':'y','پرداخت‌نشده':'r','لغو شده':'','پرداخت کامل':'g','سررسید گذشته':'r','در انتظار پرداخت':'b',[PAID]:'g','ثبت اولیه':'b','در انتظار وصول چک':'y','چک برگشتی':'r',[ARR]:'g','ثبت شده':'b','ارسال از مبدأ':'y','در گمرک / ترخیص':'y','تحویل به مشتری':'g',[RETURN]:'r',[REFUND]:'r','منجر به خرید':'g','بدون خرید':'r','دریافت پاسخ':'b','پیش‌نویس':'',[DONE]:'g',[INC]:'y',[WON]:'g',[LOST]:'r',[PAUSE]:'y',[QREADY]:'b',[QWAIT]:'y',[QSENT]:'b',[QYES]:'g',[QPART]:'g',[QNO]:'r',[PLAN]:'b','حواله شد':'y','فوری':'r','مهم':'y',[NOSTOCK]:'r',[NOPRICE]:'r','پذیرفته':'g','رد':'r','قیمت‌گذاری شد':'g','پیشنهاد شد':'b','قیمت رسید':'b','استعلام شد':'y','اثبات‌شده':'g','ارزیابی‌شده':'b','اعلامی':'','مشتری ترخیص':'y','مشتری مشترک':'b','مشتری تأمین':'','منتظر تأیید مالی':'y','تأیید مالی شد':'g',[COMPL]:'r','منتظر تأیید فنی':'y','مرجوعی تأیید شد':'g','مرجوعی رد شد':'r',[ASKW]:'y','تأیید شد':'g'};
const tag=(t,l)=>t?`<span class="tag ${STAT_TONE[t]||''}">${esc(l||t)}</span>`:'—';
