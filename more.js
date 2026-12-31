'use strict';
/* ---------- پشتیبان، روند دارایی و خریدهای تکراری ----------
   پیش از app.js بار می‌شود و فقط تابع دارد. */
const BKK='hesab-khane-bk',dayGap=s=>s?Math.round((new Date(today())-new Date(s))/864e5):1e4;

/* ---------- پشتیبان: فایل ‎.hesab که فقط همین برنامه می‌خواند (پشتیبان‌های متنی قبلی هم خوانده می‌شود)؛ قلک شخصی فقط با انتخاب خود کاربر ---------- */
let bkOwn=false,RS=null; // RS: پشتیبان خوانده‌شده که منتظر تأیید است
const bkData=()=>({app:'hesab-khane',v:1,at:today(),u:C?C.uid:'',tx:S.tx,members:S.members.map(({id,name})=>({id,name})),budget:S.budget,cats:S.cats,rem:S.rem,plan:S.plan,...(bkOwn?{own:S.own}:{})});
// ساختار فایل: واژه‌ی HESAB، یک بایت نوع (1 فشرده‌ی gzip، 0 برای مرورگرهای قدیمی) و بعد داده. رمزنگاری نیست
const bkPipe=async(b,T)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer()),bkFlip=b=>b.map(x=>x^165);
async function bkPack(o){const t=new TextEncoder().encode(JSON.stringify(o)),z=!!window.CompressionStream,d=z?await bkPipe(t,new CompressionStream('gzip')):bkFlip(t),r=new Uint8Array(d.length+6);r.set([72,69,83,65,66,z?1:0]);r.set(d,6);return r}
async function bkOpen(b){const de=new TextDecoder;if(de.decode(b.subarray(0,5))!=='HESAB')return de.decode(b);const d=b.subarray(6);return de.decode(b[5]?await bkPipe(d,new DecompressionStream('gzip')):bkFlip(d))}
// نسخه‌ی 1.3 برنامه‌ی اندروید فایل را ذخیره و انتخاب می‌کند؛ نسخه‌های قبل نه
const bkOld=()=>!!window.AndroidBridge&&!window.AndroidBridge.save;
const bkMark=()=>{lsJ(BKK,{d:today()});if(tab==='home')render()};
// یادآوری ماهانه فقط برای سازنده‌ی خانه تا همه‌ی اعضا با آن درگیر نشوند
function bkCard(){const b=lsJ(BKK)||{};return bkOld()||(C&&!C.owner)||S.tx.length<20||dayGap(b.d)<30||b.z>today()?'':`<section class="card bkc"><p style="font-weight:600">${b.d?L('یک ماه از آخرین پشتیبان گذشته'):L('هنوز پشتیبان نگرفته‌اید')}<br><small style="font-weight:400">${L('یک فایل برای روز مبادا نگه دارید.')}</small></p><div><button class="btn soft" data-act="bkZ">${L('بعداً')}</button><button class="btn soft" data-act="backup">${L('گرفتن')}</button></div></section>`}
// چیزهایی از پشتیبان که الان در برنامه نیست
function bkMiss(d){const has=k=>new Set(S[k].map(x=>x.id)),t=has('tx'),r=has('rem'),p=has('plan'),o=has('own'),by=new Map(d.members.map(m=>[m.id,(S.members.find(x=>x.id===m.id)||S.members.find(x=>x.name===m.name)||m).id])),to=id=>by.get(id)||id,
  x={tx:d.tx.filter(v=>!t.has(v.id)).map(v=>({...v,by:to(v.by)})),rem:d.rem.filter(v=>!r.has(v.id)),plan:d.plan.filter(v=>!p.has(v.id)).map(v=>v.to?{...v,to:to(v.to)}:v.m?{...v,m:to(v.m)}:v.by?{...v,by:to(v.by)}:v),own:C&&d.u===C.uid?d.own.filter(v=>!o.has(v.id)):[]};
 const used=new Set([...x.tx.map(v=>v.by),...x.plan.map(v=>v.m||v.by)]);x.members=d.members.filter(m=>used.has(m.id)&&!S.members.some(v=>v.id===m.id));
 x.cats={out:[],in:[]};if(d.cats)for(const k of['out','in'])x.cats[k]=d.cats[k].filter(c=>!allCats(k).some(v=>v[0]===c[0]));return x}
