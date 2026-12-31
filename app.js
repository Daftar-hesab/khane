'use strict';
// نسخه‌ی اندروید (APK): کپی، چسباندن، ارسال و دکمه‌ی برگشت گوشی از راه پوسته‌ی android/ انجام می‌شود
if(window.AndroidBridge){const B=window.AndroidBridge;try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{B.copy(t)},readText:async()=>B.paste()}});Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{B.share(d.text||'')}})}catch(e){}}
window.androidBack=()=>{if(document.documentElement.classList.contains('locked'))return'exit';if(D.open){const b=D.querySelector('.sh button[data-act]:not([data-act=close])');b?b.click():close();return'handled'}if(!$('#nav').hidden&&tab!=='home'){tab='home';render();top0();return'handled'}if(typeof G!=='undefined'&&['signup','join'].includes(G.scr)&&$('#gP')){keep();gate('login');return'handled'}return'exit'};
/* ---------- دسته‌ها ---------- */
const CATS={
 out:[['خوراک و خواربار','food','#d9622b'],['اجاره و مسکن','rent','#2f6fb5'],['قبوض','bills','#a67c00'],['حمل‌ونقل','bus','#0f8494'],['بچه‌ها و مدرسه','school','#7a58c1'],['سلامت و دارو','health','#cf3f55'],['لباس و خرید','shirt','#c2478f'],['مهمانی و تفریح','party','#5a8f1f'],['تعمیرات خانه','wrench','#7d6a5b'],['اقساط و وام','bank','#4a5fc1'],['سایر','other','#6f7f7b']],
 in:[['حقوق','salary','#0f8a5f'],['کار آزاد','work','#0f8494'],['اجاره دریافتی','key','#a67c00'],['هدیه','gift','#c2478f'],['یارانه','coins','#4a5fc1'],['سایر','other','#6f7f7b']]};
