'use strict';
// نسخه‌ی اندروید (APK): کپی، چسباندن، ارسال و دکمه‌ی برگشت گوشی از راه پوسته‌ی android/ انجام می‌شود
if(window.AndroidBridge){const B=window.AndroidBridge;try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{B.copy(t)},readText:async()=>B.paste()}});Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{B.share(d.text||'')}})}catch(e){}}
window.androidBack=()=>{if(document.documentElement.classList.contains('locked'))return'exit';if(D.open){const b=D.querySelector('.sh button[data-act]:not([data-act=close])');b?b.click():close();return'handled'}if(!$('#nav').hidden&&tab!=='home'){tab='home';render();top0();return'handled'}if(typeof G!=='undefined'&&['signup','join'].includes(G.scr)&&$('#gP')){keep();gate('login');return'handled'}return'exit'};
/* ---------- دسته‌ها ---------- */
const CATS={
 out:[['خوراک و خواربار','food','#d9622b'],['اجاره و مسکن','rent','#2f6fb5'],['قبوض','bills','#a67c00'],['حمل‌ونقل','bus','#0f8494'],['بچه‌ها و مدرسه','school','#7a58c1'],['سلامت و دارو','health','#cf3f55'],['لباس و خرید','shirt','#c2478f'],['مهمانی و تفریح','party','#5a8f1f'],['تعمیرات خانه','wrench','#7d6a5b'],['اقساط و وام','bank','#4a5fc1'],['سایر','other','#6f7f7b']],
 in:[['حقوق','salary','#0f8a5f'],['کار آزاد','work','#0f8494'],['اجاره دریافتی','key','#a67c00'],['هدیه','gift','#c2478f'],['یارانه','coins','#4a5fc1'],['سایر','other','#6f7f7b']]};