function bkRead(s){const d=JSON.parse(s),txt=(v,n)=>String(v??'').slice(0,n);if(!d||!Array.isArray(d.tx)||!Array.isArray(d.members)||!d.members.length)throw 0;
 const tx=d.tx.map(t=>{const a=Math.round(+t?.a);if(!t||!/^[\w-]{1,60}$/.test(t.id)||(t.type!=='in'&&t.type!=='out')||!(a>0&&a<1e12)||!/^\d{4}-\d\d-\d\d$/.test(t.date))throw 0;return{id:String(t.id),type:t.type,a,cat:txt(t.cat||OTHER,40),date:t.date,desc:txt(t.desc,200),by:txt(t.by,60),at:+t.at||0,...(t.sms?{sms:txt(t.sms,100)}:{})}});
 const members=d.members.map(m=>{if(!m?.id||!m.name)throw 0;return{id:txt(m.id,60),name:txt(m.name,30)}});
 return{at:/^\d{4}-\d\d-\d\d$/.test(d.at)?d.at:'',u:txt(d.u,128),...norm({tx,members,budget:Math.min(+d.budget||0,1e12-1),lastBy:d.lastBy,cats:d.cats,rem:d.rem,plan:d.plan,own:d.own})}}
function bkShow(s){const e=$('#rsP'),b=$('#rsB');RS=null;b.hidden=true;e.className='';if(!s.trim()){e.textContent='';return}
 let d;try{d=bkRead(s)}catch(_){e.className='out';e.textContent=L('این پشتیبان کامل یا درست نیست.');return}
 const when=d.at?L('پشتیبان {0}',dfull(d.at))+'<br>':'';if(!C){RS=d;b.hidden=false;e.innerHTML=when+L('{0} تراکنش دارد و جای اطلاعات این گوشی را می‌گیرد.',fd(d.tx.length));return}
 const x=bkMiss(d),l=[[x.tx.length,L('تراکنش')],[x.rem.length,L('یادآور')],[x.plan.length,L('مورد در هدف، بدهی و قلک مشترک')],[x.own.length,L('مورد در حساب و قلک شخصی')],[x.cats.out.length+x.cats.in.length,L('دسته')],[x.members.length,L('عضو')]].filter(v=>v[0]);
 if(!l.length){e.innerHTML=when+L('چیزی کم نیست؛ همه‌ی اطلاعات این پشتیبان در برنامه هست.');return}
 RS=x;b.hidden=false;e.innerHTML=when+L('این‌ها در برنامه نیست و برمی‌گردد:')+`<br><b>${l.map(([n,t])=>fd(n)+' '+t).join(CM())}</b>`}

/* ---------- خریدهای تکراری: دسته و توضیح یکسان که در چهار ماه اخیر دست‌کم دو بار ثبت شده ---------- */
function often(type){const from=plus(today(),-120),m=new Map;for(const t of F&&F.fo==='p'?mine_():S.tx){if(t.type!==type||t.date<from)continue;const k=t.cat+'\n'+(t.desc||'').trim(),o=m.get(k)||{n:0,d:'',at:0};o.n++;if(t.date>o.d||t.date===o.d&&t.at>=o.at)Object.assign(o,{d:t.date,at:t.at,a:t.a,cat:t.cat,desc:(t.desc||'').trim()});m.set(k,o)}
 return[...m.values()].filter(o=>o.n>1&&cats(type).some(c=>c[0]===o.cat)).sort((x,y)=>y.n-x.n||y.d.localeCompare(x.d)).slice(0,6)}
const oftenRow=()=>{const l=F.id?[]:often(F.type);return l.length?`<div class="chips oft" style="margin-inline:-18px;padding-inline:18px">${l.map((o,i)=>`<button class="chip${F.a===o.a&&F.cat===o.cat&&F.desc.trim()===o.desc?' on':''}" data-act="oft" data-i="${i}">${ic(catOf(F.type,o.cat)[1])}<span>${esc(digits(o.desc)||catName(F.type,o.cat))}</span><small>${fa(o.a)}</small></button>`).join('')}</div>`:''};

/* ---------- روند دارایی: پول نقد + قلک مشترک در پایان هر ماه ---------- */
let trK=0;
/* ---------- جابه‌جایی پول: قلک مشترک و داد و ستد اعضا. درآمد یا هزینه نیست ولی در فهرست تراکنش‌ها دیده می‌شود ----------
   hid یعنی در فهرست نمی‌آید چون خود تراکنش آمده، own یعنی خرج شخصی با پول خانه؛ a اثر بر موجودی کل نقد (صفر یعنی نقدی جابه‌جا نشده)، v مبلغ. قلک شخصی این‌جا نمی‌آید چون بقیه‌ی خانه آن را نمی‌بینند */