// هر دسته: [شناسه، آیکن، رنگ، نام نمایشی، حذف‌شده]. شناسه داخل تراکنش‌ها ثابت می‌ماند تا تغییر نام یا حذف به تراکنش‌های قبلی آسیب نزند
const OTHER='سایر',allCats=t=>S.cats?.[t]||CATS[t],cats=t=>allCats(t).filter(c=>!c[4]),catOf=(t,n)=>allCats(t).find(c=>c[0]===n)||[n,'other','#6f7f7b'],catName=(t,n)=>{const c=catOf(t,n);const b=String(c[0]).split('~')[0];return c[3]||(EN&&b===c[0]&&CATE[b])||b};
const goodCats=x=>{if(!x||!['out','in'].every(t=>Array.isArray(x[t])))return null;const o={};for(const t of['out','in']){const seen=new Set;o[t]=x[t].filter(c=>Array.isArray(c)&&typeof c[0]==='string'&&c[0]&&c[0].length<=40&&!seen.has(c[0])&&seen.add(c[0])).slice(0,80).map(c=>[c[0],Object.hasOwn?.(ICONS,c[1])??ICONS[c[1]]?c[1]:'other',/^#[0-9a-f]{6}$/i.test(c[2])?c[2]:'#6f7f7b',String(c[3]||'').slice(0,24),c[4]&&c[0]!==OTHER?1:0,...(t==='out'&&+c[5]>0?[Math.min(Math.floor(+c[5]),999999999999)]:[])]);if(!seen.has(OTHER))o[t].push([OTHER,'other','#6f7f7b','',0])}return o};

/* ---------- ابزار ---------- */
const $=s=>document.querySelector(s);
const ic=n=>(EN&&(n==='left'||n==='right')&&(n=n==='left'?'right':'left'),`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`);
const fa=n=>Math.round(n).toLocaleString('en-US');
const fd=n=>String(n); // عددها در هر دو زبان انگلیسی نشان داده می‌شود
const digits=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const num=s=>+digits(s).replace(/\D/g,'').slice(0,12)||0;
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sg=(s,n)=>'\u2066'+s+fa(Math.abs(n))+'\u2069'; // علامت همیشه سمت چپ عدد
const signed=n=>sg(n<0?'−':'',n);
const sum=(a,t)=>a.reduce((s,x)=>x.type===t?s+x.a:s,0);

/* ---------- تاریخ شمسی (در حافظه تاریخ به شکل میلادی YYYY-MM-DD می‌ماند) ---------- */
const MON=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const MONE=['Farvardin','Ordibehesht','Khordad','Tir','Mordad','Shahrivar','Mehr','Aban','Azar','Dey','Bahman','Esfand'],mo=i=>(EN?MONE:MON)[i],WDE=['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'],CM=()=>EN?', ':'، ';
const WD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const plus=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};
const wday=s=>{const[y,m,d]=s.split('-').map(Number);return(new Date(y,m-1,d).getDay()+1)%7};
function g2j(s){let[gy,gm,gd]=s.split('-').map(Number);const g=[0,31,59,90,120,151,181,212,243,273,304,334],g2=gm>2?gy+1:gy;
 let days=355666+365*gy+Math.floor((g2+3)/4)-Math.floor((g2+99)/100)+Math.floor((g2+399)/400)+gd+g[gm-1];
 let jy=-1595+33*Math.floor(days/12053);days%=12053;jy+=4*Math.floor(days/1461);days%=1461;
 if(days>365){jy+=Math.floor((days-1)/365);days=(days-1)%365}
 return days<186?[jy,1+Math.floor(days/31),1+days%31]:[jy,7+Math.floor((days-186)/30),1+(days-186)%30]}
function j2g(jy,jm,jd){jy+=1595;let days=-355668+365*jy+Math.floor(jy/33)*8+Math.floor((jy%33+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);
 let gy=400*Math.floor(days/146097);days%=146097;if(days>36524){gy+=100*Math.floor(--days/36524);days%=36524;if(days>=365)days++}
 gy+=4*Math.floor(days/1461);days%=1461;if(days>365){gy+=Math.floor((days-1)/365);days=(days-1)%365}
 let gd=days+1;const ml=[0,31,(gy%4===0&&gy%100!==0)||gy%400===0?29:28,31,30,31,30,31,31,30,31,30,31];let gm=1;while(gm<13&&gd>ml[gm]){gd-=ml[gm];gm++}
 return gy+'-'+pad(gm)+'-'+pad(gd)}
const mlen=(y,m)=>m<7?31:m<12?30:g2j(j2g(y,12,30))[1]===12?30:29;
const mkey=s=>{const j=g2j(s);return j[0]*12+j[1]-1};
const mname=k=>mo(k%12)+' '+fd(Math.floor(k/12));
const dname=s=>{const j=g2j(s);return fd(j[2])+' '+mo(j[1]-1)+(j[0]===g2j(today())[0]?'':' '+fd(j[0]))};
const dfull=s=>{const j=g2j(s),r=s===today()?L('امروز')+CM():s===plus(today(),-1)?L('دیروز')+CM():(EN?WDE[wday(s)]+', ':WD[wday(s)]+' ');return r+fd(j[2])+' '+mo(j[1]-1)+' '+fd(j[0])};

/* ---------- داده‌ها ---------- */
const K='hesab-khane-v1',CK='hesab-khane-cloud-v1'; // اطلاعات این گوشی / نسخه‌ی گوشی از حساب مشترک
let C=null,S; // C: اتصال حساب مشترک (sync.js) یا null
// یادآور: date موعد بعدی، rep تکرار (m ماهانه، y سالانه، خالی یک‌بار)، day روز شمسی ثابت، n تعداد باقی‌مانده (۰ = نامحدود)
const goodRem=l=>(Array.isArray(l)?l:[]).filter(r=>r&&/^[\w-]{1,40}$/.test(r.id)&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&String(r.title||'').trim()).map(r=>({id:String(r.id),title:String(r.title).slice(0,40),a:Math.min(Math.max(+r.a||0,0),999999999999),date:r.date,rep:r.rep==='m'||r.rep==='y'?r.rep:'',day:Math.min(Math.max(+r.day||1,1),31),n:Math.min(Math.max(Math.floor(+r.n)||0,0),999),cat:String(r.cat||'سایر').slice(0,40)}));
const norm=s=>({tx:s.tx.map(t=>({...t,id:String(t.id),by:String(t.by),at:t.at||+t.id||0})),members:s.members.map(m=>({...m,id:String(m.id)})),budget:+s.budget||0,lastBy:String(s.lastBy??''),cats:goodCats(s.cats),rem:goodRem(s.rem),plan:goodPlan(s.plan),own:goodOwn(s.own)});
const good=s=>s&&Array.isArray(s.tx)&&Array.isArray(s.members)&&s.members.length;
function loadLocal(){let s;try{s=JSON.parse(localStorage.getItem(K))}catch(e){}return norm(good(s)?s:{tx:[],members:[{id:1,name:'من'}],budget:0,lastBy:1})}
try{const c=window.FIREBASE_CONFIG&&JSON.parse(localStorage.getItem(CK));if(c&&good(c.S)){S=norm(c.S);delete c.S;C=c}}catch(e){}
if(!S)S=loadLocal();
const who=id=>S.members.find(m=>m.id===id)?.name||L('عضو حذف‌شده');
const defBy=()=>(C&&S.members.find(m=>m.uid===C.uid)||S.members.find(m=>m.id===S.lastBy)||S.members[0]).id;
const newId=()=>Date.now()+'-'+Math.random().toString(36).slice(2,8);
let undo=null,tt;
// پنجره‌ی باز روی همه‌چیز است؛ پیام باید داخل همان برود تا دیده شود
const toastIn=()=>{const t=$('#toast'),to=D.open?D:document.body;if(t.parentNode!==to)to.append(t)};
const toast=(m,u)=>{undo=u||null;toastIn();const t=$('#toast');t.firstElementChild.textContent=m;t.lastElementChild.hidden=!u;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),5000)};
const save=()=>{try{localStorage.setItem(C?CK:K,JSON.stringify(C?{...C,S}:S));return true}catch(e){return false}};
function diff(a,b){const o=[];for(const k of['tx','members','rem','plan','own']){const x=new Map(a[k].map(v=>[v.id,v])),y=new Map(b[k].map(v=>[v.id,v]));
  for(const[id,v]of y)if(JSON.stringify(x.get(id))!==JSON.stringify(v))o.push({k,id,old:x.get(id),new:v});for(const[id,v]of x)if(!y.has(id))o.push({k,id,old:v})}
 for(const k of['budget','cats'])if(JSON.stringify(a[k]??null)!==JSON.stringify(b[k]??null))o.push({k,old:a[k]??null,new:b[k]??null});return o}
// فقط همان موردهای تغییرکرده ذخیره یا برگردانده می‌شود تا تغییر بقیه‌ی اعضا دست نخورد
function change(msg,fn,noUndo){const prev=JSON.parse(JSON.stringify(S));fn();const ops=diff(prev,S),ok=save();if(C)push(ops);render();
 ok?toast(msg,noUndo?null:()=>{const inv=ops.map(o=>({...o,old:o.new,new:o.old}));for(const o of inv){if(o.k==='budget'||o.k==='cats')S[o.k]=o.new;else{S[o.k]=S[o.k].filter(v=>v.id!==o.id);if(o.new)S[o.k].push(o.new)}}save();if(C)push(inv);render()}):toast(L('ذخیره نشد! حافظه‌ی گوشی در دسترس نیست'))}

/* ---------- صفحه‌ها ---------- */
let tab='home',mk=mkey(today()),q='',ft='',fu='';
const inM=k=>S.tx.filter(t=>mkey(t.date)===k);
const order=a=>a.slice().sort((x,y)=>y.date.localeCompare(x.date)||(y.at||0)-(x.at||0));
const row=(t,day)=>{const c=catOf(t.type,t.cat);return`<button class="tx" data-act="edit" data-id="${esc(t.id)}"><span class="ic" style="--c:${c[2]}">${ic(c[1])}</span><span class="t"><b>${esc(catName(t.type,t.cat))}</b><small>${esc([day?dname(t.date):'',S.members.length>1?who(t.by):'',(x=>x?t.type==='out'?L('از پول شخصی'):L('در حساب شخصی'):alOf(t.id)?L('ماهیانه'):'')(meOn()&&linkOf(t.id)),digits(t.desc||'')].filter(Boolean).join(CM()))}</small></span><span class="m ${t.type}">${sg(t.type==='in'?'+':'−',t.a)}</span></button>`};
const empty=(i,m)=>`<div class="empty">${ic(i)}<span>${m}</span></div>`;
const month=()=>`<div class="month"><button data-act="mon" data-d="-1" aria-label="${L('ماه قبل')}">${ic('right')}</button><b>${mname(mk)}</b><button data-act="mon" data-d="1" aria-label="${L('ماه بعد')}"${mk>=Math.max(mkey(today()),...S.tx.map(t=>mkey(t.date)),...moves().map(t=>mkey(t.date)))?' disabled':''}>${ic('left')}</button></div>`;
const group=(a,f)=>{const o=new Map;a.forEach(t=>o.set(f(t),(o.get(f(t))||0)+t.a));return[...o].sort((x,y)=>y[1]-x[1])};
const pct=(v,t)=>fd(Math.round(v/t*100))+'%';

const listBody=()=>`<div class="wrap" style="margin-top:8px"><label class="find">${ic('search')}<input id="q" type="search" enterkeyhint="search" placeholder="${L('جستجو در این ماه')}" value="${esc(q)}" autocomplete="off"></label>
 <div class="chips">${[['',L('همه')],['out',L('هزینه')],['in',L('درآمد')],...(ft==='mv'||moves().length?[['mv',L('قلک و اعضا')]]:[])].map(([v,l])=>`<button class="chip${ft===v?' on':''}" data-act="ft" data-v="${v}">${l}</button>`).join('')}${S.members.length>1?S.members.map(m=>`<button class="chip${fu===m.id?' on':''}" data-act="fu" data-v="${esc(m.id)}">${esc(m.name)}</button>`).join(''):''}</div><div id="rows" class="wrap" style="padding:0">${rows()}</div></div>`;
let setT='h';
const V={
home(){if(meView())return mePage();const h=HOME[skin()](homeParts()).replace('<header class="pt">','<header class="pt">'+accSeg());return desk()?`<div class="pane"><div>${h}</div><aside aria-label="${L('تراکنش‌ها')}"><header class="pt"><h1>${L('تراکنش‌ها')}</h1></header>${listBody()}</aside></div>`:h},
list(){return`<header class="pt"><h1>${L('تراکنش‌ها')}</h1>${month()}</header>${listBody()}`},
rep(){const a=inM(mk),o=a.filter(t=>t.type==='out'),so=sum(a,'out'),si=sum(a,'in'),c=group(o,t=>t.cat),m=group(o,t=>t.by);
 return`<header class="pt"><h1>${L('گزارش')}</h1>${month()}</header><div class="wrap" style="margin-top:8px">
 <section class="card"><small>${si>=so?L('پس‌انداز این ماه'):L('کسری این ماه')}</small><p style="font-size:calc(30px*var(--fn));font-weight:800;line-height:1.4" class="${si>=so?'in':'out'}" data-n="sav">${fa(Math.abs(si-so))} <small>${L('تومان')}</small></p></section>
 ${sumCard()}<section class="card">${sixCard()}</section>${flowCard()}${trendCard()}${debtRep()}${heat()}
 <section class="card"><div class="head"><h2>${L('هزینه‌ها به تفکیک دسته')}</h2></div>${share_(c,so)}${c.map(([n,v])=>{const x=catOf('out',n);return x[5]?limBar(x,v):`<div class="bar" style="--c:${x[2]}"><span class="ic">${ic(x[1])}</span><div><p><span>${esc(catName('out',n))}</span><span>${fa(v)}</span></p><div class="track"><i style="width:${v/c[0][1]*100}%"></i></div><small>${L('{0} از هزینه‌ها',pct(v,so))}</small></div></div>`}).join('')||empty('chart',L('در این ماه هزینه‌ای ثبت نشده است.'))}</section>
 ${m.length?`<section class="card"><div class="head"><h2>${L('سهم هر عضو از هزینه')}</h2></div>${m.map(([id,v])=>`<div class="bar" style="--c:var(--act)"><span class="av">${esc([...who(id)][0])}</span><div><p><span>${esc(who(id))}</span><span>${fa(v)}</span></p><div class="track"><i style="width:${v/m[0][1]*100}%"></i></div><small>${L('{0} از هزینه‌ها',pct(v,so))}</small></div></div>`).join('')}</section>`:''}<section class="card"><button class="set" data-act="xls">${ic('bills')}<span>${L('خروجی اکسل')}<small>${L('فهرست تراکنش‌ها و خلاصه‌ی ماه‌ها')}</small></span>${ic('left')}</button></section></div>`},
// دو بخش جدا: h کارهای خانه (برای همه‌ی اعضا یکی است) و a خود برنامه (بیشترش فقط همین گوشی)
set(){const h=setT==='h';return`<header class="pt"><h1>${L('تنظیمات')}</h1></header><div class="wrap" style="margin-top:8px"><div class="seg sett">${[['h','home',L('امور خانه')],['a','gear',L('خود برنامه')]].map(([v,i,l])=>`<button data-act="setT" data-v="${v}" class="${setT===v?'on':''}" aria-pressed="${setT===v}">${ic(i)}${l}</button>`).join('')}</div>${h?`
 ${window.FIREBASE_CONFIG?`<section class="card"><button class="set" data-act="share0">${ic('home')}<span>${L('حساب خانه و دعوت عضو')}<small>${waiting()?L('در انتظار اینترنت'):live?L('وصل و هماهنگ'):L('در حال وصل شدن')}</small></span>${ic('left')}</button></section>`:''}
 <section class="card"><div class="head"><h2>${L('اعضای خانه')}</h2></div>${S.members.map(m=>`<button class="set" data-act="member" data-id="${esc(m.id)}"><span class="av">${esc([...m.name][0])}</span><span>${esc(m.name)}${C&&m.uid?`<small>${m.uid===C.uid?L('شما'):L('وصل به حساب خانه')}</small>`:''}</span>${ic('left')}</button>`).join('')}<button class="set" data-act="member" data-id="0">${ic('user')}<span>${L('افزودن عضو')}</span></button></section>
 <section class="card"><div class="head"><h2>${L('خرج و برنامه‌ی ماه')}</h2></div><button class="set" data-act="budget">${ic('target')}<span>${L('بودجه ماهانه')}<small>${S.budget?L('{0} تومان',fa(S.budget)):L('تعیین نشده')}</small></span>${ic('left')}</button><button class="set" data-act="cats" data-v="out">${ic('tag')}<span>${L('دسته‌های هزینه و درآمد')}<small>${L('افزودن، تغییر نام و حذف')}</small></span>${ic('left')}</button><button class="set" data-act="rems">${ic('bell')}<span>${L('یادآورها')}<small>${S.rem.length?L('{0} یادآور',fd(S.rem.length)):L('قسط، شارژ ساختمان، قبض و…')}</small></span>${ic('left')}</button></section>
 <section class="card"><div class="head"><h2>${L('پس‌انداز و بدهی')}</h2></div><button class="set" data-act="piggy">${ic('piggy')}<span>${L('قلک')}<small>${pigSet()}</small></span>${ic('left')}</button><button class="set" data-act="goals">${ic('target')}<span>${L('هدف‌های پس‌انداز')}<small>${plans(true).length?L('{0} هدف',fd(plans(true).length)):L('برای سفر، خرید و…')}</small></span>${ic('left')}</button><button class="set" data-act="debts">${ic('coins')}<span>${L('بدهی و طلب')}<small>${plans(false).length?L('{0} مورد',fd(plans(false).length)):L('قرضی که گرفته یا داده‌اید')}</small></span>${ic('left')}</button></section>`:`
 <section class="card"><div class="head"><h2>${L('ظاهر برنامه')}</h2></div>${skinSeg()}${skin()==='night'?'':`<div class="seg th">${[['light','sun',L('روشن')],['dark','moon',L('تیره')],['','auto',L('مثل گوشی')]].map(([v,i,l])=>`<button data-act="theme" data-v="${v}" class="${theme()===v?'on':''}" aria-pressed="${theme()===v}">${ic(i)}${l}</button>`).join('')}</div>`}<div class="pal" style="margin-top:10px">${PAL.map(([v,l,c])=>[v,L(l),c||SKINS.find(x=>x[0]===skin())[4]]).map(([v,l,c])=>`<button data-act="color" data-v="${v}" class="${pal()===v?'on':''}" aria-pressed="${pal()===v}"><i style="background:${c}"></i>${l}</button>`).join('')}</div><div class="head" style="margin-top:14px"><h2>${L('اندازه‌ی نوشته‌ها')}</h2></div>${sizeSeg()}<div class="head" style="margin-top:14px"><h2>${L('زبان')}</h2></div>${langSeg()}<small>${L('این تنظیم‌ها فقط برای همین گوشی است.')}</small></section>
 ${C?`<section class="card"><div class="head"><h2>${L('حساب کاربری و قفل')}</h2></div><button class="set" data-act="lockSet">${ic('finger')}<span>${L('قفل برنامه')}<small>${LS.get('hesab-khane-lock')?L('فعال'):L('خاموش؛ باز شدن با چهره یا اثر انگشت')}</small></span>${ic('left')}</button><button class="set" data-act="pwF">${ic('key')}<span>${L('تغییر رمز')}<small>${L('رمز ورود به حساب خودتان')}</small></span>${ic('left')}</button><button class="set out" data-act="outQ">${ic('exit')}<span>${L('خروج از حساب')}<small>${L('فقط از همین گوشی')}</small></span>${ic('left')}</button></section>`:''}
 <section class="card"><div class="head"><h2>${L('پیامک بانک')}</h2></div>${saRow()}</section>
 <section class="card"><div class="head"><h2>${L('پشتیبان و خروجی')}</h2></div><button class="set" data-act="xls">${ic('bills')}<span>${L('خروجی اکسل')}<small>${L('فهرست تراکنش‌ها و خلاصه‌ی ماه‌ها')}</small></span>${ic('left')}</button><button class="set" data-act="backup">${ic('share')}<span>${L('گرفتن پشتیبان')}<small>${lsJ(BKK)?.d?L('آخرین بار: {0}',dname(lsJ(BKK).d)):L('هنوز گرفته نشده')}</small></span>${ic('left')}</button><button class="set" data-act="restore">${ic('restore')}<span>${L('بازیابی پشتیبان')}<small>${C?L('برگرداندن چیزهای پاک‌شده'):L('برگرداندن اطلاعات روی این گوشی')}</small></span>${ic('left')}</button></section>
 <p style="padding:0 8px"><small>${C?L('اطلاعات در حساب مشترک خانه ذخیره می‌شود و همه‌ی اعضای آن می‌بینند.'):L('اطلاعات فقط روی همین گوشی ذخیره می‌شود. با پاک کردن برنامه، اطلاعات هم پاک می‌شود؛ هر چند وقت یک بار پشتیبان بگیرید.')}</small></p>`}</div>`}};
const day_=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())},hm_=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
function note(){if(!window.FIREBASE_CONFIG)return'';const b=(t,s,l)=>`<section class="card"><div class="head" style="margin:0"><p style="font-weight:600">${t}<br><small style="font-weight:400">${s}</small></p><button data-act="share0">${l}</button></div></section>`;
 if(C&&!waiting()&&lost())return b(L('گوشی به حساب خانه وصل نیست'),(C.ok?L('آخرین هماهنگی: {0}',dname(day_(C.ok))+' '+hm_(C.ok))+'. ':'')+L('ثبت‌های تازه‌ی بقیه بعد از وصل شدن می‌آید.'),L('وصل شدن'));
 return C&&waiting()&&(!live||stuck()||!navigator.onLine)?b(L('{0} تغییر در انتظار اینترنت',fd(waiting())),L('روی گوشی ذخیره شده و خودکار فرستاده می‌شود.'),L('وضعیت')):''}