// هر دسته: [شناسه، آیکن، رنگ، نام نمایشی، حذف‌شده]. شناسه داخل تراکنش‌ها ثابت می‌ماند تا تغییر نام یا حذف به تراکنش‌های قبلی آسیب نزند
const OTHER='سایر',allCats=t=>S.cats?.[t]||CATS[t],cats=t=>allCats(t).filter(c=>!c[4]),catOf=(t,n)=>allCats(t).find(c=>c[0]===n)||[n,'other','#6f7f7b'],catName=(t,n)=>{const c=catOf(t,n);return c[3]||String(c[0]).split('~')[0]};
const goodCats=x=>{if(!x||!['out','in'].every(t=>Array.isArray(x[t])))return null;const o={};for(const t of['out','in']){const seen=new Set;o[t]=x[t].filter(c=>Array.isArray(c)&&typeof c[0]==='string'&&c[0]&&c[0].length<=40&&!seen.has(c[0])&&seen.add(c[0])).slice(0,80).map(c=>[c[0],Object.hasOwn?.(ICONS,c[1])??ICONS[c[1]]?c[1]:'other',/^#[0-9a-f]{6}$/i.test(c[2])?c[2]:'#6f7f7b',String(c[3]||'').slice(0,24),c[4]&&c[0]!==OTHER?1:0]);if(!seen.has(OTHER))o[t].push([OTHER,'other','#6f7f7b','',0])}return o};

/* ---------- ابزار ---------- */
const $=s=>document.querySelector(s);
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const fa=n=>Math.round(n).toLocaleString('fa-IR');
const fd=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const digits=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const num=s=>+digits(s).replace(/\D/g,'').slice(0,12)||0;
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sg=(s,n)=>'\u2066'+s+fa(Math.abs(n))+'\u2069'; // علامت همیشه سمت چپ عدد
const signed=n=>sg(n<0?'−':'',n);
const sum=(a,t)=>a.reduce((s,x)=>x.type===t?s+x.a:s,0);

/* ---------- تاریخ شمسی (در حافظه تاریخ به شکل میلادی YYYY-MM-DD می‌ماند) ---------- */
const MON=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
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
const mname=k=>MON[k%12]+' '+fd(Math.floor(k/12));
const dname=s=>{const j=g2j(s);return fd(j[2])+' '+MON[j[1]-1]+(j[0]===g2j(today())[0]?'':' '+fd(j[0]))};
const dfull=s=>{const j=g2j(s),r=s===today()?'امروز، ':s===plus(today(),-1)?'دیروز، ':WD[wday(s)]+' ';return r+fd(j[2])+' '+MON[j[1]-1]+' '+fd(j[0])};

/* ---------- داده‌ها ---------- */
const K='hesab-khane-v1',CK='hesab-khane-cloud-v1'; // اطلاعات این گوشی / نسخه‌ی گوشی از حساب مشترک
let C=null,S; // C: اتصال حساب مشترک (sync.js) یا null
// یادآور: date موعد بعدی، rep تکرار (m ماهانه، y سالانه، خالی یک‌بار)، day روز شمسی ثابت، n تعداد باقی‌مانده (۰ = نامحدود)
const goodRem=l=>(Array.isArray(l)?l:[]).filter(r=>r&&/^[\w-]{1,40}$/.test(r.id)&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&String(r.title||'').trim()).map(r=>({id:String(r.id),title:String(r.title).slice(0,40),a:Math.min(Math.max(+r.a||0,0),999999999999),date:r.date,rep:r.rep==='m'||r.rep==='y'?r.rep:'',day:Math.min(Math.max(+r.day||1,1),31),n:Math.min(Math.max(Math.floor(+r.n)||0,0),999),cat:String(r.cat||'سایر').slice(0,40)}));
const norm=s=>({tx:s.tx.map(t=>({...t,id:String(t.id),by:String(t.by),at:t.at||+t.id||0})),members:s.members.map(m=>({...m,id:String(m.id)})),budget:+s.budget||0,lastBy:String(s.lastBy??''),cats:goodCats(s.cats),rem:goodRem(s.rem)});
const good=s=>s&&Array.isArray(s.tx)&&Array.isArray(s.members)&&s.members.length;
function loadLocal(){let s;try{s=JSON.parse(localStorage.getItem(K))}catch(e){}return norm(good(s)?s:{tx:[],members:[{id:1,name:'من'}],budget:0,lastBy:1})}
try{const c=window.FIREBASE_CONFIG&&JSON.parse(localStorage.getItem(CK));if(c&&good(c.S)){S=norm(c.S);delete c.S;C=c}}catch(e){}
if(!S)S=loadLocal();
const who=id=>S.members.find(m=>m.id===id)?.name||'عضو حذف‌شده';
const defBy=()=>(C&&S.members.find(m=>m.uid===C.uid)||S.members.find(m=>m.id===S.lastBy)||S.members[0]).id;
const newId=()=>Date.now()+'-'+Math.random().toString(36).slice(2,8);
let undo=null,tt;
const toast=(m,u)=>{undo=u||null;const t=$('#toast');t.firstElementChild.textContent=m;t.lastElementChild.hidden=!u;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),5000)};
const save=()=>{try{localStorage.setItem(C?CK:K,JSON.stringify(C?{...C,S}:S));return true}catch(e){return false}};
function diff(a,b){const o=[];for(const k of['tx','members','rem']){const x=new Map(a[k].map(v=>[v.id,v])),y=new Map(b[k].map(v=>[v.id,v]));
  for(const[id,v]of y)if(JSON.stringify(x.get(id))!==JSON.stringify(v))o.push({k,id,old:x.get(id),new:v});for(const[id,v]of x)if(!y.has(id))o.push({k,id,old:v})}
 for(const k of['budget','cats'])if(JSON.stringify(a[k]??null)!==JSON.stringify(b[k]??null))o.push({k,old:a[k]??null,new:b[k]??null});return o}
// فقط همان موردهای تغییرکرده ذخیره یا برگردانده می‌شود تا تغییر بقیه‌ی اعضا دست نخورد
function change(msg,fn,noUndo){const prev=JSON.parse(JSON.stringify(S));fn();const ops=diff(prev,S),ok=save();if(C)push(ops);render();
 ok?toast(msg,noUndo?null:()=>{const inv=ops.map(o=>({...o,old:o.new,new:o.old}));for(const o of inv){if(o.k==='budget'||o.k==='cats')S[o.k]=o.new;else{S[o.k]=S[o.k].filter(v=>v.id!==o.id);if(o.new)S[o.k].push(o.new)}}save();if(C)push(inv);render()}):toast('ذخیره نشد! حافظه‌ی گوشی در دسترس نیست')}

/* ---------- صفحه‌ها ---------- */
let tab='home',mk=mkey(today()),q='',ft='',fu='';
const inM=k=>S.tx.filter(t=>mkey(t.date)===k);
const order=a=>a.slice().sort((x,y)=>y.date.localeCompare(x.date)||(y.at||0)-(x.at||0));
const row=(t,day)=>{const c=catOf(t.type,t.cat);return`<button class="tx" data-act="edit" data-id="${esc(t.id)}"><span class="ic" style="--c:${c[2]}">${ic(c[1])}</span><span class="t"><b>${esc(t.desc||catName(t.type,t.cat))}</b><small>${esc([t.desc?catName(t.type,t.cat):'',S.members.length>1?who(t.by):'',day?dname(t.date):''].filter(Boolean).join('، '))}</small></span><span class="m ${t.type}">${sg(t.type==='in'?'+':'−',t.a)}</span></button>`};
const empty=(i,m)=>`<div class="empty">${ic(i)}<span>${m}</span></div>`;
const month=()=>`<div class="month"><button data-act="mon" data-d="-1" aria-label="ماه قبل">${ic('right')}</button><b>${mname(mk)}</b><button data-act="mon" data-d="1" aria-label="ماه بعد"${mk>=Math.max(mkey(today()),...S.tx.map(t=>mkey(t.date)))?' disabled':''}>${ic('left')}</button></div>`;
const group=(a,f)=>{const o=new Map;a.forEach(t=>o.set(f(t),(o.get(f(t))||0)+t.a));return[...o].sort((x,y)=>y[1]-x[1])};
const pct=(v,t)=>fd(Math.round(v/t*100))+'٪';

const V={
home(){const a=inM(mk),i=sum(a,'in'),o=sum(a,'out'),b=S.budget,p=b?o/b*100:0;
 return`<header class="hero">${month()}<div class="bal"><span>موجودی کل</span><b>${signed(sum(S.tx,'in')-sum(S.tx,'out'))}<i>تومان</i></b></div>
 <div class="duo"><div>${ic('dn')}<p><span>درآمد ماه</span><b>${fa(i)}</b></p></div><div>${ic('up')}<p><span>هزینه ماه</span><b>${fa(o)}</b></p></div></div></header>
 <div class="wrap">${note()}<section class="card quick"><button data-act="new" data-v="out"><span class="out">${ic('up')}</span>هزینه</button><button data-act="new" data-v="in"><span class="in">${ic('dn')}</span>درآمد</button><button data-act="sms">${ic('sms')}از پیامک</button></section>${nearRem()}
 <section class="card"><div class="head"><h2>بودجه ماهانه</h2><button data-act="budget">${b?'تغییر':'تعیین بودجه'}</button></div>${b?`<div class="meter"><i style="width:${Math.min(p,100)}%;${p>100?'background:var(--out)':p>80?'background:#f5a623':''}"></i></div><small>${p>100?`${fa(o-b)} تومان بیشتر از بودجه خرج شده`:`${fa(b-o)} تومان از ${fa(b)} تومان مانده`}</small>`:'<small>برای هزینه‌های ماه یک سقف بگذارید تا ببینید چقدر مانده.</small>'}</section>
 <section class="card"><div class="head"><h2>آخرین تراکنش‌ها</h2>${a.length?'<button data-act="tab" data-v="list">همه</button>':''}</div>${order(a).slice(0,5).map(t=>row(t,1)).join('')||empty('bills','در این ماه چیزی ثبت نشده است.')}</section></div>`},
list(){return`<header class="pt"><h1>تراکنش‌ها</h1>${month()}</header><div class="wrap" style="margin-top:8px"><label class="find">${ic('search')}<input id="q" type="search" enterkeyhint="search" placeholder="جستجو در این ماه" value="${esc(q)}" autocomplete="off"></label>
 <div class="chips">${[['','همه'],['out','هزینه'],['in','درآمد']].map(([v,l])=>`<button class="chip${ft===v?' on':''}" data-act="ft" data-v="${v}">${l}</button>`).join('')}${S.members.length>1?S.members.map(m=>`<button class="chip${fu===m.id?' on':''}" data-act="fu" data-v="${esc(m.id)}">${esc(m.name)}</button>`).join(''):''}</div><div id="rows" class="wrap" style="padding:0">${rows()}</div></div>`},
rep(){const a=inM(mk),o=a.filter(t=>t.type==='out'),so=sum(a,'out'),si=sum(a,'in'),c=group(o,t=>t.cat),m=group(o,t=>t.by),
 six=[5,4,3,2,1,0].map(d=>{const k=mkey(today())-d,x=inM(k);return[k,sum(x,'in'),sum(x,'out')]}),mx=Math.max(1,...six.flatMap(x=>[x[1],x[2]]));
 return`<header class="pt"><h1>گزارش</h1>${month()}</header><div class="wrap" style="margin-top:8px">
 <section class="card"><small>${si>=so?'پس‌انداز این ماه':'کسری این ماه'}</small><p style="font-size:30px;font-weight:800;line-height:1.4" class="${si>=so?'in':'out'}">${fa(Math.abs(si-so))} <small>تومان</small></p></section>
 <section class="card"><div class="head"><h2>شش ماه اخیر</h2><div class="key"><span style="--k:var(--in)">درآمد</span><span style="--k:var(--out)">هزینه</span></div></div><div class="six">${six.map(([k,i,x])=>`<button data-act="goto" data-v="${k}" class="${k===mk?'on':''}" aria-label="${mname(k)}: درآمد ${fa(i)}، هزینه ${fa(x)}"><div><i style="height:${i/mx*100}%;background:var(--in)"></i><i style="height:${x/mx*100}%;background:var(--out)"></i></div>${MON[k%12].slice(0,3)==='ارد'?'اردی':MON[k%12]}</button>`).join('')}</div></section>
 <section class="card"><div class="head"><h2>هزینه‌ها به تفکیک دسته</h2></div>${c.map(([n,v])=>{const x=catOf('out',n);return`<div class="bar" style="--c:${x[2]}"><span class="ic">${ic(x[1])}</span><div><p><span>${esc(catName('out',n))}</span><span>${fa(v)}</span></p><div class="track"><i style="width:${v/c[0][1]*100}%"></i></div><small>${pct(v,so)} از هزینه‌ها</small></div></div>`}).join('')||empty('chart','در این ماه هزینه‌ای ثبت نشده است.')}</section>
 ${m.length?`<section class="card"><div class="head"><h2>سهم هر عضو از هزینه</h2></div>${m.map(([id,v])=>`<div class="bar" style="--c:var(--act)"><span class="av">${esc([...who(id)][0])}</span><div><p><span>${esc(who(id))}</span><span>${fa(v)}</span></p><div class="track"><i style="width:${v/m[0][1]*100}%"></i></div><small>${pct(v,so)} از هزینه‌ها</small></div></div>`).join('')}</section>`:''}</div>`},
set(){return`<header class="pt"><h1>تنظیمات</h1></header><div class="wrap" style="margin-top:8px">
 ${window.FIREBASE_CONFIG?`<section class="card"><button class="set" data-act="share0">${ic('home')}<span>حساب خانه و دعوت عضو<small>${waiting()?'در انتظار اینترنت':live?'وصل و هماهنگ':'در حال وصل شدن'}</small></span>${ic('left')}</button></section>`:''}
 <section class="card"><div class="head"><h2>اعضای خانه</h2></div>${S.members.map(m=>`<button class="set" data-act="member" data-id="${esc(m.id)}"><span class="av">${esc([...m.name][0])}</span><span>${esc(m.name)}${C&&m.uid?`<small>${m.uid===C.uid?'شما':'وصل به حساب خانه'}</small>`:''}</span>${ic('left')}</button>`).join('')}<button class="set" data-act="member" data-id="0">${ic('user')}<span>افزودن عضو</span></button></section>
 <section class="card"><button class="set" data-act="budget">${ic('target')}<span>بودجه ماهانه<small>${S.budget?fa(S.budget)+' تومان':'تعیین نشده'}</small></span>${ic('left')}</button><button class="set" data-act="cats" data-v="out">${ic('tag')}<span>دسته‌های هزینه و درآمد<small>افزودن، تغییر نام و حذف</small></span>${ic('left')}</button><button class="set" data-act="rems">${ic('bell')}<span>یادآورها<small>${S.rem.length?fd(S.rem.length)+' یادآور':'قسط، شارژ ساختمان، قبض و…'}</small></span>${ic('left')}</button></section>
 <section class="card"><div class="head"><h2>ظاهر برنامه</h2></div><div class="seg th">${[['light','sun','روشن'],['dark','moon','تیره'],['','auto','مثل گوشی']].map(([v,i,l])=>`<button data-act="theme" data-v="${v}" class="${theme()===v?'on':''}" aria-pressed="${theme()===v}">${ic(i)}${l}</button>`).join('')}</div><div class="pal" style="margin-top:10px">${PAL.map(([v,l,c])=>`<button data-act="color" data-v="${v}" class="${pal()===v?'on':''}" aria-pressed="${pal()===v}"><i style="background:${c}"></i>${l}</button>`).join('')}</div>${C?`<button class="set" data-act="lockSet" style="margin-top:8px">${ic('finger')}<span>قفل برنامه<small>${LS.get('hesab-khane-lock')?'روشن':'خاموش؛ باز شدن با چهره یا اثر انگشت'}</small></span>${ic('left')}</button>`:''}<small>این تنظیم‌ها فقط برای همین گوشی است.</small></section>
 <section class="card"><button class="set" data-act="scHelp">${ic('sms')}<span>راهنمای شورتکات آیفون<small>کپی خودکار پیامک بانک</small></span>${ic('left')}</button></section>
 <section class="card"><button class="set" data-act="backup">${ic('share')}<span>گرفتن پشتیبان<small>متن پشتیبان را برای خودتان بفرستید</small></span>${ic('left')}</button>${C?'':`<button class="set" data-act="restore">${ic('restore')}<span>بازیابی پشتیبان<small>برگرداندن اطلاعات روی این گوشی</small></span>${ic('left')}</button>`}</section>
 <p style="padding:0 8px"><small>${C?'اطلاعات در حساب مشترک خانه ذخیره می‌شود و همه‌ی اعضای آن می‌بینند.':'اطلاعات فقط روی همین گوشی ذخیره می‌شود. با پاک کردن برنامه، اطلاعات هم پاک می‌شود؛ هر چند وقت یک بار پشتیبان بگیرید.'}</small></p></div>`}};
function note(){if(!window.FIREBASE_CONFIG)return'';const b=(t,s,l)=>`<section class="card"><div class="head" style="margin:0"><p style="font-weight:600">${t}<br><small style="font-weight:400">${s}</small></p><button data-act="share0">${l}</button></div></section>`;
 return C&&waiting()&&(!live||!navigator.onLine)?b(fd(waiting())+' تغییر در انتظار اینترنت','روی گوشی ذخیره شده و خودکار فرستاده می‌شود.','وضعیت'):''}
function rows(){const s=digits(q.trim()),a=order(inM(mk)).filter(t=>(!ft||t.type===ft)&&(!fu||t.by===fu)&&(!s||digits((t.desc||'')+' '+catName(t.type,t.cat)+' '+t.a).includes(s)));
 const g=new Map;a.forEach(t=>g.set(t.date,[...(g.get(t.date)||[]),t]));
 return[...g].map(([d,l])=>{const n=sum(l,'in')-sum(l,'out');return`<div class="day"><span>${dfull(d)}</span><span>${sg(n>0?'+':n<0?'−':'',n)}</span></div><section class="card">${l.map(t=>row(t)).join('')}</section>`}).join('')||empty('search',s||ft||fu?'چیزی با این جستجو پیدا نشد.':'در این ماه چیزی ثبت نشده است.')}
function render(){if(window.FIREBASE_CONFIG&&(!C||need))return;$('#nav').hidden=false;$('#view').innerHTML=V[tab]();
 $('#nav').innerHTML=[['home','home','خانه'],['list','list','تراکنش‌ها'],0,['rep','chart','گزارش'],['set','gear','تنظیمات']].map(x=>x?`<button data-act="tab" data-v="${x[0]}" class="${tab===x[0]?'on':''}"${tab===x[0]?' aria-current="page"':''}>${ic(x[1])}${x[2]}</button>`:`<button class="add" data-act="new" data-v="out" aria-label="ثبت تراکنش">${ic('plus')}</button>`).join('')}

/* ---------- برگه‌ها ---------- */
const D=$('#sheet');let F=null,P=null,SMS=[];
const top_=(t,back)=>`<div class="sh">${back?`<button data-act="${back}" aria-label="بازگشت">${ic('right')}</button>`:'<span class="gap"></span>'}<h2>${t}</h2><button data-act="close" aria-label="بستن">${ic('x')}</button></div>`;
const open=(h,full)=>{D.className=full?'full':'';D.innerHTML=h;if(!D.open){$('#toast').classList.remove('on');D.showModal()}};
const LOGO=n=>`<svg class="logo" viewBox="96 78 320 320" width="${n}" height="${n}" aria-hidden="true"><path d="M256 124 394 238V368H118V238Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/><g fill="none" stroke-width="34"><circle cx="256" cy="284" r="62" stroke="var(--brand)"/><path d="M256 222a62 62 0 0 1 53.7 93" stroke="#ffb53a"/></g></svg>`;
const PAL=[['','آبی','#2456e0'],['violet','بنفش','#6a3fe0'],['black','مشکی','#1b1d23'],['rose','سرخابی','#b91f57'],['teal','سبز','#0b5f58']],pal=()=>{try{return localStorage.getItem('hesab-khane-color')||''}catch(e){return''}};
const theme=()=>{try{return localStorage.getItem('hesab-khane-theme')||''}catch(e){return''}};
const top0=()=>{$('#view').scrollTop=0};
const close=()=>{if(D.contains(document.activeElement))document.activeElement.blur();D.close()};
D.addEventListener('close',()=>{settle();if(D.open)return;D.innerHTML='';F=P=E=null;SMS=[]});
D.addEventListener('click',e=>{if(e.target===D&&e.clientY<D.getBoundingClientRect().top)close()});

function form(){if(F.rem)return remForm();const c=cats(F.type);if(F.cat&&!c.some(x=>x[0]===F.cat))c.unshift(catOf(F.type,F.cat));
 open(top_(F.id?'ویرایش تراکنش':'تراکنش جدید')+`<div class="sb"><div class="seg">${[['out','هزینه'],['in','درآمد']].map(([v,l])=>`<button data-act="type" data-v="${v}" class="${F.type===v?'on':''}" aria-pressed="${F.type===v}">${l}</button>`).join('')}</div>
 <div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="۰" aria-label="مبلغ به تومان" value="${F.a?fa(F.a):''}"><small>تومان</small></div>
 <div><span class="lb">دسته</span><div class="cats">${c.map(x=>`<button data-act="cat" data-v="${esc(x[0])}" style="--c:${x[2]}" class="${F.cat===x[0]?'on':''}" aria-pressed="${F.cat===x[0]}"><span class="ic">${ic(x[1])}</span>${esc(catName(F.type,x[0]))}</button>`).join('')}</div></div>
 <button class="fld" data-act="date">${ic('cal')}<span>${dfull(F.date)}</span>${ic('left')}</button>
 ${S.members.length>1?`<div><span class="lb">چه کسی؟</span><div class="chips" style="margin-inline:-18px;padding-inline:18px">${S.members.map(m=>`<button class="chip${F.by===m.id?' on':''}" data-act="by" data-v="${esc(m.id)}">${esc(m.name)}</button>`).join('')}</div></div>`:''}
 <label class="fld">${ic('pencil')}<input id="desc" maxlength="100" placeholder="توضیح (اختیاری)" autocomplete="off" value="${esc(F.desc)}"></label></div>
 <div class="sf">${F.id?`<button class="btn del" data-act="del" aria-label="حذف تراکنش">${ic('trash')}</button>`:''}<button class="btn" data-act="save">${F.id?'ذخیره تغییرات':'ثبت'}</button></div>`,1)}
const redraw=()=>{const y=D.querySelector('.sb').scrollTop;form();D.querySelector('.sb').scrollTop=y};

function cal(){const n=mlen(P.y,P.m),off=wday(j2g(P.y,P.m,1)),t=today();
 const body=P.pick?`<div class="mons">${MON.map((x,i)=>`<button data-act="cm" data-v="${i+1}" class="${P.m===i+1?'on':''}">${x}</button>`).join('')}</div>`
 :`<div class="grid">${['ش','ی','د','س','چ','پ','ج'].map((x,i)=>`<span class="${i===6?'fri':''}" aria-label="${WD[i]}">${x}</span>`).join('')}${Array.from({length:n},(_,i)=>{const s=j2g(P.y,P.m,i+1);return`<button data-act="day" data-v="${s}"${i?'':` style="grid-column-start:${off+1}"`} aria-label="${dfull(s)}" class="${[s===F.date&&'on',s===t&&'today',(off+i)%7===6&&'fri'].filter(Boolean).join(' ')}">${fd(i+1)}</button>`}).join('')}</div>`;
 open(top_('انتخاب تاریخ','back')+`<div class="sb"><div class="chips" style="margin-inline:-18px;padding-inline:18px">${(F.rem?[['امروز',0],['فردا',1],['یک هفته بعد',7]]:[['امروز',0],['دیروز',-1],['پریروز',-2]]).map(([l,d])=>`<button class="chip${plus(t,d)===F.date?' on':''}" data-act="day" data-v="${plus(t,d)}">${l}</button>`).join('')}</div>
 <div class="cal"><div class="month"><button data-act="cn" data-d="-1" aria-label="${P.pick?'سال قبل':'ماه قبل'}">${ic('right')}</button><button class="ttl" data-act="cp">${P.pick?'':MON[P.m-1]+' '}${fd(P.y)}${ic('down')}</button><button data-act="cn" data-d="1" aria-label="${P.pick?'سال بعد':'ماه بعد'}">${ic('left')}</button></div>${body}</div></div>`,1)}

const ask=(title,html,btn,act,extra='')=>open(top_(title)+`<div class="sb">${html}</div><div class="sf">${extra}<button class="btn" data-act="${act}">${btn}</button></div>`);

/* ---------- پیامک بانک ---------- */
/* ---------- پیامک بانک: به قالب بانک خاصی وابسته نیست ----------
   هر خط یکی از این‌هاست: مبلغ (A)، مانده (B)، تاریخ (D)، ساعت (T)، رمز (O) یا متن. تراکنش = یک مبلغ که قبل از مبلغ بعدی مانده یا تاریخ دارد؛ پیامک رمز کنار می‌رود. */
const NUM='(\\d{1,3}(?:,\\d{3})+|\\d{4,12})',RX={
 otp:/رمز\D{0,25}\d{4,}|رمز\s*(پویا|دوم|یک ?بار)|کد\s*(تا[یئ]ید|فعال|ورود)/,bal:/(مانده|موجودی)\D*\d/,skip:/ر[ُ]?ند شد|کارمزد|سقف|حداقل|حداکثر/,
 out:/برداشت|پرید|کسر|خرید|پرداخت|بدهکار|انتقال از/,in:/واریز|نشست|افزایش|بستانکار|دریافت|انتقال به حساب شما/,
 pre:new RegExp('(^|[^\\d,.])([+\\-−])\\s*'+NUM+'(?![\\d,])'),post:new RegExp('(^|[^\\d,.])'+NUM+'\\s*([+\\-−])(?!\\s*\\d)'),
 unit:new RegExp('(^|[^\\d,.])'+NUM+'\\s*(ریال|تومان)'),key:/(برداشت|واریز|خرید|انتقال|پرداخت|مبلغ|کسر|پایا|ساتنا|حقوق|سود|قبض|قسط)\D{0,30}?(\d{1,3}(?:,\d{3})+)/};
function smsDate(l){const now=g2j(today()),ok=(y,m,d)=>{if(m>12&&d<=12)[m,d]=[d,m];return m>=1&&m<=12&&d>=1&&d<=31?j2g(y,m,d):null},md=(m,d)=>{const g=ok(now[0],m,d);return g&&g>today()?ok(now[0]-1,m,d):g};let x;
 if(x=/(1[34]\d\d)[\/.\-](\d{1,2})[\/.\-](\d{1,2})/.exec(l))return[ok(+x[1],+x[2],+x[3]),x];
 if(x=/(?:^|[^\d,\/.])(0\d|9\d)[\/.\-](\d{1,2})[\/.\-](\d{1,2})(?!\d)/.exec(l))return[ok((x[1][0]==='9'?1300:1400)+ +x[1],+x[2],+x[3]),x];
 if(x=/(?:^|[^\d,])(0\d)(\d\d)(\d\d)\s*[-_ ]\s*\d\d:?\d\d(?!\d)/.exec(l))return[ok(1400+ +x[1],+x[2],+x[3]),x];
 if(x=/(?:^|[^\d,\/.])(\d{1,2})[\/.](\d{1,2})(?=[\s_\-]+\d{1,2}:\d\d)/.exec(l))return[md(+x[1],+x[2]),x];
 if(x=/(?:^|[^\d,])(\d\d)(\d\d)(?=\s*[-_ ]\s*\d{1,2}:\d\d)/.exec(l))return[md(+x[1],+x[2]),x];return[null]}
function smsLine(t){const r={t},d=smsDate(t),tm=/(?:^|\D)([01]?\d|2[0-3]):([0-5]\d)(?!\d*,)/.exec(t);
 if(RX.otp.test(t))return{...r,O:1};
 if(d[0])r.D=d[0];if(tm)r.T=pad(tm[1])+':'+tm[2];if(RX.bal.test(t))return{...r,B:1};if(RX.skip.test(t))return r;
 const s=(d[0]?t.replace(d[1][0],' '):t).replace(/\d{1,2}:\d\d(:\d\d)?/g,' ');let x,a,sign='',toman=/تومان/.test(s);
 const bare=v=>/,/.test(v)||/^[\s:+\-−\d]*$/.test(s)||/ریال|تومان/.test(s);
 if((x=RX.pre.exec(s))&&bare(x[3])){a=x[3];sign=x[2]}else if((x=RX.post.exec(s))&&bare(x[2])){a=x[2];sign=x[3]}else if(x=RX.unit.exec(s))a=x[2];else if(x=RX.key.exec(s))a=x[2];
 if(a&&+a.replace(/,/g,'')){r.A=+a.replace(/,/g,'')*(toman?10:1);r.sign=sign}return r}
// دسته فقط وقتی حدس زده می‌شود که خود پیامک گفته باشد
const guess=(t,s)=>t==='in'?/حقوق/.test(s)?'حقوق':/یارانه/.test(s)?'یارانه':'سایر':/قسط|اقساط|تسهیلات|وام/.test(s)?'اقساط و وام':/قبض|قبوض/.test(s)?'قبوض':'سایر';
function parseSms(raw){const txt=digits(raw).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u00a0]/g,' ').replace(/(\d)[٬،](?=\d{3})/g,'$1,').replace(/([^\n])((?:مانده|موجودی)\D{0,20}\d)/g,'$1\n$2'),out=[];
 for(const part of txt.split(/^\s*[-—=_*]{3,}\s*$/m)){const L=part.split('\n').map(x=>x.trim()).filter(Boolean).map(smsLine),end=l=>l.D||l.B||l.T||l.O;
  // چند مبلغ پشت سر هم بدون مانده و تاریخ، یک پیامک است؛ مبلغ علامت‌دار مهم‌تر است
  const g=[];L.forEach((l,i)=>{if(!l.A)return;const p=g[g.length-1];if(p!=null&&!end(L[p])&&!L.slice(p+1,i).some(end)){if(l.sign&&!L[p].sign)g[g.length-1]=i}else g.push(i)});
  if(!g.length)continue;const first=!L.slice(g[g.length-1]).some(l=>l.D)&&L.slice(0,g[0]).some(l=>l.D); // تاریخ اول پیامک می‌آید
  let from=0;g.forEach((i,n)=>{const nx=g[n+1]??L.length,m=L[i];let h=i;while(h>from&&(!end(L[h-1])||(first&&!L[h-1].B)||(L[h-1].O)))h--;
   let e=i,seen=!!(m.D||m.B);for(let k=i+1;k<nx;k++){const l=L[k];if(l.O&&seen)break;if(first&&l.D)break;if(end(l)){e=k;if(l.D||l.B)seen=true;if(l.O)break}}
   const head=L.slice(h,i),tail=L.slice(i,e+1),all=[...head,...tail];from=e+1;if(all.some(l=>l.O)||!all.some(l=>l.D||l.B))return;
   const own=m.t,ctx=[...head.map(l=>l.t),...tail.filter(l=>!l.B).map(l=>l.t)].join('\n'),dir=s=>{const o=s.search(RX.out),y=s.search(RX.in);return o<0&&y<0?null:y<0||(o>=0&&o<y)?'out':'in'};
   const type=m.sign?(m.sign==='+'?'in':'out'):dir(own)||dir(ctx),date=(all.find(l=>l.D)||{}).D||today(),time=(tail.find(l=>l.T)||head.find(l=>l.T)||{}).T||'';
   const lab=(/^([^\d:+\-−]{2,30}?)\s*:\s*[+\-−\d]/.exec(own)||[])[1],title=(lab&&!/^(مبلغ|حساب|کارت)/.test(lab)?lab:((head.map(l=>l.t).join('\n')+'\n'+own).match(/(برداشت|واریز|خرید|انتقال|پرداخت)[^\d\n:+\-]*/)||[type==='in'?'واریز':type?'برداشت':''])[0]).trim().replace(/\s*(مبلغ|از|به)$/,'').slice(0,40);
   const bank=(/بانک\s+[^\s\d:]+(?: ایران| مهر ایران)?/.exec(ctx)||[(head.find(l=>!/[\d@#]/.test(l.t)&&l.t.length<=20&&!RX.out.test(l.t)&&!RX.in.test(l.t)&&!/عزیز|گرامی|حساب|انتقال/.test(l.t))||{t:''}).t])[0];
   const key=date+'|'+time+'|'+m.A+'|'+(type||'?');
   out.push({type:type||'out',ask:!type,a:Math.round(m.A/10),date,time,key,cat:(g=>cats(type||'out').some(c=>c[0]===g)?g:OTHER)(guess(type,ctx)),desc:[title,bank,time&&fd(time)].filter((x,i,l)=>x&&l.indexOf(x)===i).join('، '),dup:S.tx.some(t=>t.sms===key)||out.some(t=>t.key===key)})})}
 return out}
const COLORS=['#d9622b','#cf3f55','#c2478f','#7a58c1','#4a5fc1','#2f6fb5','#0f8494','#0f8a5f','#5a8f1f','#a67c00','#7d6a5b','#6f7f7b'],CICONS=['food','coffee','store','rent','sofa','wrench','bills','bolt','water','flame','wifi','phone','bus','car','fuel','plane','school','book','baby','health','pill','gym','shirt','cut','party','game','gift','paw','tree','heart','shield','bank','piggy','coins','salary','work','laptop','key','tag','other'];
let E=null,catsOff=false; // E: دسته‌ای که ویرایش می‌شود؛ catsOff: قوانین Firebase هنوز ذخیره‌ی دسته‌ها را نمی‌پذیرد
const fullCats=()=>goodCats(JSON.parse(JSON.stringify(S.cats||CATS))),keepCat=()=>{E.name=$('#cN2').value.trim()};
function catForm(keepY){const y=keepY?D.querySelector('.sb').scrollTop:0;open(top_(E.id?'ویرایش دسته':'دسته‌ی جدید','cats')+`<div class="sb"><label class="fld"><span class="ic" style="--c:${E.color};flex:none">${ic(E.icon)}</span><input id="cN2" maxlength="24" autocomplete="off" placeholder="نام دسته" aria-label="نام دسته" value="${esc(E.name)}"></label><p id="cM" class="out" role="alert"></p>
 <div><span class="lb">رنگ</span><div class="sw">${COLORS.map(c=>`<button data-act="catC" data-v="${c}" style="background:${c}" class="${c===E.color?'on':''}" aria-label="رنگ" aria-pressed="${c===E.color}"></button>`).join('')}</div></div>
 <div><span class="lb">آیکن</span><div class="ci" style="--c:${E.color}">${CICONS.map(i=>`<button data-act="catI" data-v="${i}" class="${i===E.icon?'on':''}" aria-label="آیکن" aria-pressed="${i===E.icon}"><span class="ic">${ic(i)}</span></button>`).join('')}</div></div>
 ${E.id&&E.id!==OTHER?'<small>با حذف یا تغییر نام، تراکنش‌های قبلی از بین نمی‌روند.</small>':''}</div><div class="sf">${E.id&&E.id!==OTHER?`<button class="btn del" data-act="catD" aria-label="حذف دسته">${ic('trash')}</button>`:''}<button class="btn" data-act="catS">ذخیره</button></div>`,1);if(keepY)D.querySelector('.sb').scrollTop=y}
function smsList(){const n=SMS.filter(s=>!s.dup&&!s.off).length;$('#smsL').innerHTML=SMS.map((s,i)=>`<div class="sms${s.dup||s.off?' dup':''}"><header><b class="${s.type}">${sg(s.type==='in'?'+':'−',s.a)} <small>تومان</small></b><small>${dname(s.date)}${s.time?'، '+fd(s.time):''}</small></header>${s.dup?'<small>قبلاً ثبت شده</small>':`<div class="chips">${[['out','هزینه'],['in','درآمد']].map(([v,l])=>`<button class="chip${!s.off&&s.type===v?' on':''}" data-act="stype" data-i="${i}" data-v="${v}">${l}</button>`).join('')}<button class="chip${s.off?' on':''}" data-act="stype" data-i="${i}" data-v="">ثبت نشود</button></div>${s.ask&&!s.off?'<small class="out">نوعش در پیامک معلوم نبود؛ خودتان انتخاب کنید.</small>':''}${s.off?'':`<div class="chips">${cats(s.type).map(c=>`<button class="chip${s.cat===c[0]?' on':''}" data-act="scat" data-i="${i}" data-v="${esc(c[0])}">${ic(c[1])}${esc(catName(s.type,c[0]))}</button>`).join('')}</div>`}`}</div>`).join('')||($('#smsT').value.trim()?empty('sms','برداشت یا واریزی در این متن پیدا نشد.'):'');
 const b=$('#smsOk');b.hidden=!n;b.textContent=`ثبت ${fd(n)} تراکنش`}

/* ---------- یادآورها: قسط، شارژ ساختمان و… ---------- */
let remOff=false; // قوانین Firebase هنوز یادآورها را نمی‌پذیرد؛ تا آن موقع فقط روی همین گوشی می‌مانند
const RT=[['قسط وام','اقساط و وام'],['شارژ ساختمان','اجاره و مسکن'],['اجاره','اجاره و مسکن'],['قبض','قبوض'],['بیمه','سایر'],['شهریه','بچه‌ها و مدرسه']];
const daysTo=s=>Math.round((Date.parse(s+'T00:00Z')-Date.parse(today()+'T00:00Z'))/864e5);
const dueT=s=>{const n=daysTo(s);return n<0?fd(-n)+' روز گذشته':n===0?'امروز':n===1?'فردا':fd(n)+' روز دیگر'};
const nextDue=r=>{let[y,m]=g2j(r.date);if(r.rep==='y')y++;else{y+=m===12?1:0;m=m%12+1}return j2g(y,m,Math.min(r.day,mlen(y,m)))};
const ends=r=>!r.rep||r.n===1,byDue=()=>S.rem.slice().sort((a,b)=>a.date.localeCompare(b.date));
const remRow=r=>{const c=catOf('out',r.cat),n=daysTo(r.date);return`<div class="rem"><button class="tx" data-act="remE" data-id="${esc(r.id)}"><span class="ic" style="--c:${c[2]}">${ic(c[1])}</span><span class="t"><b>${esc(r.title)}</b><small><span class="${n<=0?'out':''}">${dueT(r.date)}</span>، ${dname(r.date)}${r.a?'، '+fa(r.a)+' تومان':''}</small></span></button><button class="chip" data-act="remP" data-id="${esc(r.id)}">پرداخت شد</button></div>`};
function nearRem(){const l=byDue().filter(r=>daysTo(r.date)<=7);return l.length?`<section class="card"><div class="head"><h2>موعدهای نزدیک</h2><button data-act="rems">همه</button></div>${l.slice(0,4).map(remRow).join('')}</section>`:''}
function remForm(){const c=cats('out');if(!c.some(x=>x[0]===F.cat))c.unshift(catOf('out',F.cat));
 open(top_(F.id?'ویرایش یادآور':'یادآور جدید','rems')+`<div class="sb">${F.id?'':`<div class="chips" style="margin-inline:-18px;padding-inline:18px">${RT.map(([t],i)=>`<button class="chip${F.desc===t?' on':''}" data-act="remT" data-v="${i}">${t}</button>`).join('')}</div>`}
 <label class="fld">${ic('bell')}<input id="desc" maxlength="40" placeholder="عنوان، مثلاً قسط وام" aria-label="عنوان" autocomplete="off" value="${esc(F.desc)}"></label><p id="rM" class="out" role="alert"></p>
 <div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="۰" aria-label="مبلغ به تومان" value="${F.a?fa(F.a):''}"><small>تومان. اگر مبلغ ثابت نیست، خالی بگذارید.</small></div>
 <div><span class="lb">موعد بعدی</span><button class="fld" data-act="date">${ic('cal')}<span>${dfull(F.date)}</span>${ic('left')}</button></div>
 <div><span class="lb">تکرار</span><div class="seg s3">${[['m','ماهانه'],['y','سالانه'],['','یک بار']].map(([v,l])=>`<button data-act="remR" data-v="${v}" class="${F.rep===v?'on':''}" aria-pressed="${F.rep===v}">${l}</button>`).join('')}</div></div>
 ${F.rep?`<div><span class="lb">چند بار دیگر مانده؟</span><label class="fld">${ic('coins')}<input id="remN" inputmode="numeric" autocomplete="off" placeholder="اگر پایان ندارد، خالی بگذارید" aria-label="تعداد باقی‌مانده" value="${F.n?fd(F.n):''}"></label></div>`:''}
 <div><span class="lb">دسته</span><div class="chips" style="margin-inline:-18px;padding-inline:18px">${c.map(x=>`<button class="chip${F.cat===x[0]?' on':''}" data-act="cat" data-v="${esc(x[0])}">${ic(x[1])}${esc(catName('out',x[0]))}</button>`).join('')}</div></div></div>
 <div class="sf">${F.id?`<button class="btn del" data-act="remD" aria-label="حذف یادآور">${ic('trash')}</button>`:''}<button class="btn" data-act="save">ذخیره</button></div>`,1)}
const remMove=r=>{if(ends(r))S.rem=S.rem.filter(x=>x.id!==r.id);else{r.date=nextDue(r);if(r.n)r.n--}};
// فایل تقویم: تاریخ‌های شمسی تا یک سال تک‌تک نوشته می‌شود، چون ماه شمسی و میلادی یکی نیست
function icsAll(){const T=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),st=new Date().toISOString().replace(/[-:]|\.\d+/g,''),out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//hesab-khane//FA','CALSCALE:GREGORIAN','METHOD:PUBLISH'],lim=plus(today(),366);
 for(const r0 of S.rem){const r={...r0};for(let i=0;i<12&&r.date<=lim;i++){if(r.date>=today()){const al=t=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+T(r.title),'TRIGGER:'+t,'END:VALARM'];
   out.push('BEGIN:VEVENT','UID:'+r.id+'-'+r.date+'@hesab-khane','DTSTAMP:'+st,'DTSTART:'+r.date.replace(/-/g,'')+'T090000','DURATION:PT30M','SUMMARY:'+T(r.title),...(r.a?['DESCRIPTION:'+T(fa(r.a)+' تومان')]:[]),...al('-P1D'),...al('PT0S'),'END:VEVENT')}
   if(ends(r))break;r.date=nextDue(r);if(r.n)r.n--}}
 const enc=new TextEncoder;return[...out,'END:VCALENDAR'].map(l=>{let s='',n=0;for(const ch of l){const b=enc.encode(ch).length;if(n+b>73){s+='\r\n ';n=1}s+=ch;n+=b}return s}).join('\r\n')+'\r\n'}

/* ---------- رویدادها ---------- */
const A={
 tab(d){tab=d.v;q='';render();top0()},
 mon(d){mk+=+d.d;render()},goto(d){mk=+d.v;render()},
 ft(d){ft=d.v;render()},fu(d){fu=fu===d.v?'':d.v;render()},
 undo(){undo?.();undo=null;$('#toast').classList.remove('on')},
 close,
 new(d){F={type:d.v,a:0,cat:cats(d.v)[0][0],date:today(),desc:'',by:defBy()};form();$('#amt').focus()},
 edit(d){const t=S.tx.find(x=>x.id===d.id);if(t){F={...t,desc:t.desc||''};form()}},
 type(d){if(F.type!==d.v){F.type=d.v;F.cat=cats(d.v)[0][0];redraw()}},
 cat(d){F.cat=d.v;redraw()},by(d){F.by=d.v;redraw()},
 date(){const j=g2j(F.date);P={y:j[0],m:j[1]};cal()},back(){form()},day(d){F.date=d.v;form()},
 cp(){P.pick=!P.pick;cal()},cm(d){P.m=+d.v;P.pick=false;cal()},
 cn(d){if(P.pick)P.y+=+d.d;else{const k=P.y*12+P.m-1+ +d.d;P.y=Math.floor(k/12);P.m=k%12+1}cal()},
 save(){if(F.rem)return A.remS();if(F.pay)return A.remOk();if(!F.a){const x=D.querySelector('.amt');x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad');$('#amt').focus();return}
  const t={...F,desc:F.desc.trim()};close();mk=mkey(t.date);
  if(t.id)change('تغییرات ذخیره شد',()=>S.tx=S.tx.map(x=>x.id===t.id?t:x));else change(t.type==='in'?'درآمد ثبت شد':'هزینه ثبت شد',()=>{t.id=newId();t.at=Date.now();S.tx.push(t);S.lastBy=t.by})},
 del(){const id=F.id;close();change('تراکنش حذف شد',()=>S.tx=S.tx.filter(x=>x.id!==id))},
 budget(){ask('بودجه ماهانه',`<div class="amt"><input id="bud" inputmode="numeric" autocomplete="off" placeholder="۰" aria-label="سقف هزینه به تومان" value="${S.budget?fa(S.budget):''}"><small>تومان در ماه. برای حذف بودجه خالی بگذارید.</small></div>`,'ذخیره','budS');$('#bud').focus()},
 cats(d){const t=d.v||E?.t||'out';E={t};if(C&&catsOff){catsHelp();return}
  open(top_('دسته‌ها')+`<div class="sb"><div class="seg"><button data-act="cats" data-v="out" class="${t==='out'?'on out':''}">هزینه</button><button data-act="cats" data-v="in" class="${t==='in'?'on in':''}">درآمد</button></div><section class="card">${cats(t).map(c=>`<button class="set" data-act="catE" data-v="${esc(c[0])}"><span class="ic" style="--c:${c[2]}">${ic(c[1])}</span><span>${esc(catName(t,c[0]))}</span>${ic('left')}</button>`).join('')}</section></div><div class="sf"><button class="btn" data-act="catE" data-v="">افزودن دسته</button></div>`,1)},
 catE(d){const t=E.t,c=d.v?catOf(t,d.v):null;E={t,id:c?c[0]:'',icon:c?c[1]:'tag',color:c?c[2]:COLORS[cats(t).length%COLORS.length],name:c?catName(t,c[0]):''};catForm();if(!c)$('#cN2').focus()},
 catI(d){keepCat();E.icon=d.v;catForm(1)},catC(d){keepCat();E.color=d.v;catForm(1)},
 catS(){keepCat();const n=E.name,m=$('#cM'),{t,id,icon,color}=E;if(!n){m.textContent='نام دسته را بنویسید.';$('#cN2').focus();return}
  if(cats(t).some(c=>c[0]!==id&&catName(t,c[0])===n)){m.textContent='دسته‌ای با این نام دارید.';return}
  change(id?'دسته ذخیره شد':'دسته اضافه شد',()=>{const x=fullCats(),l=x[t],o=l.find(c=>c[0]===id),del=!o&&l.find(c=>c[4]&&(c[3]||c[0].split('~')[0])===n);
   if(o){o[1]=icon;o[2]=color;o[3]=n===o[0]?'':n}else if(del){del[1]=icon;del[2]=color;del[4]=0}else l.splice(l.findIndex(c=>c[0]===OTHER),0,[l.some(c=>c[0]===n)?n+'~'+Math.random().toString(36).slice(2,7):n,icon,color,'',0]);S.cats=x});A.cats({v:t})},
 catD(){const{t,id}=E;change('دسته حذف شد',()=>{const x=fullCats();x[t].find(c=>c[0]===id)[4]=1;S.cats=x});A.cats({v:t})},
 color(d){try{d.v?localStorage.setItem('hesab-khane-color',d.v):localStorage.removeItem('hesab-khane-color')}catch(e){}window.setTheme();render()},
 theme(d){try{d.v?localStorage.setItem('hesab-khane-theme',d.v):localStorage.removeItem('hesab-khane-theme')}catch(e){}window.setTheme();render()},
 scHelp(){const e=t=>`<bdi dir="ltr" class="en">${t}</bdi>`,l=a=>`<ol class="steps">${a.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
  open(top_('راهنمای شورتکات آیفون')+`<div class="sb"><p>با این کار، پیامک بانک که بیاید متنش خودکار کپی می‌شود و در حساب خانه فقط آن را می‌چسبانید. فقط یک بار آن را می‌سازید.</p>
  <section class="card"><h2>۱. ساختن</h2>${l([`برنامه‌ی ${e('Shortcuts')} خود آیفون را باز کنید.`,`از پایین ${e('Automation')} و بعد ${e('+')} را بزنید.`,`${e('Message')} را انتخاب کنید.`,`به ${e('Sender')} دست نزنید. در ${e('Message Contains')} بنویسید: <b>مانده</b>`,`${e('Run Immediately')} و بعد ${e('Next')} را بزنید.`,`${e('New Blank Automation')} را بزنید.`,`${e('Copy to Clipboard')} را جستجو و اضافه کنید.`,`روی کادر خالی همان دستور بزنید و ${e('Shortcut Input')} را انتخاب کنید.`,`${e('Done')} را بزنید.`])}</section>
  <section class="card"><h2>۲. یک بار دیگر برای «موجودی»</h2><p>بعضی بانک‌ها، مثل بلو، به جای «مانده» می‌نویسند «موجودی». همین مراحل را تکرار کنید و در مرحله‌ی ۴ بنویسید: <b>موجودی</b></p></section>
  <section class="card"><h2>۳. استفاده</h2>${l(['بعد از آمدن پیامک بانک، حساب خانه را باز کنید.','«از پیامک» و بعد «چسباندن پیامک کپی‌شده» را بزنید.',`اگر آیفون ${e('Paste')} را نشان داد، آن را هم بزنید.`,'مبلغ و دسته را ببینید و ثبت کنید.'])}</section>
  <section class="card"><h2>خوب است بدانید</h2><ul class="steps dot"><li><span>فقط آخرین پیامک کپی می‌ماند. اگر دو پیامک پشت سر هم آمد، اولی را دستی کپی کنید.</span></li><li><span>هر پیامکی که این کلمه را داشته باشد کپی می‌شود، حتی اگر از بانک نباشد.</span></li><li><span>نام گزینه‌ها ممکن است در آیفون شما کمی فرق کند.</span></li><li><span>اگر چیزی کپی نشد، مرحله‌ی ۸ را دوباره ببینید؛ کادر نباید خالی باشد.</span></li></ul></section></div>`)},
 rems(){F=null;const l=byDue();if(C&&remOff)window.remRetry?.();
  open(top_('یادآورها')+`<div class="sb">${l.length?`<section class="card">${l.map(remRow).join('')}</section>`:empty('bell','برای قسط، شارژ ساختمان، قبض و هر پرداخت دیگر یادآور بگذارید. موعدهای نزدیک در صفحه‌ی خانه دیده می‌شود.')}${C&&remOff&&l.length?'<small>این یادآورها فعلاً فقط روی همین گوشی است. بعد از به‌روز شدن Rules در Firebase برای همه‌ی اعضا دیده می‌شود.</small>':''}${l.length?`<button class="btn soft" data-act="remC">${ic('cal')}اعلان روی گوشی</button>`:''}</div><div class="sf"><button class="btn" data-act="remE">افزودن یادآور</button></div>`,1)},
 remE(d){const r=d.id&&S.rem.find(x=>x.id===d.id);F=r?{...r,rem:1,desc:r.title,was:r.date}:{rem:1,a:0,cat:OTHER,date:today(),desc:'',rep:'m',n:0};form()},
 remT(d){const t=RT[d.v];F.desc=t[0];if(cats('out').some(c=>c[0]===t[1]))F.cat=t[1];redraw()},
 remR(d){F.rep=d.v;if(!d.v)F.n=0;redraw()},
 remS(){const t=F.desc.trim();if(!t){$('#rM').textContent='عنوان را بنویسید.';$('#desc').focus();return}
  const r=goodRem([{...F,id:F.id||newId(),title:t,day:F.was===F.date?F.day:g2j(F.date)[2]}])[0],old=!!F.id;change(old?'یادآور ذخیره شد':'یادآور اضافه شد',()=>{S.rem=S.rem.filter(x=>x.id!==r.id);S.rem.push(r)});A.rems()},
 remD(){const id=F.id;change('یادآور حذف شد',()=>S.rem=S.rem.filter(x=>x.id!==id));A.rems()},
 remP(d){const r=S.rem.find(x=>x.id===d.id);if(!r)return;ask(esc(r.title),`<div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="۰" aria-label="مبلغ به تومان" value="${r.a?fa(r.a):''}"><small>تومان</small></div><p>${ends(r)?'این آخرین موعد است و یادآور بعد از آن حذف می‌شود.':'موعد بعدی: '+dfull(nextDue(r))}</p><button class="lnk" data-act="remK">قبلاً ثبت کرده‌ام؛ فقط برو به موعد بعدی</button>`,'ثبت هزینه','remOk');F={pay:r.id,a:r.a};if(!r.a)$('#amt').focus()},
 remOk(){if(!F.a){const x=D.querySelector('.amt');x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad');$('#amt').focus();return}
  const r=S.rem.find(x=>x.id===F.pay),a=F.a;close();if(!r)return;mk=mkey(today());change('پرداخت ثبت شد',()=>{S.tx.push({id:newId(),at:Date.now(),type:'out',a,cat:r.cat,date:today(),desc:r.title,by:defBy()});remMove(r)})},
 remK(){const r=S.rem.find(x=>x.id===F.pay);close();if(r)change(ends(r)?'یادآور تمام شد':'به موعد بعدی رفت',()=>remMove(r))},
 remC(){const B=window.AndroidBridge;if(B&&!B.calendar)return ask('اعلان روی گوشی','<p>برای این امکان باید نسخه‌ی جدید فایل اندروید (APK) را نصب کنید.</p>','باشه','rems');
  ask('اعلان روی گوشی','<p>موعدهای یک سال آینده به تقویم خود گوشی اضافه می‌شود. تقویم یک روز قبل و ساعت ۹ صبح همان روز اعلان می‌دهد، حتی وقتی این برنامه بسته است.</p><small>اگر بعداً یادآوری را عوض یا حذف کردید، موعدهای قبلی در تقویم گوشی می‌ماند و باید خودتان آن‌ها را پاک کنید.</small>','افزودن به تقویم گوشی','remX')},
 remX(){const t=icsAll();close();if(window.AndroidBridge){window.AndroidBridge.calendar(t);return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar;charset=utf-8'}));a.download='yadavar.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast('فایل تقویم را باز و تأیید کنید')},
 budS(){const v=num($('#bud').value);close();change('بودجه ذخیره شد',()=>S.budget=v)},
 member(d){const m=S.members.find(x=>x.id===d.id),acc=C&&m?.uid;ask(m?'ویرایش عضو':'عضو جدید',`<label class="fld">${ic('users')}<input id="mn" data-id="${m?esc(m.id):0}" maxlength="30" placeholder="نام عضو" autocomplete="off" value="${esc(m?.name)}"></label>${m?acc?(C.owner&&m.uid!==C.uid?'<button class="btn bad" id="kick" data-act="kick">قطع دسترسی این عضو</button><small>گوشی او دیگر حساب خانه را نمی‌بیند. تراکنش‌هایش می‌ماند.</small><p class="out" id="mE" role="alert"></p>':''):'<small>با حذف عضو، تراکنش‌های او باقی می‌ماند.</small>':''}`,'ذخیره','memS',m&&!acc&&S.members.length>1?`<button class="btn del" data-act="memD" aria-label="حذف عضو">${ic('trash')}</button>`:'');$('#mn').focus()},
 memS(){const e=$('#mn'),n=e.value.trim(),id=e.dataset.id==='0'&&!S.members.some(m=>m.id==='0')?'':e.dataset.id;if(!n)return e.focus();close();change(id?'نام تغییر کرد':'عضو اضافه شد',()=>id?S.members.find(m=>m.id===id).name=n:S.members.push({id:newId(),name:n}))},
 memD(){const id=$('#mn').dataset.id;close();if(fu===id)fu='';change('عضو حذف شد',()=>S.members=S.members.filter(m=>m.id!==id))},
 backup(){ask('پشتیبان','<p>این متن همه‌ی اطلاعات شماست. آن را در یادداشت‌ها یا پیام‌رسان برای خودتان نگه دارید.</p><textarea id="bk" readonly dir="ltr"></textarea>','کپی متن','copy',navigator.share?`<button class="btn soft" data-act="share">${ic('share')}ارسال</button>`:'');$('#bk').value=JSON.stringify({...S,members:S.members.map(({id,name})=>({id,name}))})},
 async copy(){try{await navigator.clipboard.writeText($('#bk').value);close();toast('پشتیبان کپی شد')}catch(e){$('#bk').select()}},
 share(){navigator.share({text:$('#bk').value}).catch(()=>{})},
 restore(){ask('بازیابی پشتیبان','<p>متن پشتیبان را این‌جا بچسبانید. اطلاعات فعلی این گوشی با آن جایگزین می‌شود.</p><textarea id="rs" dir="ltr" aria-label="متن پشتیبان"></textarea><p class="out" id="rsE" role="alert"></p>','بازیابی','resS')},
 resS(){try{const d=JSON.parse($('#rs').value),ok=t=>t&&(t.type==='in'||t.type==='out')&&t.a>0&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&t.id;
   if(!Array.isArray(d.tx)||!d.tx.every(ok)||!Array.isArray(d.members)||!d.members.length||!d.members.every(m=>m?.id&&m.name))throw 0;
   const n=norm({...d,tx:d.tx.map(t=>({...t,a:+t.a,cat:String(t.cat||'سایر')})),members:d.members.map(m=>({id:m.id,name:String(m.name)}))});close();change('اطلاعات برگردانده شد',()=>S=n)}
  catch(e){$('#rsE').textContent='این متن پشتیبان کامل یا درست نیست.'}},
 sms(){open(top_('ثبت از پیامک بانک')+`<div class="sb"><textarea id="smsT" style="min-height:120px" placeholder="متن یک یا چند پیامک بانک را این‌جا بچسبانید"></textarea>${navigator.clipboard?.readText?`<button class="btn soft" data-act="paste">${ic('copy')}چسباندن پیامک کپی‌شده</button>`:''}<div id="smsL" style="display:grid;gap:10px"></div></div><div class="sf"><button class="btn" id="smsOk" data-act="smsS" hidden></button></div>`,1)},
 async paste(){try{const t=await navigator.clipboard.readText();$('#smsT').value=t;SMS=parseSms(t);smsList()}catch(e){$('#smsT')?.focus()}},
 scat(d,el){SMS[d.i].cat=d.v;el.parentNode.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===el))},
 stype(d){const s=SMS[d.i];s.off=!d.v;if(d.v){s.ask=false;if(s.type!==d.v){s.type=d.v;s.cat='سایر'}}smsList()},
 smsS(){const add=SMS.filter(s=>!s.dup&&!s.off);if(!add.length)return;const by=defBy();close();mk=mkey(add[0].date);const now=Date.now();
  change(fd(add.length)+' تراکنش از پیامک ثبت شد',()=>add.forEach((s,i)=>S.tx.push({id:newId(),at:now+i,type:s.type,a:s.a,cat:s.cat,date:s.date,desc:s.desc,by,sms:s.key})))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)A[b.dataset.act](b.dataset,b)});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='amt'||t.id==='bud'){const v=num(t.value);t.value=v?fa(v):'';if(t.id==='amt')F.a=v}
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
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=e.target.closest('.gf'),q=f&&[...f.querySelectorAll('input')],nx=q&&q[q.indexOf(e.target)+1];if(nx){e.preventDefault();nx.focus();return}const a={amt:'save',desc:'save',bud:'budS',mn:'memS',cN2:'catS',lkP:'lkGo',gE:'gGo',gP:'gGo',gR:'gGo',cN:'claimN'}[e.target.id];if(a){e.preventDefault();A[a]()}else if(e.target.id==='q')e.target.blur()}});
if(!window.FIREBASE_CONFIG)render();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