const atOf=id=>+String(id).replace(/^[wx]-/,'').split('-')[0]||0;
function moves(){const l=[];for(const x of saves(0)){const g=x.a>0;l.push({date:x.date,at:atOf(x.id),k:'pig',a:x.b?-Math.sign(x.a)*x.r:0,v:x.r,by:x.by,t:L(g?'گذاشتن در قلک':'برداشتن از قلک'),s:[x.u==='irt'?'':qf(x.u,Math.abs(x.a))+' '+L(UNITS[x.u][1]),x.t],act:'pgE',id:x.id,i:'piggy',c:UNITS[x.u][3]})}
 const T=new Set(S.tx.map(t=>pid('w-',t.id)));for(const x of passes())if(x.a)l.push({date:x.date,at:x.at,k:'mem',by:x.m,act:'memA',id:x.m,i:'coins',c:'#7a58c1',a:x.a,v:Math.abs(x.a),t:x.a>0?L('{0} به خانه پول داد',who(x.m)):L('{0} از خانه پول گرفت',who(x.m)),s:[]});
 for(const x of S.plan){if(!x.m)continue;const o=x.k==='o',w=who(x.m),lk=x.id.startsWith('w-'),z={k:'mem',by:x.m,act:lk?'memA':'planV',id:lk?x.m:x.id,i:'coins',c:'#7a58c1'};if(!isPass(x))l.push(lk?{...z,date:x.c,at:atOf(x.id),a:o?x.a:-x.a,v:x.a,t:o?L('درآمد شخصی {0} در حساب خانه',w):L('خرج شخصی {0} از حساب خانه',w),s:[],...(T.has(x.id)?{hid:1}:{own:1})}:{...z,date:x.c,at:atOf(x.id),a:x.b?o?x.a:-x.a:0,v:x.a,t:o?L('{0} به خانه پول داد',w):L('{0} از خانه پول گرفت',w),s:[x.t]});
  x.p.forEach((p,n)=>p[3]||l.push({...z,date:p[0],at:p[0]===x.c?atOf(x.id)+n+1:n,a:p[2]?o?-p[1]:p[1]:0,v:p[1],t:o?L('{0} طلبش را پس گرفت',w):L('{0} بدهی‌اش را پس داد',w),s:[x.t]}))}return l}
const mvRow=(x,day)=>`<button class="tx" data-act="${x.act}" data-id="${esc(x.id)}"><span class="ic" style="--c:${x.c}">${ic(x.i)}</span><span class="t"><b>${esc(x.t)}</b><small>${esc([day?dname(x.date):'',x.k==='pig'&&S.members.length>1&&x.by?who(x.by):'',...x.s.map(s=>digits(s||'')),x.a?'':L('بدون تغییر نقد')].filter(Boolean).join(CM()))}</small></span><span class="m mv">${x.a?sg(x.a>0?'+':'−',x.a):x.v?fa(x.v):''}</span></button>`;
const anyRow=(x,day)=>x.act?mvRow(x,day):row(x,day);
// نقد خانه از اول تا آخر ماه؛ جمع همه‌ی ردیف‌ها با «نقد» صفحه‌ی خانه یکی است
function flowCard(){const f=[0,0,0,0,0,0,0],add=(d,i,a)=>{const k=mkey(d);if(k<mk)f[0]+=a;else if(k===mk)f[i]+=a};for(const t of S.tx)t.type==='in'?add(t.date,1,t.a):add(t.date,2,-t.a);const mv=moves();for(const x of mv)if(x.a)add(x.date,x.k==='pig'?x.a<0?3:4:x.a>0?5:6,x.a);
 const end=f.reduce((s,x)=>s+x,0);if(!f.some(Boolean))return'';const r=(t,v,c='')=>`<div class="hist"><span>${t}</span><b class="${c}">${v}</b></div>`;
 return`<section class="card" id="flw"><div class="head"><h2>${L('گردش نقد خانه')}</h2></div>${r(L('اول ماه'),signed(f[0]))}${[L('درآمد'),L('هزینه'),L('به قلک مشترک رفت'),L('از قلک مشترک آمد'),L('از اعضا آمد'),L('به اعضا داده شد')].map((t,i)=>f[i+1]?r(t,sg(f[i+1]<0?'−':'+',f[i+1]),i===0?'in':i===1?'out':''):'').join('')}${r(`<strong>${mk===mkey(today())?L('الان'):L('پایان ماه')}</strong>`,signed(end))}</section>`}