function rows(){const s=digits(q.trim()),a=order([...(ft==='mv'?[]:inM(mk)),...(ft&&ft!=='mv'?[]:moves().filter(x=>!x.hid&&mkey(x.date)===mk))]).filter(t=>(!ft||ft==='mv'||t.type===ft)&&(!fu||t.by===fu)&&(!s||digits(t.act?t.t+' '+t.s.join(' ')+' '+t.v:(t.desc||'')+' '+catName(t.type,t.cat)+' '+t.a).includes(s)));
 const g=new Map;a.forEach(t=>g.set(t.date,[...(g.get(t.date)||[]),t]));
 return[...g].map(([d,l])=>{const n=sum(l,'in')-sum(l,'out');return`<div class="day"><span>${dfull(d)}</span><span>${l.some(t=>!t.act)?sg(n>0?'+':n<0?'−':'',n):''}</span></div><section class="card">${l.map(t=>anyRow(t)).join('')}</section>`}).join('')||empty('search',s||ft||fu?L('چیزی با این جستجو پیدا نشد.'):L('در این ماه چیزی ثبت نشده است.'))}
let navKey='';
function render(){if(window.FIREBASE_CONFIG&&(!C||need))return;$('#nav').hidden=false;H.classList.toggle('dk',desk());const tb=tabOf();$('#view').innerHTML=V[tb]();
 $('#nav').dataset.tab=tb;const nk=skin()+EN;if(navKey===nk)$('#nav').querySelectorAll('[data-act=tab]').forEach(b=>{const on=b.dataset.v===tb;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});else{navKey=nk;$('#nav').innerHTML=`<div class="nb"><span>${LOGO(34)}</span><b>${L('حساب خانه')}</b></div>`+[['home','home',L('خانه')],['list','list',L('تراکنش‌ها')],0,['rep','chart',L('گزارش')],['set','gear',L('تنظیمات')]].map(x=>x?`<button data-act="tab" data-v="${x[0]}" class="${tb===x[0]?'on':''}"${tb===x[0]?' aria-current="page"':''}>${ic(x[1])}<span>${x[2]}</span></button>`:`<button class="add" data-act="new" data-v="out" aria-label="${L('ثبت تراکنش')}">${ic('plus')}<span>${EN?'Add':'ثبت'}</span></button>`).join('')+[['piggy','piggy',L('قلک')],['debts','coins',L('بدهی و طلب')],['goals','target',L('هدف‌های پس‌انداز')],['rems','bell',L('یادآورها')],['sms','sms',L('از پیامک')]].map(x=>`<button class="x" data-act="${x[0]}">${ic(x[1])}<span>${x[2]}</span></button>`).join('')}
 animate()}

/* ---------- برگه‌ها ---------- */
const D=$('#sheet');let F=null,P=null,SMS=[];sheetMotion();
const top_=(t,back)=>`<div class="sh">${back?`<button data-act="${back}" aria-label="${L('بازگشت')}">${ic('right')}</button>`:'<span class="gap"></span>'}<h2>${t}</h2><button data-act="close" aria-label="${L('بستن')}">${ic('x')}</button></div>`;
const open=(h,full)=>{const t=$('#toast');document.body.append(t);D.className=full?'full':'';D.innerHTML=h;if(!D.open){t.classList.remove('on');D.showModal()}else if(t.classList.contains('on'))D.append(t)};
const LOGO=n=>`<svg class="logo" viewBox="96 78 320 320" width="${n}" height="${n}" aria-hidden="true"><path d="M256 124 394 238V368H118V238Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/><g fill="none" stroke-width="34"><circle cx="256" cy="284" r="62" stroke="var(--brand)"/><path d="M256 222a62 62 0 0 1 53.7 93" stroke="#ffb53a"/></g></svg>`;
const PAL=[['','اصلی',''],['blue','آبی','#2456e0'],['violet','بنفش','#6a3fe0'],['black','مشکی','#1b1d23'],['rose','سرخابی','#b91f57'],['teal','سبز','#0b5f58']],pal=()=>{try{return localStorage.getItem('hesab-khane-color')||''}catch(e){return''}};
const langSeg=()=>`<div class="seg">${[['fa','فارسی'],['en','English']].map(([v,l])=>`<button data-act="lang" data-v="${v}" lang="${v}" class="${(EN?'en':'fa')===v?'on':''}" aria-pressed="${(EN?'en':'fa')===v}">${l}</button>`).join('')}</div>`;
const size=()=>{try{return localStorage.getItem('hesab-khane-size')||''}catch(e){return''}},sizeSeg=()=>`<div class="seg sz">${[['s',14,'کوچک'],['',17,'معمولی'],['l',21,'بزرگ'],['x',25,'خیلی بزرگ']].map(([v,n,l])=>`<button data-act="size" data-v="${v}" class="${size()===v?'on':''}" aria-pressed="${size()===v}"><i style="font-size:${n}px" aria-hidden="true">${EN?'A':'آ'}</i>${L(l)}</button>`).join('')}</div>`;
const theme=()=>{try{return localStorage.getItem('hesab-khane-theme')||''}catch(e){return''}};
const catName_=c=>{const b=String(c[0]).split('~')[0];return c[3]||(EN&&b===c[0]&&CATE[b])||b};
const top0=()=>{$('#view').scrollTop=0};
const close=()=>{if(D.contains(document.activeElement))document.activeElement.blur();D.close()};
D.addEventListener('close',()=>{settle();if(D.open)return;toastIn();D.innerHTML='';F=P=E=null;SMS=[]});
D.addEventListener('click',e=>{const r=D.getBoundingClientRect();if(e.target===D&&(e.clientY<r.top||desk()&&(e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)))close()});

