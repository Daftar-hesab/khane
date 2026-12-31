'use strict';
/* ---------- پیامک بانک، خودکار (فقط نسخه‌ی اندروید) ----------
   پیامک‌ها فقط روی همین گوشی خوانده می‌شوند؛ فقط تراکنشی که تأیید شود ثبت و هماهنگ می‌شود.
   پیش از app.js بار می‌شود و فقط تابع دارد. */
const SA='hesab-khane-sms',saB=()=>window.AndroidBridge,saNew=()=>typeof saB()?.smsRead==='function';
const saGet=()=>{try{return JSON.parse(localStorage.getItem(SA))}catch(e){return null}},saSet=v=>{try{v?localStorage.setItem(SA,JSON.stringify(v)):localStorage.removeItem(SA)}catch(e){}};
const saOn=()=>saNew()&&!!saGet()&&saB().smsOk(),saReady=()=>!window.FIREBASE_CONFIG||(!!C&&!need);
let saList=[],saLast=0,saWant=false,saOpen=false;
/* پیامک‌های ثبت‌نشده را می‌خواند. اگر چیزی برای پرسیدن نماند، جلو می‌رود تا دوباره خوانده نشوند */
function saRead(){saList=[];if(!saOn()||!saReady())return;const st=saGet();let raw;try{raw=JSON.parse(saB().smsRead(String(st.from)))}catch(e){return}
 const seen=new Set;for(const m of raw){const d=new Date(m.t),p=n=>String(n).padStart(2,'0'),day=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),known=m.k||(st.trust||[]).includes(m.s);
  for(const x of parseSms(m.b,day,p(d.getHours())+':'+p(d.getMinutes()))){const near=t=>Math.abs(Date.parse(t.date)-Date.parse(x.date))<=864e5;
   x.dup=x.dup||seen.has(x.key);seen.add(x.key);x.src=m.s;x.unk=!known;x.maybe=!x.dup&&[...S.tx,...mine_()].some(t=>!t.sms&&t.type===x.type&&t.a===x.a&&near(t));x.off=x.unk||x.maybe;saList.push(x)}}
 saLast=raw.length?raw[raw.length-1].t:0;saList=saList.filter(x=>!x.dup);if(!saList.length&&saLast){st.from=saLast;saSet(st)}}
const saCard=()=>saList.length&&saOn()?`<section class="card"><button class="set" data-act="saOpen">${ic('sms')}<span>${L('{0} تراکنش از پیامک بانک',fd(saList.length))}<small>${L('ببینید و ثبت کنید')}</small></span>${ic('left')}</button></section>`:'';
function saCheck(){if(!saNew())return;if(saB().smsTapped())saWant=true;if(!(saOpen&&D.open)){const n=saList.map(x=>x.key).join();saRead();if(n!==saList.map(x=>x.key).join()&&tab==='home'&&saReady())render()}saGo()}
function saGo(){if(!saWant||!saReady()||document.documentElement.classList.contains('locked'))return;if(!saList.length)return;saWant=false;if(!D.open)A.saOpen()}
/* بعد از ثبت یا رد کردن: این پیامک‌ها دیگر نمی‌آیند و فرستنده‌ای که تأیید شد شناخته می‌شود */
function saDone(l){const st=saGet();if(!st)return;st.from=saLast;st.trust=[...new Set([...(st.trust||[]),...l.filter(x=>x.unk&&!x.off).map(x=>x.src)])].slice(-30);saSet(st);saList=[];saOpen=false}
const saRow=()=>!saB()?`<button class="set" data-act="scHelp">${ic('sms')}<span>${L('راهنمای شورتکات آیفون')}<small>${L('کپی خودکار پیامک بانک')}</small></span>${ic('left')}</button>`:`<button class="set" data-act="saSetup">${ic('sms')}<span>${L('خواندن خودکار پیامک بانک')}<small>${saOn()?L('روشن'):L('خاموش')}</small></span>${ic('left')}</button>`;
const SMSAUTO={
 saOpen(){saRead();if(!saList.length)return toast(L('پیامک تازه‌ای از بانک نیست'));SMS=saList;saOpen=true;
  open(top_(L('پیامک‌های بانک'))+`<div class="sb"><div id="smsL" style="display:grid;gap:10px"></div></div><div class="sf"><button class="btn" id="smsOk" data-act="smsS"></button></div>`,1);smsList()},
 saSetup(){const on=saOn();open(top_(L('خواندن خودکار پیامک بانک'))+(!saNew()?`<div class="sb"><p>${L('برای این امکان باید نسخه‌ی جدید فایل اندروید (APK) را نصب کنید.')}</p></div>`:
  `<div class="sb"><p>${on?L('روشن است. پیامک بانک که بیاید، تراکنش آن آماده می‌شود و شما فقط تأیید می‌کنید.'):L('پیامک بانک که بیاید، تراکنش آن آماده می‌شود و شما فقط تأیید می‌کنید. گوشی یک بار برای خواندن پیامک اجازه می‌گیرد.')}</p><ul class="steps dot"><li><span>${L('فقط پیامک‌های بانک خوانده می‌شود، نه پیامک‌های شخصی و نه رمز پویا.')}</span></li><li><span>${L('متن پیامک از گوشی بیرون نمی‌رود. فقط تراکنشی که تأیید کنید ثبت می‌شود.')}</span></li><li><span>${L('پیامک فرستنده‌ی ناشناس خودش ثبت نمی‌شود و جداگانه علامت می‌خورد.')}</span></li></ul><div id="saM"></div></div><div class="sf"><button class="btn${on?' soft':''}" data-act="${on?'saOff':'saAsk'}">${on?L('خاموش کردن'):L('روشن کردن')}</button></div>`))},
 saAsk(){if(saB().smsOk())window.androidSms(true);else saB().smsAsk()},
 saOff(){saB().smsSet(false);saSet(null);saList=[];close();render();toast(L('خواندن خودکار خاموش شد'))},
 saApp(){saB().appSettings()}};
window.androidSmsNew=()=>saCheck();
window.androidSms=ok=>{if(ok){const d=new Date;d.setHours(0,0,0,0);saB().smsSet(true);saSet({from:+d,trust:[]});if(D.open)close();saRead();render();toast(L('خواندن خودکار روشن شد'));return}
 const m=document.querySelector('#saM');if(m)m.innerHTML=`<section class="card"><h2>${L('اجازه داده نشد')}</h2><ol class="steps"><li><span>${L('دکمه‌ی پایین را بزنید تا صفحه‌ی برنامه در تنظیمات گوشی باز شود.')}</span></li><li><span>${L('در اندروید ۱۳ به بالا، اگر سه نقطه‌ی بالای صفحه هست بزنید و «اجازه‌ی تنظیمات محدودشده» (Allow restricted settings) را انتخاب کنید.')}</span></li><li><span>${L('از «مجوزها» (Permissions) پیامک را روی «اجازه» بگذارید.')}</span></li><li><span>${L('به حساب خانه برگردید و دوباره «روشن کردن» را بزنید.')}</span></li></ol><button class="btn soft" data-act="saApp" style="margin-top:12px">${L('باز کردن تنظیمات گوشی')}</button></section>`};