function trendData(){const now=mkey(today()),ds=[...S.tx,...saves(0),...S.plan.filter(x=>x.m).map(x=>({date:x.c}))].reduce((m,x)=>x.date<m?x.date:m,today()),n=Math.min(12,now-mkey(ds)+1),ks=Array.from({length:n},(_,i)=>now-n+1+i),end=ks.map(k=>{const y=Math.floor(k/12),m=k%12+1;return j2g(y,m,mlen(y,m))}),v=Array(n).fill(0),
  put=(d,a)=>{for(let i=0;i<n;i++)if(d<=end[i]){v[i]+=a;return}};
 for(const t of S.tx)put(t.date,t.type==='in'?t.a:-t.a);const s=saves(0);for(const x of s)if(x.b)put(x.date,-Math.sign(x.a)*x.r);memNet(put);for(let i=1;i<n;i++)v[i]+=v[i-1];
 return ks.map((k,i)=>[k,i===n-1?total():v[i]+s.reduce((q,x)=>x.date<=end[i]?q+x.a*rateAt(x.u,k):q,0)])}
function trendIn(){const l=trendData(),n=l.length,W=320,H0=130;let i=l.findIndex(x=>x[0]===trK);if(i<0)i=n-1;const v=l[i][1],p=i?v-l[i-1][1]:0,
  head=`<div class="head"><h2>${L('روند دارایی')}</h2></div><p class="trv"><small>${i===n-1?L('امروز'):L('پایان {0}',mname(l[i][0]))}</small><b>${signed(v)} <i>${L('تومان')}</i></b>${i?`<small class="${p<0?'out':'in'}">${p?sg(p<0?'−':'+',p)+' '+L('نسبت به ماه قبل'):L('مثل ماه قبل')}</small>`:''}</p>`;
 if(n<2)return head+`<small>${L('نمودار از ماه دوم کشیده می‌شود.')}</small>`;
 const mn=Math.min(...l.map(x=>x[1])),mx=Math.max(...l.map(x=>x[1])),sp=mx-mn||Math.abs(mx)||1,X=k=>{const x=W/n*(k+.5);return EN?x:W-x},Y=a=>mx===mn?H0/2:H0-12-(a-mn)/sp*(H0-28),pt=l.map((x,k)=>`${X(k).toFixed(1)} ${Y(x[1]).toFixed(1)}`),st=Math.ceil(n/6);
 return head+`<div class="trc"><svg viewBox="0 0 ${W} ${H0}" aria-hidden="true">${mn<0&&mx>0?`<path d="M0 ${Y(0)}H${W}" stroke="var(--line)" stroke-width="1.500"/>`:''}<path d="M${X(i)} 0V${H0}" stroke="var(--line)" stroke-width="1.500"/><path d="M${pt.join('L')}L${X(n-1)} ${H0}L${X(0)} ${H0}Z" fill="var(--act)" opacity=".1"/><path d="M${pt.join('L')}" fill="none" stroke="var(--act)" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(i)}" cy="${Y(v)}" r="5.500" fill="var(--act)" stroke="var(--card)" stroke-width="2.500"/></svg><div style="grid-template-columns:repeat(${n},1fr)">${l.map(([k,a],j)=>`<button data-act="trG" data-v="${k}" aria-label="${mname(k)}: ${L('{0} تومان',signed(a))}" aria-pressed="${j===i}">${(n-1-j)%st?'':mshort(k)}</button>`).join('')}</div></div><small>${S.plan.some(x=>x.m)?L('پول نقد، قلک مشترک و بدهی و طلب اعضا.'):L('پول نقد و قلک مشترک.')}${saves(0).some(x=>x.u!=='irt')?' '+(rateGap(l.map(x=>x[0]))?L('قیمت بعضی ماه‌ها معلوم نیست و با قیمت امروز حساب شده؛ در قلک «به‌روزرسانی قیمت‌ها» را بزنید.'):L('ارز و طلا با قیمت پایان همان ماه.')):''}</small>`}
const trendCard=()=>S.tx.length||saves(0).length?`<section class="card" id="trd">${trendIn()}</section>`:'';