function form(){if(F.sv)return pigForm();if(F.plan)return planForm();if(F.rem)return remForm();const c=cats(F.type);if(F.cat&&!c.some(x=>x[0]===F.cat))c.unshift(catOf(F.type,F.cat));
 open(top_(F.id?L('ویرایش تراکنش'):L('تراکنش جدید'))+`<div class="sb"><div class="seg">${[['out',L('هزینه')],['in',L('درآمد')]].map(([v,l])=>`<button data-act="type" data-v="${v}" class="${F.type===v?'on':''}" aria-pressed="${F.type===v}">${l}</button>`).join('')}</div>${oftenRow()}
 <div class="amt"><input id="amt" inputmode="${skin()==='pay'?'none':'numeric'}" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}" value="${F.a?fa(F.a):''}"><small>${L('تومان')}</small></div>${acForm()}
 ${F.fo==='t'||F.fo==='a'&&F.type==='in'?'':`<div><span class="lb">${L('دسته')}</span><div class="cats">${c.map(x=>`<button data-act="cat" data-v="${esc(x[0])}" style="--c:${x[2]}" class="${F.cat===x[0]?'on':''}" aria-pressed="${F.cat===x[0]}"><span class="ic">${ic(x[1])}</span>${esc(catName(F.type,x[0]))}</button>`).join('')}</div></div>`}
 <button class="fld" data-act="date">${ic('cal')}<span>${dfull(F.date)}</span>${ic('left')}</button>
 ${S.members.length>1&&F.fo!=='p'&&F.fo!=='t'?`<div><span class="lb">${L('چه کسی؟')}</span><div class="chips" style="margin-inline:-18px;padding-inline:18px">${S.members.map(m=>`<button class="chip${F.by===m.id?' on':''}" data-act="by" data-v="${esc(m.id)}">${esc(m.name)}</button>`).join('')}</div></div>`:''}
 <label class="fld">${ic('pencil')}<input id="desc" maxlength="100" placeholder="${L('توضیح (اختیاری)')}" autocomplete="off" value="${esc(F.desc)}"></label></div>${keypad()}
 <div class="sf">${F.id?`<button class="btn del" data-act="del" aria-label="${L('حذف تراکنش')}">${ic('trash')}</button>`:''}<button class="btn" data-act="save">${F.id?L('ذخیره تغییرات'):L('ثبت')}</button></div>`,1)}
const redraw=()=>{const y=D.querySelector('.sb').scrollTop;form();D.querySelector('.sb').scrollTop=y};

function cal(){const n=mlen(P.y,P.m),off=wday(j2g(P.y,P.m,1)),t=today();
 const body=P.pick?`<div class="mons">${(EN?MONE:MON).map((x,i)=>`<button data-act="cm" data-v="${i+1}" class="${P.m===i+1?'on':''}">${x}</button>`).join('')}</div>`
 :`<div class="grid">${(EN?['Sa','Su','Mo','Tu','We','Th','Fr']:['ش','ی','د','س','چ','پ','ج']).map((x,i)=>`<span class="${i===6?'fri':''}" aria-label="${(EN?WDE:WD)[i]}">${x}</span>`).join('')}${Array.from({length:n},(_,i)=>{const s=j2g(P.y,P.m,i+1);return`<button data-act="day" data-v="${s}"${i?'':` style="grid-column-start:${off+1}"`} aria-label="${dfull(s)}" class="${[s===F.date&&'on',s===t&&'today',(off+i)%7===6&&'fri'].filter(Boolean).join(' ')}">${fd(i+1)}</button>`}).join('')}</div>`;
 open(top_(L('انتخاب تاریخ'),'back')+`<div class="sb"><div class="chips" style="margin-inline:-18px;padding-inline:18px">${(F.rem||F.plan?[[L('امروز'),0],[L('فردا'),1],[L('یک هفته بعد'),7]]:[[L('امروز'),0],[L('دیروز'),-1],[L('پریروز'),-2]]).map(([l,d])=>`<button class="chip${plus(t,d)===F.date?' on':''}" data-act="day" data-v="${plus(t,d)}">${l}</button>`).join('')}</div>
 <div class="cal"><div class="month"><button data-act="cn" data-d="-1" aria-label="${P.pick?L('سال قبل'):L('ماه قبل')}">${ic('right')}</button><button class="ttl" data-act="cp">${P.pick?'':mo(P.m-1)+' '}${fd(P.y)}${ic('down')}</button><button data-act="cn" data-d="1" aria-label="${P.pick?L('سال بعد'):L('ماه بعد')}">${ic('left')}</button></div>${body}</div></div>`,1)}

const ask=(title,html,btn,act,extra='')=>open(top_(title)+`<div class="sb">${html}</div><div class="sf">${extra}<button class="btn" data-act="${act}">${btn}</button></div>`);

/* ---------- پیامک بانک ---------- */
/* ---------- پیامک بانک: به قالب بانک خاصی وابسته نیست ----------
   هر خط یکی از این‌هاست: مبلغ (A)، مانده (B)، تاریخ (D)، ساعت (T)، رمز (O) یا متن. تراکنش = یک مبلغ که قبل از مبلغ بعدی مانده یا تاریخ دارد؛ پیامک رمز کنار می‌رود. */
const NUM='(\\d{1,3}(?:,\\d{3})+|\\d{4,12})',RX={
 otp:/رمز\D{0,25}\d{4,}|رمز\s*(پویا|دوم|یک ?بار)|کد\s*(تا[یئ]ید|فعال|ورود)|در حال بررسی|در انتظار/,bal:/(مانده|موجودی)(\D*\d|[\s:]*\*{2})/,skip:/ر[ُ]?ند شد|سقف|حداقل|حداکثر/,
 out:/برداشت|پرید|کسر|خرید|(^|[^ز])پرداخت|بازپرداخت\s*(تسهیلات|وام|قسط|اقساط)|بدهکار|انتقال از/,in:/واریز|نشست|افزایش|بستانکار|دریافت|بازپرداخت|عودت|برگشت وجه|انتقال به حساب شما/,
 via:/(^|\s)(از|به)\s+(حساب|کارت|سپرده)/,
 pre:new RegExp('(^|[^\\d,.])([+\\-−])\\s*'+NUM+'(?![\\d,])'),post:new RegExp('(^|[^\\d,.])'+NUM+'\\s*([+\\-−])(?!\\s*\\d)'),
 unit:new RegExp('(^|[^\\d,.])'+NUM+'\\s*(ریال|تومان)'),key:/(برداشت|واریز|خرید|انتقال|پرداخت|مبلغ|کسر|پایا|ساتنا|حقوق|سود|قبض|قسط)\D{0,30}?(\d{1,3}(?:,\d{3})+)/};
function smsDate(l){const now=g2j(today()),ok=(y,m,d)=>{if(m>12&&d<=12)[m,d]=[d,m];return m>=1&&m<=12&&d>=1&&d<=31?j2g(y,m,d):null},md=(m,d)=>{const g=ok(now[0],m,d);return g&&g>today()?ok(now[0]-1,m,d):g};let x;
 if(x=/(1[34]\d\d)[\/.\-](\d{1,2})[\/.\-](\d{1,2})/.exec(l))return[ok(+x[1],+x[2],+x[3]),x];
 if(x=/(?:^|[^\d,\/.])(0\d|9\d)([\/.\-])(\d{1,2})\2(\d{1,2})(?![\d:])/.exec(l))return[ok((x[1][0]==='9'?1300:1400)+ +x[1],+x[3],+x[4]),x];
 if(x=/(?:^|[^\d,])(0\d)(\d\d)(\d\d)\s*[-_ ]\s*\d\d:?\d\d(?!\d)/.exec(l))return[ok(1400+ +x[1],+x[2],+x[3]),x];
 if(x=/(?:^|[^\d,\/.])(\d{1,2})[\/.](\d{1,2})(?=[\s_\-]+\d{1,2}:\d\d)/.exec(l)||/^(\d{1,2})\/(\d{1,2})$/.exec(l))return[md(+x[1],+x[2]),x];
 if(x=/(?:^|[^\d,])(\d\d)(\d\d)(?=\s*[-_ ]\s*\d{1,2}:\d\d)/.exec(l))return[md(+x[1],+x[2]),x];return[null]}
function smsLine(t){const r={t},d=smsDate(t),tm=/(?:^|\D)([01]?\d|2[0-3]):([0-5]\d)(?!\d*,)/.exec(t);
 if(RX.otp.test(t))return{...r,O:1};
 if(d[0])r.D=d[0];if(tm)r.T=pad(tm[1])+':'+tm[2];if(RX.bal.test(t))return{...r,B:1};if(RX.skip.test(t)||/کارمزد/.test(t)&&!/برداشت|مبلغ|خرید|انتقال/.test(t))return r;
 const s=(d[0]?t.replace(d[1][0],' '):t).replace(/\d{1,2}:\d\d(:\d\d)?/g,' ').replace(/(معادل|برابر)\D{0,6}[\d,]+\s*(ریال|تومان)?/g,' ');let x,a,sign='',toman=/تومان/.test(s);
 const bare=v=>/,/.test(v)||/^[\s:+\-−\d]*$/.test(s)||/ریال|تومان/.test(s);
 if((x=RX.pre.exec(s))&&bare(x[3])){a=x[3];sign=x[2]}else if((x=RX.post.exec(s))&&bare(x[2])){a=x[2];sign=x[3]}else if(x=RX.unit.exec(s))a=x[2];else if(x=RX.key.exec(s))a=x[2];
 if(a&&+a.replace(/,/g,'')){r.A=+a.replace(/,/g,'')*(toman?10:1);r.sign=sign}return r}
