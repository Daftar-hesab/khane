'use strict';
/* ---------- قلک: پول، ارز، طلا و سکه‌ی کنارگذاشته ----------
   هر بار گذاشتن یا برداشتن یک سند جدا در plan است تا ثبت همزمان دو عضو به هم نخورد:
   {k:'s', u واحد، a مقدار (منفی = برداشتن)، r معادل تومان در همان روز، b=1 از موجودی کم یا به آن اضافه شده، t توضیح، date، by}
   قلک مشترک در S.plan است و همه‌ی اعضا می‌بینند. قلک شخصی در S.own است (o=1) و در Firebase زیر users همان کاربر می‌ماند، نه زیر خانه.
   دو قلک هیچ‌جا با هم جمع نمی‌شوند. موجودی کل = پول نقد + ارزش قلک مشترک ± بدهی و طلب اعضا با آخرین قیمت، تا برای همه‌ی اعضا یک عدد باشد. پیش از app.js بار می‌شود و فقط تابع دارد. */
// واحد: نام، نام مقدار، آیکن، رنگ، تعداد رقم اعشار، نام قیمت در tgju
const UNITS={irt:['پول (تومان)','تومان','coins','#0f8a5f',0,''],usd:['دلار','دلار','salary','#3576c4',2,'price_dollar_rl'],eur:['یورو','یورو','salary','#c2417c',2,'price_eur'],g18:['طلای 18 عیار','گرم','gift','#b58500',3,'geram18'],emami:['سکه امامی','عدد','coins','#7a52c7',0,'sekee'],bahar:['سکه بهار آزادی','عدد','coins','#7a52c7',0,'sekeb'],nim:['نیم‌سکه','عدد','coins','#7a52c7',0,'nim'],rob:['ربع‌سکه','عدد','coins','#7a52c7',0,'rob']};
const goodSave=x=>x&&x.k==='s'&&/^[\w-]{1,40}$/.test(x.id)&&Object.keys(UNITS).includes(x.u)&&Number.isFinite(+x.a)&&+x.a&&Math.abs(+x.a)<1e12&&/^\d{4}-\d\d-\d\d$/.test(x.date)?{id:String(x.id),k:'s',u:x.u,a:+x.a,r:Math.min(Math.max(Math.round(+x.r)||0,0),1e13),b:x.b?1:0,date:x.date,t:String(x.t||'').slice(0,40),by:String(x.by||'')}:null;
const goodOwn=l=>(Array.isArray(l)?l:[]).map(goodSave).filter(Boolean).map(x=>({...x,o:1}));
let ownOff=false,pigO=0; // pigO: قلک باز، 0 مشترک و 1 شخصی
// o نیاید یعنی هر دو قلک (فقط برای پیدا کردن یک ثبت)
const saves=o=>[...(o===1?[]:S.plan.filter(x=>x.k==='s')),...(o===0?[]:S.own)],held=(u,not,o)=>Math.round(saves(o).reduce((s,x)=>x.u===u&&x.id!==not?s+x.a:s,0)*1000)/1000;
const cash=()=>sum(S.tx,'in')-sum(S.tx,'out')-saves(0).reduce((s,x)=>x.b?s+Math.sign(x.a)*x.r:s,0)+memCash();
const memCash=()=>{let s=0;memFlow((d,a)=>s+=a);return s};
const qf=(u,n)=>(+n).toLocaleString('en-US',{maximumFractionDigits:UNITS[u][4]});

/* ---------- قیمت‌ها: به تومان. فقط با دکمه‌ی «به‌روزرسانی قیمت‌ها» گرفته می‌شود و نسخه‌ی آخر روی گوشی می‌ماند ---------- */
const RK='hesab-khane-rates';
let rateBusy=false,rateErr=false;
const rates=()=>lsJ(RK)||{at:0,v:{},m:{}};
/* قیمت‌ها بین همه‌ی دستگاه‌ها و اعضای خانه یکی است تا موجودی همه‌جا یک عدد باشد؛ گرفتن از سایت باز هم فقط با دکمه است.
   t زمان آخرین تغییر است و همیشه از قبلی بزرگ‌تر می‌شود تا ساعت جلو یا عقب یک گوشی مشکلی نسازد */