// WebView برنامه‌ی اندروید فایل را نه ذخیره می‌کند نه انتخاب؛ اطلاعات در حساب مشترک است و از کروم هم می‌شود
const bkWeb=t=>ask(t,`<p>${L('برای این امکان نسخه‌ی جدید فایل اندروید (APK) را نصب کنید، یا نشانی برنامه را در کروم باز کنید و با همین حساب وارد شوید.')}</p><p dir="ltr"><b>${location.host+location.pathname}</b></p>`,L('باشه'),'close');
const MORE={
 trG(d){trK=+d.v;$('#trd').innerHTML=trendIn()},
 oft(d){const o=often(F.type)[d.i];if(!o)return;Object.assign(F,{cat:o.cat,a:o.a,desc:digits(o.desc)});const x=D.querySelector('.oft').scrollLeft;redraw();D.querySelector('.oft').scrollLeft=x},
 bkZ(){lsJ(BKK,{...lsJ(BKK),z:plus(today(),7)});render()},
 bkO(d,b){bkOwn=!bkOwn;b.classList.toggle('on',bkOwn);b.setAttribute('aria-pressed',bkOwn)},
 backup(){bkOwn=false;if(bkOld())return bkWeb(L('گرفتن پشتیبان'));open(top_(L('گرفتن پشتیبان'))+`<div class="sb"><p>${L('یک فایل مخصوص همین برنامه با پسوند hesab ساخته می‌شود. برنامه‌های دیگر آن را باز نمی‌کنند؛ برای برگرداندن اطلاعات، «بازیابی پشتیبان» را بزنید و همین فایل را انتخاب کنید.')}</p><small>${L('آن را در جای مطمئنی نگه دارید؛ مثلاً برای خودتان بفرستید.')}</small>${C&&S.own.length?`<div class="chips wrapc"><button class="chip" data-act="bkO" aria-pressed="false">${ic('piggy')}${L('حساب و قلک شخصی من هم باشد')}</button></div><small>${L('اگر فایل را به کسی می‌دهید، این را روشن نکنید.')}</small>`:''}</div><div class="sf"><button class="btn" data-act="bkGo">${ic('share')}${L('گرفتن فایل')}</button></div>`)},
 async bkGo(){const j=g2j(today()),b=await bkPack(bkData()),B=window.AndroidBridge;close();if(B)return B.save(`hesab-khane-${j[0]}-${pad(j[1])}-${pad(j[2])}.hesab`,b64(b));if(await sendFile(b,`hesab-khane-${j[0]}-${pad(j[1])}-${pad(j[2])}.hesab`,'application/octet-stream',L('فایل پشتیبان آماده شد')))bkMark()},
 restore(){RS=null;if(bkOld())return bkWeb(L('بازیابی پشتیبان'));open(top_(L('بازیابی پشتیبان'))+`<div class="sb"><p>${C?L('فقط چیزهایی که پاک شده‌اند برمی‌گردند. اطلاعات فعلی عوض نمی‌شود.'):L('اطلاعات فعلی این گوشی با پشتیبان جایگزین می‌شود.')}</p>${window.AndroidBridge?`<button class="btn soft" data-act="bkPick">${ic('bills')}${L('انتخاب فایل پشتیبان')}</button>`:`<label class="btn soft fpick">${ic('bills')}${L('انتخاب فایل پشتیبان')}<input id="rsF" type="file"></label>`}<p id="rsP" role="status"></p></div><div class="sf"><button class="btn" id="rsB" data-act="resS" hidden>${L('بازیابی')}</button></div>`)},
 bkPick(){window.AndroidBridge.pick()},
 resS(){const x=RS;if(!x)return;RS=null;close();if(!C)return change(L('اطلاعات برگردانده شد'),()=>{const{at,u,...s}=x;S={...s,own:[]}});
  change(L('اطلاعات برگردانده شد'),()=>{for(const k of['tx','rem','plan','own','members'])S[k]=[...S[k],...x[k]];if(x.cats.out.length||x.cats.in.length)S.cats=goodCats({out:[...allCats('out'),...x.cats.out],in:[...allCats('in'),...x.cats.in]})})}};
document.addEventListener('change',async e=>{const t=e.target;if(t.id!=='rsF'||!t.files[0])return;const f=t.files[0];let b=null;try{if(f.size<3e7)b=new Uint8Array(await f.arrayBuffer())}catch(_){}t.value='';bkGot(b)});
async function bkGot(b){let s='-';try{if(b)s=await bkOpen(b)}catch(_){s='-'}if($('#rsP'))bkShow(s||'-')}
// پاسخ برنامه‌ی اندروید
window.androidPicked=s=>bkGot(s?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):null);
window.androidSaved=(ok,off)=>{if(ok)bkMark();if(!off)toast(ok?L('فایل پشتیبان ذخیره شد'):L('فایل ذخیره نشد؛ جای دیگری را انتخاب کنید.'))};