// دسته فقط وقتی حدس زده می‌شود که خود پیامک گفته باشد
const guess=(t,s)=>t==='in'?/حقوق/.test(s)?'حقوق':/یارانه/.test(s)?'یارانه':'سایر':/قسط|اقساط|تسهیلات|وام/.test(s)?'اقساط و وام':/قبض|قبوض/.test(s)?'قبوض':'سایر';
function parseSms(raw,day,clock){ // day و clock: زمان رسیدن پیامک، برای وقتی که در متن نیامده
 const txt=digits(raw).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u00a0]/g,' ').replace(/(\d)[٬،](?=\d{3})/g,'$1,').replace(/(^|[^\d.,])(\d{1,3}(?:\.\d{3})+)(?=\s*(ریال|تومان))/g,(_,p,n)=>p+n.replace(/\./g,',')).replace(/([^\n])((?:مانده|موجودی)(?:\D{0,20}\d|[\s:]*\*{2}))/g,'$1\n$2'),out=[];
 for(const part of txt.split(/^\s*[-—=_*]{3,}\s*$/m)){const L=part.split('\n').map(x=>x.trim()).filter(Boolean).map(smsLine),end=l=>l.D||l.B||l.T||l.O;
  // چند مبلغ پشت سر هم بدون مانده و تاریخ، یک پیامک است؛ مبلغ علامت‌دار مهم‌تر است
  const g=[];L.forEach((l,i)=>{if(!l.A)return;const p=g[g.length-1];if(p!=null&&!end(L[p])&&!L.slice(p+1,i).some(end)){if(l.sign&&!L[p].sign)g[g.length-1]=i}else g.push(i)});
  if(!g.length)continue;const first=!L.slice(g[g.length-1]).some(l=>l.D)&&L.slice(0,g[0]).some(l=>l.D); // تاریخ اول پیامک می‌آید
  let from=0;g.forEach((i,n)=>{const nx=g[n+1]??L.length,m=L[i];let h=i;while(h>from&&(!end(L[h-1])||(first&&!L[h-1].B)||(L[h-1].O)))h--;
   let e=i,seen=!!(m.D||m.B);for(let k=i+1;k<nx;k++){const l=L[k];if(l.O&&seen)break;if(first&&l.D)break;if(end(l)){e=k;if(l.D||l.B)seen=true;if(l.O)break}}
   const head=L.slice(h,i),tail=L.slice(i,e+1),all=[...head,...tail];from=e+1;if(all.some(l=>l.O)||!all.some(l=>l.D||l.B))return;
   const own=m.t,ctx=[...head.map(l=>l.t),...tail.filter(l=>!l.B).map(l=>l.t)].join('\n'),dir=s=>{const o=s.search(RX.out),y=s.search(RX.in);return o<0&&y<0?null:y<0||(o>=0&&o<=y)?'out':'in'};
   const type=m.sign?(m.sign==='+'?'in':'out'):dir(own)||dir(ctx)||(v=>v&&(v[2]==='از'?'out':'in'))(RX.via.exec(ctx)),date=(all.find(l=>l.D)||{}).D||day||today(),time=(tail.find(l=>l.T)||head.find(l=>l.T)||{}).T||(all.some(l=>l.D)?'':clock)||'';
   const lab=(/^([^\d:+\-−]{2,30}?)\s*:\s*[+\-−\d]/.exec(own)||[])[1],title=(lab&&!/^(مبلغ|حساب|کارت)/.test(lab)?lab:((head.map(l=>l.t).join('\n')+'\n'+own).match(/(برداشت|واریز|خرید|انتقال|پرداخت)[^\d\n:+\-]*/)||[type==='in'?'واریز':type?'برداشت':''])[0]).trim().replace(/\s*(مبلغ|از|به)$/,'').slice(0,40);
   const shop=smsShop(ctx),peer=smsPeer(type||'out',ctx+'\n'+own),bank=(/بانک\s+[^\s\d:]+(?: ایران| مهر ایران)?/.exec(ctx)||[(head.find(l=>!/[\d@#]/.test(l.t)&&l.t.length<=20&&!RX.out.test(l.t)&&!RX.in.test(l.t)&&!/عزیز|گرامی|حساب|انتقال/.test(l.t))||{t:''}).t])[0];
   const key=date+'|'+time+'|'+m.A+'|'+(type||'?');
   out.push({type:type||'out',ask:!type,a:Math.round(m.A/10),date,time,key,keys:lKeys(type||'out',Math.round(m.A/10),shop||title,peer),cat:learnt(type||'out',lKeys(type||'out',Math.round(m.A/10),shop||title,peer))||(g=>cats(type||'out').some(c=>c[0]===g)?g:OTHER)(guess(type,ctx)),desc:[shop||title,bank,time&&fd(time)].filter((x,i,l)=>x&&l.indexOf(x)===i).join('، '),...acDef(bank),dup:smsKnown(key)||out.some(t=>t.key===key)})})}
 return out}
const COLORS=['#d9622b','#cf3f55','#c2478f','#7a58c1','#4a5fc1','#2f6fb5','#0f8494','#0f8a5f','#5a8f1f','#a67c00','#7d6a5b','#6f7f7b'],CICONS=['food','coffee','store','rent','sofa','wrench','bills','bolt','water','flame','wifi','phone','bus','car','fuel','plane','school','book','baby','health','pill','gym','shirt','cut','party','game','gift','paw','tree','heart','shield','bank','piggy','coins','salary','work','laptop','key','tag','other'];
let E=null,catsOff=false; // E: دسته‌ای که ویرایش می‌شود؛ catsOff: قوانین Firebase هنوز ذخیره‌ی دسته‌ها را نمی‌پذیرد
const fullCats=()=>goodCats(JSON.parse(JSON.stringify(S.cats||CATS))),keepCat=()=>{E.name=$('#cN2').value.trim();if($('#cL'))E.lim=num($('#cL').value)};
function catForm(keepY){const y=keepY?D.querySelector('.sb').scrollTop:0;open(top_(E.id?L('ویرایش دسته'):L('دسته‌ی جدید'),'cats')+`<div class="sb"><label class="fld"><span class="ic" style="--c:${E.color};flex:none">${ic(E.icon)}</span><input id="cN2" maxlength="24" autocomplete="off" placeholder="${L('نام دسته')}" aria-label="${L('نام دسته')}" value="${esc(E.name)}"></label><p id="cM" class="out" role="alert"></p>${E.t==='out'?`<div><span class="lb">${L('سقف خرج در ماه (اختیاری)')}</span><label class="fld">${ic('target')}<input id="cL" inputmode="numeric" autocomplete="off" placeholder="${L('بدون سقف')}" aria-label="${L('سقف خرج در ماه (اختیاری)')}" value="${E.lim?fa(E.lim):''}"><small>${L('تومان')}</small></label></div>`:''}
 <div><span class="lb">${L('رنگ')}</span><div class="sw">${COLORS.map(c=>`<button data-act="catC" data-v="${c}" style="background:${c}" class="${c===E.color?'on':''}" aria-label="${L('رنگ')}" aria-pressed="${c===E.color}"></button>`).join('')}</div></div>
 <div><span class="lb">${L('آیکن')}</span><div class="ci" style="--c:${E.color}">${CICONS.map(i=>`<button data-act="catI" data-v="${i}" class="${i===E.icon?'on':''}" aria-label="${L('آیکن')}" aria-pressed="${i===E.icon}"><span class="ic">${ic(i)}</span></button>`).join('')}</div></div>
 ${E.id&&E.id!==OTHER?`<small>${L('با حذف یا تغییر نام، تراکنش‌های قبلی از بین نمی‌روند.')}</small>`:''}</div><div class="sf">${E.id&&E.id!==OTHER?`<button class="btn del" data-act="catD" aria-label="${L('حذف دسته')}">${ic('trash')}</button>`:''}<button class="btn" data-act="catS">${L('ذخیره')}</button></div>`,1);if(keepY)D.querySelector('.sb').scrollTop=y}
function smsList(){const n=SMS.filter(s=>!s.dup&&!s.off).length;$('#smsL').innerHTML=SMS.map((s,i)=>`<div class="sms${s.dup||s.off?' dup':''}"><header><b class="${s.type}">${sg(s.type==='in'?'+':'−',s.a)} <small>${L('تومان')}</small></b><small>${dname(s.date)}${s.time?CM()+fd(s.time):''}</small></header>${s.dup?`<small>${L('قبلاً ثبت شده')}</small>`:`<div class="chips">${[['out',L('هزینه')],['in',L('درآمد')]].map(([v,l])=>`<button class="chip${!s.off&&s.type===v?' on':''}" data-act="stype" data-i="${i}" data-v="${v}">${l}</button>`).join('')}<button class="chip${s.off?' on':''}" data-act="stype" data-i="${i}" data-v="">${L('ثبت نشود')}</button></div>${s.ask&&!s.off?`<small class="out">${L('نوعش در پیامک معلوم نبود؛ خودتان انتخاب کنید.')}</small>`:''}${s.unk?`<small class="out">${L('فرستنده ناشناس است: {0}. اگر بانک شماست، نوع آن را انتخاب کنید.',`<bdi dir="ltr">${esc(s.src)}</bdi>`)}</small>`:''}${s.maybe?`<small class="out">${L('شاید قبلاً دستی ثبت شده باشد.')}</small>`:''}${s.off?'':acSms(s,i)+(s.fo==='t'||s.fo==='a'&&s.type==='in'?'':`<div class="chips">${cats(s.type).map(c=>`<button class="chip${s.cat===c[0]?' on':''}" data-act="scat" data-i="${i}" data-v="${esc(c[0])}">${ic(c[1])}${esc(catName(s.type,c[0]))}</button>`).join('')}</div>`)}`}</div>`).join('')||($('#smsT')?.value.trim()?empty('sms',L('برداشت یا واریزی در این متن پیدا نشد.')):'');
 const b=$('#smsOk');b.hidden=!n&&!saOpen;b.textContent=n?L('ثبت {0} تراکنش',fd(n)):L('رد کردن همه')}

/* ---------- یادآورها: قسط، شارژ ساختمان و… ---------- */
let remOff=false; // قوانین Firebase هنوز یادآورها را نمی‌پذیرد؛ تا آن موقع فقط روی همین گوشی می‌مانند
const RT=[['قسط وام','اقساط و وام'],['شارژ ساختمان','اجاره و مسکن'],['اجاره','اجاره و مسکن'],['قبض','قبوض'],['بیمه','سایر'],['شهریه','بچه‌ها و مدرسه']];
const daysTo=s=>Math.round((Date.parse(s+'T00:00Z')-Date.parse(today()+'T00:00Z'))/864e5);
const dueT=s=>{const n=daysTo(s);return n<0?L('{0} روز گذشته',fd(-n)):n===0?L('امروز'):n===1?L('فردا'):L('{0} روز دیگر',fd(n))};
const nextDue=r=>{let[y,m]=g2j(r.date);if(r.rep==='y')y++;else{y+=m===12?1:0;m=m%12+1}return j2g(y,m,Math.min(r.day,mlen(y,m)))};
const ends=r=>!r.rep||r.n===1,byDue=()=>S.rem.slice().sort((a,b)=>a.date.localeCompare(b.date));
const remRow=r=>{const c=catOf('out',r.cat),n=daysTo(r.date);return`<div class="rem"><button class="tx" data-act="remE" data-id="${esc(r.id)}"><span class="ic" style="--c:${c[2]}">${ic(c[1])}</span><span class="t"><b>${esc(digits(r.title))}</b><small><span class="${n<=0?'out':''}">${dueT(r.date)}</span>${CM()}${dname(r.date)}${r.a?CM()+L('{0} تومان',fa(r.a)):''}</small></span></button><button class="chip" data-act="remP" data-id="${esc(r.id)}">${L('پرداخت شد')}</button></div>`};
function nearRem(){const l=byDue().filter(r=>daysTo(r.date)<=7);return(l.length?`<section class="card"><div class="head"><h2>${L('موعدهای نزدیک')}</h2><button data-act="rems">${L('همه')}</button></div>${l.slice(0,4).map(remRow).join('')}</section>`:'')+homeExtra()}
function remForm(){const c=cats('out');if(!c.some(x=>x[0]===F.cat))c.unshift(catOf('out',F.cat));
 open(top_(F.id?L('ویرایش یادآور'):L('یادآور جدید'),'rems')+`<div class="sb">${F.id?'':`<div class="chips" style="margin-inline:-18px;padding-inline:18px">${RT.map(([k],i)=>[L(k),i]).map(([t,i])=>`<button class="chip${F.desc===t?' on':''}" data-act="remT" data-v="${i}">${t}</button>`).join('')}</div>`}
 <label class="fld">${ic('bell')}<input id="desc" maxlength="40" placeholder="${L('عنوان، مثلاً قسط وام')}" aria-label="${L('عنوان')}" autocomplete="off" value="${esc(F.desc)}"></label><p id="rM" class="out" role="alert"></p>
 <div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}" value="${F.a?fa(F.a):''}"><small>${L('تومان. اگر مبلغ ثابت نیست، خالی بگذارید.')}</small></div>
 <div><span class="lb">${L('موعد بعدی')}</span><button class="fld" data-act="date">${ic('cal')}<span>${dfull(F.date)}</span>${ic('left')}</button></div>
 <div><span class="lb">${L('تکرار')}</span><div class="seg s3">${[['m',L('ماهانه')],['y',L('سالانه')],['',L('یک بار')]].map(([v,l])=>`<button data-act="remR" data-v="${v}" class="${F.rep===v?'on':''}" aria-pressed="${F.rep===v}">${l}</button>`).join('')}</div></div>
 ${F.rep?`<div><span class="lb">${L('چند بار دیگر مانده؟')}</span><label class="fld">${ic('coins')}<input id="remN" inputmode="numeric" autocomplete="off" placeholder="${L('اگر پایان ندارد، خالی بگذارید')}" aria-label="${L('تعداد باقی‌مانده')}" value="${F.n?fd(F.n):''}"></label></div>`:''}
 <div><span class="lb">${L('دسته')}</span><div class="chips" style="margin-inline:-18px;padding-inline:18px">${c.map(x=>`<button class="chip${F.cat===x[0]?' on':''}" data-act="cat" data-v="${esc(x[0])}">${ic(x[1])}${esc(catName('out',x[0]))}</button>`).join('')}</div></div></div>
 <div class="sf">${F.id?`<button class="btn del" data-act="remD" aria-label="${L('حذف یادآور')}">${ic('trash')}</button>`:''}<button class="btn" data-act="save">${L('ذخیره')}</button></div>`,1)}
const remMove=r=>{if(ends(r))S.rem=S.rem.filter(x=>x.id!==r.id);else{r.date=nextDue(r);if(r.n)r.n--}};
// فایل تقویم: تاریخ‌های شمسی تا یک سال تک‌تک نوشته می‌شود، چون ماه شمسی و میلادی یکی نیست
function icsAll(){const T=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),st=new Date().toISOString().replace(/[-:]|\.\d+/g,''),out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//hesab-khane//FA','CALSCALE:GREGORIAN','METHOD:PUBLISH'],lim=plus(today(),366);
 for(const r0 of S.rem){const r={...r0};for(let i=0;i<12&&r.date<=lim;i++){if(r.date>=today()){const al=t=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+T(r.title),'TRIGGER:'+t,'END:VALARM'];
   out.push('BEGIN:VEVENT','UID:'+r.id+'-'+r.date+'@hesab-khane','DTSTAMP:'+st,'DTSTART:'+r.date.replace(/-/g,'')+'T090000','DURATION:PT30M','SUMMARY:'+T(r.title),...(r.a?['DESCRIPTION:'+T(L('{0} تومان',fa(r.a)))]:[]),...al('-P1D'),...al('PT0S'),'END:VEVENT')}
   if(ends(r))break;r.date=nextDue(r);if(r.n)r.n--}}
 const enc=new TextEncoder;return[...out,'END:VCALENDAR'].map(l=>{let s='',n=0;for(const ch of l){const b=enc.encode(ch).length;if(n+b>73){s+='\r\n ';n=1}s+=ch;n+=b}return s}).join('\r\n')+'\r\n'}

/* ---------- رویدادها ---------- */
const A={
 tab(d){tab=d.v;q='';render();top0()},
 setT(d){setT=d.v;render();top0()},
 mon(d){mk+=+d.d;render()},goto(d){mk=+d.v;render()},
 ft(d){ft=d.v;render()},fu(d){fu=fu===d.v?'':d.v;render()},
 undo(){undo?.();undo=null;$('#toast').classList.remove('on');if($('#pgT')){const y=D.querySelector('.sb').scrollTop;A.piggy();D.querySelector('.sb').scrollTop=y}},
 close,
 new(d){F={type:d.v,a:0,cat:cats(d.v)[0][0],date:today(),desc:'',by:defBy(),...(meView()&&tab==='home'?{pk:1,fo:'p'}:{pk:0,fo:'h'})};form();$('#amt').focus()},
 edit(d){const p=S.own.find(x=>x.k==='p'&&x.id===d.id),t=p||S.tx.find(x=>x.id===d.id);if(t){F={...t,desc:digits(t.desc||''),...(p?{by:mePs(),pk:p.h?0:1,fo:'p'}:{pk:linkOf(t.id)?1:0,fo:alOf(t.id)?'a':'h'})};form()}},
 type(d){if(F.type!==d.v){F.type=d.v;F.cat=cats(d.v)[0][0];if(meOn())acFix(F);redraw()}},
 cat(d){F.cat=d.v;redraw()},by(d){F.by=d.v;if(meOn())acFix(F);redraw()},
 date(){const j=g2j(F.date||today());P={y:j[0],m:j[1]};cal()},back(){form()},day(d){F.date=d.v;form()},
 cp(){P.pick=!P.pick;cal()},cm(d){P.m=+d.v;P.pick=false;cal()},
 cn(d){if(P.pick)P.y+=+d.d;else{const k=P.y*12+P.m-1+ +d.d;P.y=Math.floor(k/12);P.m=k%12+1}cal()},
 save(){if(F.mp)return;if(F.sv)return A.pgV();if(F.plan)return A.planS();if(F.pp)return A.planAdd();if(F.rem)return A.remS();if(F.pay)return A.remOk();if(!F.a){const x=D.querySelector('.amt');x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad');$('#amt').focus();return}
  const t={...F,desc:digits(F.desc.trim())},hm=!t.pk&&(!t.fo||t.fo==='h');close();mk=mkey(t.date);
  if(t.fo==='t')return change(L('انتقال ثبت شد'),()=>pass(mePs(),foDir(t.type,t.pk),t.a,t.date));
  if(t.fo==='p'||!hm&&!t.id)return change(t.id?L('تغییرات ذخیره شد'):t.type==='in'?L('درآمد ثبت شد'):t.fo==='p'?L('هزینه ثبت شد'):withWarn(L('هزینه ثبت شد'),[t]),()=>txPut(t));
  const was=t.id&&S.tx.find(x=>x.id===t.id);if(was&&was.sms&&was.cat!==t.cat)learn([{cat:t.cat,keys:txKeys(t)}]);if(t.id)change(withWarn(L('تغییرات ذخیره شد'),was&&was.type===t.type&&was.cat===t.cat&&mkey(was.date)===mkey(t.date)?[{...t,a:Math.max(0,t.a-was.a)}]:[t]),()=>txPut(t));else change(t.type==='in'?L('درآمد ثبت شد'):withWarn(L('هزینه ثبت شد'),[t]),()=>{txPut(t);S.lastBy=t.by})},
 del(){const id=F.id;close();change(L('تراکنش حذف شد'),()=>txDrop(id))},
 budget(){ask(L('بودجه ماهانه'),`<div class="amt"><input id="bud" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('سقف هزینه به تومان')}" value="${S.budget?fa(S.budget):''}"><small>${L('تومان در ماه. برای حذف بودجه خالی بگذارید.')}</small></div><button class="lnk" data-act="cats" data-v="out">${L('گذاشتن سقف برای هر دسته')}</button>`,L('ذخیره'),'budS');$('#bud').focus()},
 cats(d){const t=d.v||E?.t||'out';E={t};if(C&&catsOff){catsHelp();return}
  open(top_(L('دسته‌ها'))+`<div class="sb"><div class="seg"><button data-act="cats" data-v="out" class="${t==='out'?'on out':''}">${L('هزینه')}</button><button data-act="cats" data-v="in" class="${t==='in'?'on in':''}">${L('درآمد')}</button></div><section class="card">${cats(t).map(c=>`<button class="set" data-act="catE" data-v="${esc(c[0])}"><span class="ic" style="--c:${c[2]}">${ic(c[1])}</span><span>${esc(catName(t,c[0]))}${c[5]?`<small>${L('سقف ماهانه: {0} تومان',fa(c[5]))}</small>`:''}</span>${ic('left')}</button>`).join('')}</section></div><div class="sf"><button class="btn" data-act="catE" data-v="">${L('افزودن دسته')}</button></div>`,1)},
 catE(d){const t=E.t,c=d.v?catOf(t,d.v):null;E={t,id:c?c[0]:'',icon:c?c[1]:'tag',color:c?c[2]:COLORS[cats(t).length%COLORS.length],name:c?catName(t,c[0]):'',lim:c&&c[5]||0};catForm();if(!c)$('#cN2').focus()},
 catI(d){keepCat();E.icon=d.v;catForm(1)},catC(d){keepCat();E.color=d.v;catForm(1)},
 catS(){keepCat();const n=E.name,m=$('#cM'),{t,id,icon,color,lim}=E;if(!n){m.textContent=L('نام دسته را بنویسید.');$('#cN2').focus();return}
  if(cats(t).some(c=>c[0]!==id&&catName(t,c[0])===n)){m.textContent=L('دسته‌ای با این نام دارید.');return}
  change(id?L('دسته ذخیره شد'):L('دسته اضافه شد'),()=>{const x=fullCats(),l=x[t],o=l.find(c=>c[0]===id),del=!o&&l.find(c=>c[4]&&(c[3]||c[0].split('~')[0])===n);
   if(o){o[1]=icon;o[2]=color;if(n!==catName(t,id))o[3]=n===o[0]?'':n}else if(del){del[1]=icon;del[2]=color;del[4]=0}else l.splice(l.findIndex(c=>c[0]===OTHER),0,[l.some(c=>c[0]===n)?n+'~'+Math.random().toString(36).slice(2,7):n,icon,color,'',0]);{const c=l.find(c=>catName_(c)===n&&!c[4]);if(c){c.length=5;if(lim&&t==='out')c[5]=lim}}S.cats=x});A.cats({v:t})},
 catD(){const{t,id}=E;change(L('دسته حذف شد'),()=>{const x=fullCats();x[t].find(c=>c[0]===id)[4]=1;S.cats=x});A.cats({v:t})},
 size(d){try{d.v?localStorage.setItem('hesab-khane-size',d.v):localStorage.removeItem('hesab-khane-size')}catch(e){}window.setTheme();render();$('.sz').scrollIntoView({block:'center'})},
 lang(d){setLang(d.v);if(typeof gated==='function'&&gated()){keep();gate(G.scr)}else render()},
 skin(d){try{localStorage.setItem('hesab-khane-skin',d.v)}catch(e){}window.setTheme();render();if(D.open)A.skins()},
 skins(){if(!skinKept())try{localStorage.setItem('hesab-khane-skin',skin())}catch(e){}open(top_(L('سبک برنامه'))+`<div class="sb"><p>${L('هر کدام را بزنید، همان لحظه عوض می‌شود. این انتخاب فقط برای همین گوشی است و بعداً از تنظیمات هم عوض می‌شود.')}</p>${skinSeg()}</div><div class="sf"><button class="btn" data-act="skinOk">${L('همین خوب است')}</button></div>`)},
 skinOk(){close();render()},
 quick(d){A.new({v:'out'});F.cat=d.v;form();const o=D.querySelector('.cats .on');if(o&&o.scrollIntoView)o.scrollIntoView({block:'nearest',inline:'center'});$('#amt').focus()},
 kp(d){const x=$('#amt'),v=x.value.replace(/\D/g,'');x.value=d.v==='<'?v.slice(0,-1):(v+d.v).slice(0,12);x.dispatchEvent(new Event('input',{bubbles:true}))},
 color(d){try{d.v?localStorage.setItem('hesab-khane-color',d.v):localStorage.removeItem('hesab-khane-color')}catch(e){}window.setTheme();render()},
 theme(d){try{d.v?localStorage.setItem('hesab-khane-theme',d.v):localStorage.removeItem('hesab-khane-theme')}catch(e){}window.setTheme();render()},
 scHelp(){const e=t=>`<bdi dir="ltr" class="en">${t}</bdi>`,l=a=>`<ol class="steps">${a.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
  open(top_(L('راهنمای شورتکات آیفون'))+`<div class="sb"><p>${L('با این کار، پیامک بانک که بیاید متنش خودکار کپی می‌شود و در حساب خانه فقط آن را می‌چسبانید. فقط یک بار آن را می‌سازید.')}</p>
  <section class="card"><h2>${L('۱. ساختن')}</h2>${l([L('برنامه‌ی {0} خود آیفون را باز کنید.',e('Shortcuts')),L('از پایین {0} و بعد {1} را بزنید.',e('Automation'),e('+')),L('{0} را انتخاب کنید.',e('Message')),L('به {0} دست نزنید. در {1} بنویسید: <b>مانده</b>',e('Sender'),e('Message Contains')),L('{0} و بعد {1} را بزنید.',e('Run Immediately'),e('Next')),L('{0} را بزنید.',e('New Blank Automation')),L('{0} را جستجو و اضافه کنید.',e('Copy to Clipboard')),L('روی کادر خالی همان دستور بزنید و {0} را انتخاب کنید.',e('Shortcut Input')),L('{0} را بزنید.',e('Done'))])}</section>
  <section class="card"><h2>${L('۲. یک بار دیگر برای «موجودی»')}</h2><p>${L('بعضی بانک‌ها، مثل بلو، به جای «مانده» می‌نویسند «موجودی». همین مراحل را تکرار کنید و در مرحله‌ی ۴ بنویسید:')} <b>${L('موجودی')}</b></p></section>
  <section class="card"><h2>${L('۳. استفاده')}</h2>${l([L('بعد از آمدن پیامک بانک، حساب خانه را باز کنید.'),L('«از پیامک» و بعد «چسباندن پیامک کپی‌شده» را بزنید.'),L('اگر آیفون {0} را نشان داد، آن را هم بزنید.',e('Paste')),L('مبلغ و دسته را ببینید و ثبت کنید.')])}</section>
  <section class="card"><h2>${L('خوب است بدانید')}</h2><ul class="steps dot"><li><span>${L('فقط آخرین پیامک کپی می‌ماند. اگر دو پیامک پشت سر هم آمد، اولی را دستی کپی کنید.')}</span></li><li><span>${L('هر پیامکی که این کلمه را داشته باشد کپی می‌شود، حتی اگر از بانک نباشد.')}</span></li><li><span>${L('نام گزینه‌ها ممکن است در آیفون شما کمی فرق کند.')}</span></li><li><span>${L('اگر چیزی کپی نشد، مرحله‌ی ۸ را دوباره ببینید؛ کادر نباید خالی باشد.')}</span></li></ul></section></div>`)},
 rems(){F=null;const l=byDue();if(C&&remOff)window.remRetry?.();
  open(top_(L('یادآورها'))+`<div class="sb">${l.length?`<section class="card">${l.map(remRow).join('')}</section>`:empty('bell',L('برای قسط، شارژ ساختمان، قبض و هر پرداخت دیگر یادآور بگذارید. موعدهای نزدیک در صفحه‌ی خانه دیده می‌شود.'))}${C&&remOff&&l.length?`<small>${L('این یادآورها فعلاً فقط روی همین گوشی است. بعد از به‌روز شدن Rules در Firebase برای همه‌ی اعضا دیده می‌شود.')}</small>`:''}${l.length?`<button class="btn soft" data-act="remC">${ic('cal')}${L('اعلان روی گوشی')}</button>`:''}</div><div class="sf"><button class="btn" data-act="remE">${L('افزودن یادآور')}</button></div>`,1)},
 remE(d){const r=d.id&&S.rem.find(x=>x.id===d.id);F=r?{...r,rem:1,desc:r.title,was:r.date}:{rem:1,a:0,cat:OTHER,date:today(),desc:'',rep:'m',n:0};form()},
 remT(d){const t=RT[d.v];F.desc=L(t[0]);if(cats('out').some(c=>c[0]===t[1]))F.cat=t[1];redraw()},
 remR(d){F.rep=d.v;if(!d.v)F.n=0;redraw()},
 remS(){const t=F.desc.trim();if(!t){$('#rM').textContent=L('عنوان را بنویسید.');$('#desc').focus();return}
  const r=goodRem([{...F,id:F.id||newId(),title:t,day:F.was===F.date?F.day:g2j(F.date)[2]}])[0],old=!!F.id;change(old?L('یادآور ذخیره شد'):L('یادآور اضافه شد'),()=>{S.rem=S.rem.filter(x=>x.id!==r.id);S.rem.push(r)});A.rems()},
 remD(){const id=F.id;change(L('یادآور حذف شد'),()=>S.rem=S.rem.filter(x=>x.id!==id));A.rems()},
 remP(d){const r=S.rem.find(x=>x.id===d.id);if(!r)return;ask(esc(r.title),`<div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}" value="${r.a?fa(r.a):''}"><small>${L('تومان')}</small></div><p>${ends(r)?L('این آخرین موعد است و یادآور بعد از آن حذف می‌شود.'):L('موعد بعدی: {0}',dfull(nextDue(r)))}</p><button class="lnk" data-act="remK">${L('قبلاً ثبت کرده‌ام؛ فقط برو به موعد بعدی')}</button>`,L('ثبت هزینه'),'remOk');F={pay:r.id,a:r.a};if(!r.a)$('#amt').focus()},
 remOk(){if(!F.a){const x=D.querySelector('.amt');x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad');$('#amt').focus();return}
  const r=S.rem.find(x=>x.id===F.pay),a=F.a;close();if(!r)return;mk=mkey(today());change(withWarn(L('پرداخت ثبت شد'),[{type:'out',cat:r.cat,a,date:today()}]),()=>{S.tx.push({id:newId(),at:Date.now(),type:'out',a,cat:r.cat,date:today(),desc:r.title,by:defBy()});remMove(r)})},
 remK(){const r=S.rem.find(x=>x.id===F.pay);close();if(r)change(ends(r)?L('یادآور تمام شد'):L('به موعد بعدی رفت'),()=>remMove(r))},
 remC(){const B=window.AndroidBridge;if(B&&!B.calendar)return ask(L('اعلان روی گوشی'),`<p>${L('برای این امکان باید نسخه‌ی جدید فایل اندروید (APK) را نصب کنید.')}</p>`,L('باشه'),'rems');
  ask(L('اعلان روی گوشی'),`<p>${L('موعدهای یک سال آینده به تقویم خود گوشی اضافه می‌شود. تقویم یک روز قبل و ساعت ۹ صبح همان روز اعلان می‌دهد، حتی وقتی این برنامه بسته است.')}</p><small>${L('اگر بعداً یادآوری را عوض یا حذف کردید، موعدهای قبلی در تقویم گوشی می‌ماند و باید خودتان آن‌ها را پاک کنید.')}</small>`,L('افزودن به تقویم گوشی'),'remX')},
 remX(){const t=icsAll();close();if(window.AndroidBridge){window.AndroidBridge.calendar(t);return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar;charset=utf-8'}));a.download='yadavar.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast(L('فایل تقویم را باز و تأیید کنید'))},
 budS(){const v=num($('#bud').value);close();change(L('بودجه ذخیره شد'),()=>S.budget=v)},
 member(d){const m=S.members.find(x=>x.id===d.id),acc=C&&m?.uid;ask(m?L('ویرایش عضو'):L('عضو جدید'),`<label class="fld">${ic('users')}<input id="mn" data-id="${m?esc(m.id):0}" maxlength="30" placeholder="${L('نام عضو')}" autocomplete="off" value="${esc(m?.name)}"></label>${m?acc?(C.owner&&m.uid!==C.uid?`<button class="btn bad" id="kick" data-act="kick">${L('قطع دسترسی این عضو')}</button><small>${L('گوشی او دیگر حساب خانه را نمی‌بیند. تراکنش‌هایش می‌ماند.')}</small><p class="out" id="mE" role="alert"></p>`:''):`${S.members.length>1?`<button class="btn soft" data-act="memJ">${ic('users')}${L('یکی کردن با عضو دیگر')}</button>`:''}<small>${L('با حذف عضو، تراکنش‌های او باقی می‌ماند.')}</small>`:''}`,L('ذخیره'),'memS',m&&!acc&&S.members.length>1?`<button class="btn del" data-act="memD" aria-label="${L('حذف عضو')}">${ic('trash')}</button>`:'');$('#mn').focus()},
 memS(){const e=$('#mn'),n=e.value.trim(),id=e.dataset.id==='0'&&!S.members.some(m=>m.id==='0')?'':e.dataset.id;if(!n)return e.focus();close();change(id?L('نام تغییر کرد'):L('عضو اضافه شد'),()=>id?S.members.find(m=>m.id===id).name=n:S.members.push({id:newId(),name:n}))},
 // دو عضو که یک نفرند: همه‌ی ثبت‌ها به عضو دوم می‌رسد و این یکی حذف می‌شود
 memJ(){const id=$('#mn').dataset.id,m=S.members.find(x=>x.id===id);if(!m)return;open(top_(L('یکی کردن با عضو دیگر'))+`<div class="sb"><p>${L('همه‌ی ثبت‌های «{0}» به نام عضوی که انتخاب می‌کنید می‌رود و «{0}» از فهرست حذف می‌شود.',esc(m.name))}</p><section class="card">${S.members.filter(x=>x.id!==id).map(x=>`<button class="set" data-act="memJ2" data-id="${esc(id)}" data-v="${esc(x.id)}"><span class="av">${esc([...x.name][0])}</span><span>${esc(x.name)}${x.uid?`<small>${L('وصل به حساب خانه')}</small>`:''}</span>${ic('left')}</button>`).join('')}</section></div>`)},
 memJ2(d){const a=d.id,b=d.v,m=S.members.find(x=>x.id===a);if(!m||m.uid||a===b||!S.members.some(x=>x.id===b))return;close();if(fu===a)fu='';change(L('دو عضو یکی شدند'),()=>{const f=l=>l.map(x=>x.by===a||x.m===a?{...x,...(x.by===a?{by:b}:{}),...(x.m===a?{m:b}:{})}:x.to===a?{...x,to:b}:x);S.tx=f(S.tx);S.plan=f(S.plan);S.rem=f(S.rem);if(S.lastBy===a)S.lastBy=b;S.members=S.members.filter(x=>x.id!==a)})},
 memD(){const id=$('#mn').dataset.id;close();if(S.plan.some(x=>x.m===id&&left_(x)))return toast(L('این عضو با حساب مشترک بدهی یا طلب باز دارد؛ اول آن را تسویه یا حذف کنید.'));if(fu===id)fu='';change(L('عضو حذف شد'),()=>S.members=S.members.filter(m=>m.id!==id))},
 share(){navigator.share({text:$('#bk').value}).catch(()=>{})},
 sms(){saOpen=false;SMS=[];open(top_(L('ثبت از پیامک بانک'))+`<div class="sb"><textarea id="smsT" style="min-height:120px" placeholder="${L('متن یک یا چند پیامک بانک را این‌جا بچسبانید')}"></textarea>${navigator.clipboard?.readText?`<button class="btn soft" data-act="paste">${ic('copy')}${L('چسباندن پیامک کپی‌شده')}</button>`:''}<div id="smsL" style="display:grid;gap:10px"></div></div><div class="sf"><button class="btn" id="smsOk" data-act="smsS" hidden></button></div>`,1)},
 async paste(){try{const t=await navigator.clipboard.readText();$('#smsT').value=t;SMS=parseSms(t);smsList()}catch(e){$('#smsT')?.focus()}},
 scat(d,el){SMS[d.i].cat=d.v;el.parentNode.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===el))},
 stype(d){const s=SMS[d.i];s.off=!d.v;if(d.v){s.ask=false;if(s.type!==d.v){s.type=d.v;s.keys=s.keys.map(k=>k.replace(/^(.):(in|out)/,'$1:'+d.v));s.cat=learnt(d.v,s.keys)||OTHER;acFix(s)}}smsList()},
 smsS(){const add=SMS.filter(s=>!s.dup&&!s.off);if(saOpen)saDone(SMS);if(!add.length){close();render();return}const by=defBy();close();mk=mkey(add[0].date);const now=Date.now();
  learn(add.filter(s=>s.fo==='h'||s.fo==='p'));if(meOn()){const m=lsJ(BNK)||{};for(const s of add)if(s.bank)m[s.bank]=s.pk;lsJ(BNK,m);const t=add.filter(s=>s.fo==='t').map(s=>s.key);if(t.length)lsJ(PSK,[...(lsJ(PSK)||[]),...t].slice(-200))}
  change(withWarn(L('{0} تراکنش از پیامک ثبت شد',fd(add.length)),add.filter(s=>s.fo==='h')),()=>add.forEach((s,i)=>s.fo==='t'?pass(mePs(),foDir(s.type,s.pk),s.a,s.date):txPut({at:now+i,type:s.type,a:s.a,cat:s.cat,date:s.date,desc:s.desc,by,sms:s.key,pk:s.pk,fo:s.fo})))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)A[b.dataset.act](b.dataset,b)});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='amt'||t.id==='bud'||t.id==='cL'){const v=num(t.value);t.value=v?fa(v):'';if(t.id==='amt'){F.a=v;F.own=1}}
 else if(t.id==='pgQ'){F.q=pigNum(F.u,t.value);if(F.u==='irt')t.value=F.q?fa(F.q):'';F.qs=t.value;pigGuess();$('#rM').textContent=''}
 else if(t.id==='desc')F.desc=t.value;
 else if(t.id==='remN'){const v=Math.min(num(t.value),999);t.value=v?fd(v):'';F.n=v}
 else if(t.id==='q'){q=t.value;$('#rows').innerHTML=rows()}
 else if(t.id==='smsT'){SMS=parseSms(t.value);smsList()}});