const goodRates=x=>{const N=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>/^[\w-]{1,9}$/.test(k)&&Number.isFinite(v)&&v>0&&v<1e13)),U=o=>Object.fromEntries(Object.entries(N(o)).filter(([u])=>u in UNITS)),h={};if(!x||typeof x!=='object'||!Number.isFinite(x.at))return null;for(const u in UNITS){const y=x.h?.[u];if(y&&Number.isFinite(y.m))h[u]={m:y.m,k:N(y.k)}}return{at:x.at,t:Number.isFinite(x.t)?x.t:x.at,v:U(x.v),m:U(x.m),h}};
const ratesPut=o=>{const p=rates();lsJ(RK,{...o,t:Math.max(Date.now(),(p.t||p.at||0)+1)});window.ratesSend?.()};
// از سرور آمد: تازه‌تر را نگه می‌دارد. true یعنی قیمت این دستگاه تازه‌تر است و باید فرستاده شود
function ratesIn(x){const r=goodRates(x),p=rates(),pt=p.t||p.at||0;if(!r||r.t<pt)return pt>0;if(r.t>pt){lsJ(RK,{...r,h:{...p.h,...r.h}});rateErr=false;if($('#pgT'))pigDraw()}return false}
// tgju قیمت‌ها را به ریال می‌دهد. این نشانی همان است که سایت‌ها برای ابزارک قیمت به کار می‌برند و خواندن از مرورگر را اجازه می‌دهد
async function rateFetch(){const ac=new AbortController,t=setTimeout(()=>ac.abort(),12000);try{const r=await fetch('https://api.tgju.org/v1/widget/tmp?keys=137203,137205,137121,137138,137137,137139,137140',{signal:ac.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw 0;
 const v={},l=(await r.json()).response.indicators;for(const u in UNITS){const x=l.find(i=>i.name===UNITS[u][5]),n=x?Math.round(+String(x.p).replace(/,/g,'')/10):0;if(n>0)v[u]=n}return v}finally{clearTimeout(t)}}
// قیمت دستی تا وقتی کاربر آن را بردارد به جای قیمت سایت می‌نشیند
const rate=u=>u==='irt'?1:rates().m?.[u]||rates().v?.[u]||0;
const worth=(u,o)=>held(u,0,o)*rate(u),piggy=o=>Object.keys(UNITS).reduce((s,u)=>s+worth(u,o),0),noRate=o=>Object.keys(UNITS).filter(u=>held(u,0,o)&&!rate(u));
const ago=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?L('همین الان'):m<60?L('{0} دقیقه پیش',fd(m)):m<1440?L('{0} ساعت پیش',fd(Math.floor(m/60))):L('{0} روز پیش',fd(Math.floor(m/1440)))};
async function ratesGo(){if(rateBusy)return;rateBusy=true;pigBar();
 try{const v=await rateFetch();if(!v.usd&&!v.g18)throw 0;const o=rates();ratesPut({...o,at:Date.now(),v:{...o.v,...v}});rateErr=false;await ratePast()}catch(e){rateErr=true}
 rateBusy=false;if(!window.FIREBASE_CONFIG||C&&!need)render();if($('#pgT'))pigDraw()}
// قیمت پایان ماه‌های گذشته برای «روند دارایی»: برای هر نوعی که در قلک هست، ماهی یک بار همراه همان دکمه گرفته می‌شود
async function ratePast(){const now=mkey(today()),h={...rates().h};await Promise.all(Object.keys(UNITS).filter(u=>u!=='irt'&&saves().some(x=>x.u===u)&&h[u]?.m!==now).map(async u=>{const ac=new AbortController,t=setTimeout(()=>ac.abort(),12000);try{
  const r=await fetch(`https://api.tgju.org/v1/market/indicator/summary-table-data/${UNITS[u][5]}?start=0&length=400`,{signal:ac.signal,credentials:'omit',referrerPolicy:'no-referrer'}),k={};for(const x of(await r.json()).data){const d=String(x[6]).replace(/\//g,'-'),p=Math.round(+String(x[3]).replace(/,/g,'')/10);if(!/^\d{4}-\d\d-\d\d$/.test(d)||!(p>0))continue;const m=mkey(d);if(!k[m]||k[m][0]<d)k[m]=[d,p]}
  if(Object.keys(k).length)h[u]={m:now,k:Object.fromEntries(Object.entries(k).map(([m,v])=>[m,v[1]]))}}catch(e){}finally{clearTimeout(t)}}));ratesPut({...rates(),h})}
const ratePastOf=(u,k)=>{const h=rates().h?.[u]?.k;for(let i=0;h&&i<3;i++)if(h[k-i])return h[k-i];return 0},rateAt=(u,k)=>u==='irt'?1:k>=mkey(today())?rate(u):ratePastOf(u,k)||rate(u);
const rateGap=ks=>saves(0).some(x=>x.u!=='irt'&&ks.some(k=>k<mkey(today())&&k>=mkey(x.date)&&!ratePastOf(x.u,k)));

/* ---------- سود و زیان: قیمت خرید به روش میانگین؛ فقط چیزی که الان در قلک است ---------- */
function cost(u,o){let q=0,c=0,ok=true;for(const x of saves(o).filter(x=>x.u===u).sort((a,b)=>a.date.localeCompare(b.date)||(b.a>0)-(a.a>0)||a.id.localeCompare(b.id))){if(x.a>0){if(!x.r)ok=false;q+=x.a;c+=x.r}else{c-=q>0?c*Math.min(1,-x.a/q):0;q+=x.a}if(q<1e-6){q=c=0;ok=true}}return ok?c:0}
const gainT=(w,c)=>{const g=Math.round(w-c),p=Math.abs(g/c*100);return`<span class="${g<0?'out':'in'}">${g<0?L('زیان {0}',fa(-g)):L('سود {0}',fa(g))} (${p<10?+p.toFixed(1):Math.round(p)}%)</span>`};
const gainAll=o=>{const l=Object.keys(UNITS).filter(u=>u!=='irt'&&held(u,0,o)&&rate(u)).map(u=>[worth(u,o),cost(u,o)]).filter(x=>x[1]);return l.length?gainT(l.reduce((s,x)=>s+x[0],0),l.reduce((s,x)=>s+x[1],0)):''};
function pigBar(){const e=$('#pgB');if(!e)return;const r=rates();e.innerHTML=`<small class="${rateErr?'out':''}">${rateBusy?L('در حال گرفتن قیمت…'):rateErr?r.at?L('قیمت تازه نرسید؛ قیمت {0}',ago(r.at)):L('قیمت‌ها نرسید'):r.at?L('قیمت از tgju.org، {0}',ago(r.at)):L('قیمت هنوز گرفته نشده')}</small><button class="btn soft" data-act="pgR"${rateBusy?' disabled':''}>${ic('restore')}${L('به‌روزرسانی قیمت‌ها')}</button>`}

/* ---------- صفحه‌ی قلک ---------- */
const pigLine=()=>{const b=(o,t)=>`<button class="pgl" data-act="piggy" data-v="${o}">${ic('piggy')}<span>${t}</span>${ic('left')}</button>`,s=saves(0).length,m=C&&S.own.length,o=debt('o',1),l=debt('l',1),d=t=>`<button class="pgl" data-act="debts">${ic('coins')}<span>${t}</span>${ic('left')}</button>`;return`<div class="pgls">${s?b(0,C?L('نقد {0} + قلک مشترک {1}',signed(cash()),fa(piggy(0))):L('نقد {0} + قلک {1}',signed(cash()),fa(piggy(0)))):(m?'':b(0,L('قلک')))+(o||l?d(L('نقد {0}',signed(cash()))):'')}${o?d(L('بدهی خانه به اعضا')+' '+sg('−',o)):''}${l?d(L('طلب خانه از اعضا')+' '+sg('+',l)):''}${m?b(1,L('قلک شخصی {0}، جدا از موجودی کل',fa(piggy(1)))):''}${noRate().length?b(noRate(0).length?0:1,L('قیمت هنوز گرفته نشده')):''}</div>`};
// متن ردیف تنظیمات
const pigSet=()=>{const l=[];if(saves(0).length)l.push(C?L('مشترک: {0} تومان',fa(piggy(0))):L('{0} تومان',fa(piggy(0))));if(C&&S.own.length)l.push(L('شخصی: {0} تومان',fa(piggy(1))));return l.join('<br>')||L('پول، دلار، طلا و سکه‌ی کنارگذاشته')};
const pigSeg=act=>C?`<div class="seg">${[[0,L('مشترک')],[1,L('شخصی')]].map(([v,l])=>`<button data-act="${act}" data-v="${v}" class="${pigO===v?'on':''}" aria-pressed="${pigO===v}">${l}</button>`).join('')}</div>`:'';
function pigDraw(){const o=pigO,us=Object.keys(UNITS).filter(u=>held(u,0,o)),l=saves(o).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)),y=D.querySelector('.sb')?.scrollTop||0;
 $('#pgT').innerHTML=`<div class="pgt"><small>${!C?L('ارزش قلک'):o?L('ارزش قلک شخصی؛ بقیه‌ی اعضا نمی‌بینند'):L('ارزش قلک مشترک؛ همه‌ی اعضا می‌بینند')}</small><b>${fa(piggy(o))}</b><small>${L('تومان')}</small>${gainAll(o)?`<small class="pgn">${gainAll(o)}</small>`:''}</div>${noRate(o).length?`<p class="out">${L('قیمت {0} معلوم نیست و در جمع حساب نشده است.',noRate(o).map(u=>L(UNITS[u][0])).join(CM()))}</p>`:''}
 ${us.length?`<section class="card">${us.map(u=>{const x=UNITS[u];return`<button class="tx" data-act="pgP" data-v="${u}"${u==='irt'?' disabled':''}><span class="ic" style="--c:${x[3]}">${ic(x[2])}</span><span class="t"><b>${L(x[0])}</b><small>${u==='irt'?'':`${qf(u,held(u,0,o))} ${L(x[1])}${rate(u)?CM()+L('هر {0} {1} تومان',L(x[1]),fa(rate(u))):''}${rates().m?.[u]?CM()+L('قیمت دستی'):''}`}</small>${u!=='irt'&&rate(u)&&cost(u,o)?`<small class="pgn">${L('خرید {0}',fa(cost(u,o)))}${CM()}${gainT(worth(u,o),cost(u,o))}</small>`:''}</span><span class="m">${rate(u)?fa(worth(u,o)):'—'}</span></button>`}).join('')}</section>`:empty('piggy',L('پول، دلار، طلا یا سکه‌ای که کنار گذاشته‌اید را این‌جا ثبت کنید. ارزش آن با آخرین قیمت در موجودی کل حساب می‌شود.'))}
 <div class="pgb" id="pgB"></div>
 ${l.length?`<section class="card"><div class="head"><h2>${L('سابقه')}</h2></div>${l.slice(0,300).map(x=>`<div class="tx pgh"><span class="t"><b>${x.a>0?L('گذاشتن'):L('برداشتن')} <i class="${x.a>0?'in':'out'}">\u2066${x.a>0?'+':'−'}${qf(x.u,Math.abs(x.a))}\u2069 ${L(UNITS[x.u][1])}</i></b><small>${[x.t?esc(digits(x.t)):'',x.u==='irt'||x.u==='usd'||x.u==='eur'?'':L(UNITS[x.u][0]),dname(x.date),S.members.length>1&&x.by&&!o?esc(who(x.by)):'',x.b&&!o?x.a>0?L('از موجودی'):L('به موجودی'):''].filter(Boolean).join(CM())}</small></span><button data-act="pgE" data-id="${esc(x.id)}" aria-label="${L('ویرایش')}">${ic('pencil')}</button><button class="out" data-act="pgX" data-id="${esc(x.id)}" aria-label="${L('حذف')}">${ic('trash')}</button></div>`).join('')}</section>`:''}`;
 pigBar();if(D.querySelector('.sb'))D.querySelector('.sb').scrollTop=y}
const pigNum=(u,s)=>{let v=digits(s).replace(/[٬\s]/g,'').replace(/٫/g,'.');if(!UNITS[u][4])v=v.replace(/\D/g,'');else if(u!=='g18')v=v.replace(/[,،](?=\d{3}(\D|$))/g,'');v=v.replace(/[,،\/]/g,'.').replace(/[^\d.]/g,'');const n=parseFloat(v)||0,k=10**UNITS[u][4];return Math.min(Math.round(n*k)/k,999999999999)};
const pigGuess=()=>{if(F.u!=='irt'&&!F.own){F.a=Math.round((F.q||0)*rate(F.u));const e=$('#amt');if(e)e.value=F.a?fa(F.a):''}};
function pigForm(){const x=UNITS[F.u],out=F.dir<0,y=D.querySelector('.sb')?.scrollTop||0,us=Object.keys(UNITS).filter(u=>!out||held(u,F.id,pigO)>0||u===F.u);
 open(top_(F.id?L('ویرایش'):out?L('برداشتن از قلک'):L('گذاشتن در قلک'),'piggy')+`<div class="sb">${F.id||out?C?`<small>${pigO?L('قلک شخصی'):L('قلک مشترک')}</small>`:'':pigSeg('pgO')}${C?`<small>${pigO?L('بقیه‌ی اعضای خانه نمی‌بینند.'):L('همه‌ی اعضای خانه می‌بینند.')}</small>`:''}<div class="chips" style="margin-inline:-18px;padding-inline:18px">${us.map(u=>`<button class="chip${F.u===u?' on':''}" data-act="pgU" data-v="${u}" aria-pressed="${F.u===u}">${ic(UNITS[u][2])}${L(UNITS[u][0])}</button>`).join('')}</div>
 <div class="amt"><input id="pgQ" inputmode="${x[4]?'decimal':'numeric'}" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مقدار')}" value="${F.qs||''}"><small>${L(x[1])}${out?CM()+L('در قلک: {0}',qf(F.u,held(F.u,F.id,pigO))):''}</small></div><p id="rM" class="out" role="alert"></p>
 ${F.u==='irt'?'':`<div><span class="lb">${out?L('به چه مبلغی فروختید؟'):L('به چه مبلغی خریدید؟')}</span><label class="fld">${ic('coins')}<input id="amt" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}" value="${F.a?fa(F.a):''}"><small>${L('تومان')}</small></label><small>${rate(F.u)?L('با آخرین قیمت گرفته‌شده پر می‌شود؛ اگر فرق دارد عوضش کنید.'):L('قیمت هنوز گرفته نشده؛ خودتان بنویسید یا اول در قلک «به‌روزرسانی قیمت‌ها» را بزنید.')}</small></div>`}
 ${pigO?`<small>${L('قلک شخصی از موجودی خانه جداست و چیزی از آن کم یا به آن اضافه نمی‌کند.')}</small>`:`<div><span class="lb">${out?L('پولش کجا رفت؟'):L('از کجا آمد؟')}</span><div class="seg">${(out?[[1,L('به موجودی برگشت')],[0,L('خارج شد')]]:[[1,L('از موجودی')],[0,L('از قبل داشتم')]]).map(([v,l])=>`<button data-act="pgS" data-v="${v}" class="${F.b===v?'on':''}" aria-pressed="${F.b===v}">${l}</button>`).join('')}</div><small>${out?F.b?L('پول نقد به همین اندازه زیاد می‌شود.'):L('فقط از قلک کم می‌شود.'):F.b?L('از پول نقد کم و به قلک اضافه می‌شود؛ هزینه حساب نمی‌شود.'):L('پول نقد عوض نمی‌شود و به موجودی کل اضافه می‌شود.')}</small></div>`}
 <button class="fld" data-act="date">${ic('cal')}<span>${dfull(F.date)}</span>${ic('left')}</button>
 <label class="fld">${ic('pencil')}<input id="desc" maxlength="40" placeholder="${L('توضیح (اختیاری)')}" autocomplete="off" value="${esc(F.desc)}"></label></div>
 <div class="sf">${F.id?`<button class="btn del" data-act="pgD" aria-label="${L('حذف')}">${ic('trash')}</button>`:''}<button class="btn" data-act="save">${L('ذخیره')}</button></div>`,1);D.querySelector('.sb').scrollTop=y}
/* ---------- کارت قلک در خانه: حلقه‌ی سهم هر نوع. رنگ هر نوع ثابت است و سکه‌ها یکی حساب می‌شوند ---------- */
const PIGS=[['پول',['irt']],['دلار',['usd']],['یورو',['eur']],['طلا',['g18']],['سکه',['emami','bahar','nim','rob']]];
function pigCard(o){if(!saves(o).length)return'';const all=piggy(o),g=PIGS.map(([n,us])=>{const h=us.filter(u=>held(u,0,o));return{n,h,v:h.reduce((s,u)=>s+worth(u,o),0),c:UNITS[us[0]][3],q:us.length<2&&h.length&&us[0]!=='irt'?`${qf(us[0],held(us[0],0,o))} ${L(UNITS[us[0]][1])}`:''}}).filter(x=>x.h.length),p=g.filter(x=>x.v>0),r=rates();if(!g.length)return'';let off=0;
 // تکه‌ی خیلی کوچک هم دیده شود؛ فاصله‌ی باریک بین تکه‌ها
 const mn=p.map(x=>Math.max(x.v/all*100,2.5)),t=mn.reduce((a,b)=>a+b,0),arc=p.map((x,i)=>{const l=mn[i]/t*100,k=p.length>1?1.2:0,s=`<circle cx="50" cy="50" r="41" stroke="${x.c}" pathLength="100" stroke-dasharray="${l-k} 100" stroke-dashoffset="${-off-k/2}"/>`;off+=l;return s}).join('');
 const pc=v=>{const x=v/all*100;return x<1?'\u2066<1%\u2069':fd(Math.round(x))+'%'};
 return`<section class="card pgc"><div class="head"><h2>${!C?L('قلک'):o?L('قلک شخصی'):L('قلک مشترک')}</h2><button data-act="piggy" data-v="${o}">${L('باز کردن')}</button></div><button class="pgk" data-act="piggy" data-v="${o}">${p.length?`<svg viewBox="0 0 100 100" aria-hidden="true">${arc}</svg>`:''}<span class="pgg"><b data-n="pig${o}">${fa(all)}<i>${L('تومان')}</i></b>${gainAll(o)?`<small class="pgn">${gainAll(o)}</small>`:''}${o?`<small>${L('بقیه‌ی اعضا نمی‌بینند')}</small>`:''}</span></button><div class="pgs">${g.map(x=>`<div><i style="background:${x.c}"></i><span>${L(x.n)}${x.q?`<small>${x.q}</small>`:''}</span><b>${x.v?fa(x.v):L('بی‌قیمت')}</b><em>${x.v?pc(x.v):''}</em></div>`).join('')}</div>${g.some(x=>x.n!=='پول')?`<small>${r.at?L('قیمت از tgju.org، {0}',ago(r.at)):L('قیمت هنوز گرفته نشده')}</small>`:''}</section>`}
const PIGGY={
 pgT(d){pigO=+d.v;A.piggy()},pgO(d){pigO=+d.v;pigForm()},
 piggy(d){F=null;if(d?.v)pigO=+d.v;if(!C)pigO=0;const off=pigO?ownOff:planOff;if(C&&off)pigO?window.ownRetry?.():window.planRetry?.();open(top_(L('قلک'))+`<div class="sb">${pigSeg('pgT')}<div id="pgT" class="pgw"></div>${C&&off&&saves(pigO).length?pigO?`<small>${L('این قلک فعلاً فقط روی همین گوشی است. بعد از به‌روز شدن Rules در Firebase در حساب خودتان هم ذخیره می‌شود.')}</small>`:`<small>${L('این‌ها فعلاً فقط روی همین گوشی است. بعد از به‌روز شدن Rules در Firebase برای همه‌ی اعضا دیده می‌شود.')}</small>`:''}</div><div class="sf">${saves(pigO).length?`<button class="btn soft" data-act="pgN" data-v="-1">${L('برداشتن')}</button>`:''}<button class="btn" data-act="pgN" data-v="1">${L('گذاشتن')}</button></div>`,1);pigDraw()},
 pgR(){ratesGo()},
 pgN(d){const dir=+d.v,u=dir<0?Object.keys(UNITS).find(u=>held(u,0,pigO)>0):'irt';if(!u)return toast(L('قلک خالی است'));F={sv:1,dir,u,q:0,qs:'',a:0,b:1,date:today(),desc:'',by:defBy()};pigForm();$('#pgQ').focus()},
 pgE(d){const x=saves().find(p=>p.id===d.id);if(!x)return;pigO=x.o?1:0;F={sv:1,id:x.id,dir:Math.sign(x.a),u:x.u,q:Math.abs(x.a),qs:qf(x.u,Math.abs(x.a)).replace(/,/g,x.u==='irt'?',':''),a:x.r,own:1,b:x.b,date:x.date,desc:x.t,by:x.by};pigForm()},
 pgU(d){F.u=d.v;F.q=pigNum(F.u,F.qs);F.own=0;F.a=0;F.qs=F.q?F.u==='irt'?fa(F.q):String(F.q):'';if(F.u!=='irt')F.a=Math.round(F.q*rate(F.u));pigForm()},
 pgS(d){F.b=+d.v;pigForm()},
 pgV(){const m=$('#rM');if(!F.q)return needAmt('#pgQ');if(F.dir<0&&F.q>held(F.u,F.id,pigO)){m.textContent=L('در قلک فقط {0} {1} هست.',qf(F.u,held(F.u,F.id,pigO)),L(UNITS[F.u][1]));return}
  if(F.u!=='irt'&&F.b&&!pigO&&!F.a){m.textContent=L('مبلغ به تومان را بنویسید تا موجودی درست حساب شود.');$('#amt').focus();return}
  const f=F,x=goodSave({id:f.id||newId(),k:'s',u:f.u,a:f.dir*f.q,r:f.u==='irt'?f.q:f.a,b:pigO?0:f.b,date:f.date,t:digits(f.desc.trim()),by:f.by}),k=pigO?'own':'plan';if(pigO)x.o=1;
  // با کم یا حذف کردن یک «گذاشتن»، قلک نباید منفی شود
  if(held(x.u,x.id,pigO)+x.a<0){m.textContent=L('قبلاً بیشتر از این برداشته‌اید؛ اول آن برداشت را حذف یا ویرایش کنید.');return}
  change(f.dir>0?L('در قلک گذاشته شد'):L('از قلک برداشته شد'),()=>{S[k]=S[k].filter(p=>p.id!==x.id);S[k].push(x)});A.piggy()},
 pgD(){const{id,u}=F,m=$('#rM'),k=pigO?'own':'plan';if(held(u,id,pigO)<0){m.textContent=L('قبلاً بیشتر از این برداشته‌اید؛ اول آن برداشت را حذف یا ویرایش کنید.');return}change(L('حذف شد'),()=>S[k]=S[k].filter(x=>x.id!==id));A.piggy()},
 // حذف از خود فهرست؛ با «بازگردانی» برمی‌گردد
 pgX(d){const x=saves().find(p=>p.id===d.id);if(!x)return;const o=x.o?1:0,k=o?'own':'plan';if(held(x.u,x.id,o)<0)return toast(L('قبلاً بیشتر از این برداشته‌اید؛ اول آن برداشت را حذف یا ویرایش کنید.'));change(L('حذف شد'),()=>S[k]=S[k].filter(p=>p.id!==x.id));const y=D.querySelector('.sb')?.scrollTop||0;A.piggy();D.querySelector('.sb').scrollTop=y},
 pgP(d){const u=d.v,x=UNITS[u],r=rates();open(top_(L('قیمت {0}',L(x[0])),'piggy')+`<div class="sb"><p>${r.v?.[u]?L('قیمت tgju.org: {0} تومان',fa(r.v[u])):L('قیمت سایت هنوز نرسیده است.')}</p><div class="amt"><input id="bud" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('قیمت دستی')}" value="${r.m?.[u]?fa(r.m[u]):''}"><small>${L('تومان. برای قیمت خودکار خالی بگذارید.')}</small></div></div><div class="sf"><button class="btn" data-act="pgM" data-v="${u}">${L('ذخیره')}</button></div>`,1)},
 pgM(d){const r=rates(),n=num($('#bud').value),m={...r.m};n?m[d.v]=n:delete m[d.v];ratesPut({...r,m});render();A.piggy()}};