/* ---------- صفحه‌کلید: کادری که در آن می‌نویسید همیشه بالای صفحه‌کلید دیده شود ---------- */
const VV=window.visualViewport,ROOT=document.documentElement;
function kbd(){if(!VV)return;const h=ROOT.clientHeight,on=VV.scale<1.05&&h-VV.height>120,st=ROOT.style;ROOT.classList.toggle('kb',on);
 if(on){st.setProperty('--kb',Math.max(0,h-VV.height-VV.offsetTop)+'px');st.setProperty('--vh',VV.height+'px');st.setProperty('--kh',h-VV.height+'px')}else for(const p of['--kb','--vh','--kh'])st.removeProperty(p)}
function reveal(){const e=document.activeElement;if(!VV||VV.scale>=1.05||!e?.matches('input,textarea'))return;const box=e.closest('.sb'),r=(e.closest('.fld')||e).getBoundingClientRect(),c=box?.getBoundingClientRect(),
 top=(c?c.top:VV.offsetTop)+8,end=(c?c.bottom:VV.offsetTop+VV.height)-8;if(r.top>=top&&r.bottom<=end)return;
 const d=r.top-top-Math.max(0,(end-top-r.height)*.35);(box||$('#view')).scrollBy(0,d)}
// صفحه‌کلید بسته شد: خود صفحه هیچ‌وقت نباید جابه‌جا بماند (آیفون گاهی آن را بالا نگه می‌دارد)
function home0(){if(!VV||VV.scale>=1.05||document.activeElement?.matches('input,textarea'))return;kbd();if(ROOT.classList.contains('kb'))return;
 if(scrollY||VV.offsetTop>1){ROOT.style.height='calc(100% + 2px)';ROOT.style.overflow='auto';window.scrollTo(0,1);window.scrollTo(0,0);ROOT.style.height=ROOT.style.overflow=''}}
function settle(){for(const t of[0,120,400,900])setTimeout(home0,t)}
if(VV){VV.addEventListener('resize',()=>{kbd();reveal();settle()});document.addEventListener('focusout',settle);VV.addEventListener('scroll',kbd);
 document.addEventListener('focusin',()=>{for(const t of[60,350,700])setTimeout(()=>{kbd();reveal()},t)});document.addEventListener('input',reveal)}
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=e.target.closest('.gf'),q=f&&[...f.querySelectorAll('input')],nx=q&&q[q.indexOf(e.target)+1];if(nx){e.preventDefault();nx.focus();return}const a={amt:'save',pgQ:'save',pwR:'pwGo',desc:'save',bud:'budS',mn:'memS',cN2:'catS',cL:'catS',lkP:'lkGo',gE:'gGo',gP:'gGo',gR:'gGo',cN:'claimN'}[e.target.id];if(a){e.preventDefault();A[a]()}else if(e.target.id==='q')e.target.blur()}});
// با کامپیوتر بی‌درنگ بشود مبلغ را نوشت
for(const k of['new','quick','edit']){const f=A[k];A[k]=d=>{f(d);if(desk()&&F)$('#amt')?.focus()}}
Object.assign(A,SMSAUTO,EXTRA,PIGGY,MORE,ME);setTheme();swipeDel();D.addEventListener('close',()=>{if(!D.open)saOpen=false});if(!window.FIREBASE_CONFIG){render();saCheck()}
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
