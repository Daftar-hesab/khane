'use strict';
/* ---------- سبک برنامه ----------
   پنج سبک با چیدمان جدا: pay پرداخت (پیش‌فرض)، night تیره، google گوگل، ios آیفون، fun شاد.
   انتخاب فقط برای همین گوشی است و index.html آن را پیش از نمایش صفحه روی html[data-skin] می‌گذارد.
   این فایل پیش از app.js می‌آید و فقط تابع دارد؛ رنگ و شکل هر سبک در skin.css است. */
const H=document.documentElement,skin=()=>H.dataset.skin||'pay',calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// شناسه، نام، رنگ زمینه، رنگ کارت، رنگ اصلی
const SKINS=[['pay','پرداخت','#f4f5f7','#fff','#b83907'],['night','تیره','#0b0c0e','#24262d','#c8f169'],['google','گوگل','#fff8f5','#fbe7dc','#8a4b2a'],['ios','آیفون','#f2f2f7','#fff','#0067d8'],['fun','شاد','#f7f5f2','#e6dcff','#6a3fe0']];
const skinSeg=()=>`<div class="skins">${SKINS.map(([v,l,b,c,a])=>`<button data-act="skin" data-v="${v}" class="${skin()===v?'on':''}" aria-pressed="${skin()===v}"><svg viewBox="0 0 48 70" aria-hidden="true"><rect width="48" height="70" rx="10" fill="${b}"/>${v==='night'?`<rect x="7" y="9" width="30" height="7" rx="2" fill="#f3f4f6"/><path d="M7 38q10-14 17-7t17-9" fill="none" stroke="${a}" stroke-width="3" stroke-linecap="round"/><rect x="9" y="54" width="30" height="10" rx="5" fill="${c}"/><rect x="29" y="54" width="10" height="10" rx="4" fill="${a}"/>`
 :v==='pay'?`<rect x="6" y="8" width="36" height="17" rx="5" fill="${a}"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${12+i%3*12}" cy="${35+(i>2)*12}" r="4" fill="${['#d9622b','#2f6fb5','#0f8494','#cf3f55','#5a8f1f','#7a58c1'][i]}"/>`).join('')}<rect y="58" width="48" height="12" fill="${c}"/>`
 :v==='google'?`<rect x="6" y="8" width="36" height="20" rx="7" fill="#ffdbc9"/><rect x="6" y="32" width="17" height="14" rx="5" fill="#cfecd4"/><rect x="25" y="32" width="17" height="14" rx="5" fill="#f6dfe6"/><rect x="6" y="51" width="19" height="12" rx="4" fill="${a}"/>`
 :v==='ios'?`<rect x="6" y="8" width="22" height="6" rx="2" fill="#111"/><rect x="6" y="19" width="36" height="13" rx="4" fill="${c}"/><rect x="6" y="36" width="36" height="18" rx="4" fill="${c}"/><rect x="9" y="39" width="5" height="5" rx="1.5" fill="${a}"/><rect x="9" y="47" width="5" height="5" rx="1.5" fill="#cf3f55"/><path d="M17 45.500h25" stroke="#d5d5db"/>`
 :`<rect x="6" y="8" width="36" height="20" rx="8" fill="${c}"/><circle cx="33" cy="18" r="5" fill="none" stroke="${a}" stroke-width="3"/><rect x="6" y="32" width="17" height="14" rx="6" fill="#d9f5e5"/><rect x="25" y="32" width="17" height="14" rx="6" fill="#ffe3d6"/><rect x="6" y="50" width="36" height="12" rx="5" fill="#fff3c9"/>`}</svg>${L(l)}</button>`).join('')}</div>`;
const skinKept=()=>{try{return localStorage.getItem('hesab-khane-skin')}catch(e){return 1}};
const skinNote=()=>saCard()+(skinKept()?'':`<section class="card"><div class="head" style="margin:0"><p style="font-weight:600">${L('ظاهر برنامه تازه شد')}<br><small style="font-weight:400">${L('پنج سبک هست؛ سبک خودتان را انتخاب کنید.')}</small></p><button data-act="skins">${L('انتخاب')}</button></div></section>`);

/* ---------- نمای کامپیوتر: منو کنار صفحه، کارت‌ها چندستونه، خانه و تراکنش‌ها کنار هم ---------- */
const DKQ=matchMedia('(min-width:1000px) and (min-height:480px)'),desk=()=>DKQ.matches,tabOf=()=>desk()&&tab==='list'?'home':tab;
DKQ.addEventListener('change',()=>{H.classList.remove('dk');if(!$('#nav').hidden)render()});

/* ---------- صفحه‌ی خانه ---------- */
const ring=(p,w=9,n='')=>`<div class="ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" stroke-width="${w}"/><circle class="v" cx="40" cy="40" r="34" stroke-width="${w}" pathLength="100" stroke-dasharray="${Math.min(p,100)} 200"${p>0?'':' stroke="none"'}/></svg>${n||`<b>${fd(Math.round(p))}%</b>`}</div>`;
function homeParts(){const a=inM(mk),l5=order([...a,...moves().filter(x=>!x.hid&&mkey(x.date)===mk)]).slice(0,5),i=sum(a,'in'),o=sum(a,'out'),b=S.budget,p=b?o/b*100:0,s=skin(),hue=p>100?'--act:var(--out)':p>80?'--act:var(--warn)':'';
 const left=p>100?L('{0} تومان بیشتر از بودجه خرج شده',fa(o-b)):L('{0} تومان از {1} تومان مانده',fa(b-o),fa(b));
 return{a,i,o,b,p,left,
  bal:`<div class="bal"><span>${L('موجودی کل')}</span><b data-n="bal">${signed(total())}<i>${L('تومان')}</i></b>${pigLine()}</div>`,
  duo:`<div class="duo">${[['in','dn',L('درآمد ماه'),i,L('ثبت درآمد')],['out','up',L('هزینه ماه'),o,L('ثبت هزینه')]].map(([t,x,l,v,n])=>`<button class="${t}" data-act="new" data-v="${t}">${ic(x)}<span>${l}</span><b data-n="${t}">${fa(v)}</b><small>+ ${n}</small></button>`).join('')}</div>`,
  sms:`<button class="btn soft smsb" data-act="sms">${ic('sms')}${L('از پیامک')}</button>`,
  budget:`<section class="card bud" style="${hue}"><div class="head"><h2>${L('بودجه ماهانه')}</h2><button data-act="budget">${b?L('تغییر'):L('تعیین بودجه')}</button></div>${!b?`<small>${L('برای هزینه‌های ماه یک سقف بگذارید تا ببینید چقدر مانده.')}</small>`
   :s==='pay'?`<div class="rg">${ring(p)}<p>${left}</p></div>`
   :s==='night'?`<div class="sgs"><b>${fd(Math.round(p))}%</b><div aria-hidden="true">${Array.from({length:24},(_,k)=>`<i style="--n:${k}"${k<p/100*24?' class="on"':''}></i>`).join('')}</div></div><small>${left}</small>`
   :`<div class="meter"><i style="width:${Math.min(p,100)}%"></i></div><small>${left}</small>`}</section>`,
  last:desk()?'':`<section class="card"><div class="head"><h2>${L('آخرین تراکنش‌ها')}</h2>${l5.length?`<button data-act="tab" data-v="list">${L('همه')}</button>`:''}</div>${l5.map(t=>anyRow(t,1)).join('')||empty('bills',L('در این ماه چیزی ثبت نشده است.'))}</section>`}}
const HOME={
pay(h){const c=cats('out');return`<header class="pt">${month()}</header><div class="bans"><div class="ban b1">${h.bal}</div>${[['b2','in',L('درآمد ماه'),h.i],['b3','out',L('هزینه ماه'),h.o]].map(([k,t,l,v])=>`<div class="ban ${k}"><div class="bal"><span>${l}</span><b data-n="${t}">${fa(v)}</b></div></div>`).join('')}</div>
 <div class="wrap">${note()}${skinNote()}<section class="card"><div class="head"><h2>${L('چه خرجی کردید؟')}</h2></div><div class="qc">${c.slice(0,c.length>8?7:8).map(x=>`<button data-act="quick" data-v="${esc(x[0])}" style="--c:${x[2]}"><span class="ic">${ic(x[1])}</span>${esc(catName('out',x[0]))}</button>`).join('')}${c.length>8?`<button data-act="new" data-v="out" style="--c:#6f7f7b"><span class="ic">${ic('other')}</span>${L('بیشتر')}</button>`:''}</div><div class="acts"><button class="btn soft" data-act="new" data-v="in">${ic('dn')}${L('درآمد')}</button>${h.sms}</div></section>${nearRem()}${h.budget}${h.last}</div>`},
night(h){return`<header class="pt">${month()}${h.bal}<div class="acts"><button class="btn" data-act="new" data-v="out">${ic('up')}${L('هزینه')}</button><button class="btn soft" data-act="new" data-v="in">${ic('dn')}${L('درآمد')}</button><button class="btn soft sq" data-act="sms" aria-label="${L('از پیامک')}">${ic('sms')}</button></div></header><div class="wrap">${note()}${skinNote()}<section class="card">${area(sixData())}</section>${nearRem()}${h.budget}${h.last}</div>`},
google(h){return`<header class="pt">${month()}</header><div class="wrap">${note()}${skinNote()}<section class="big">${h.bal}</section>${h.duo}${h.sms}${nearRem()}${h.budget}${h.last}</div>`},
ios(h){return`<header class="pt"><h1>${L('خانه')}</h1>${month()}</header><div class="wrap">${note()}${skinNote()}<section class="card big">${h.bal}</section>${h.duo}${h.sms}${h.budget}${nearRem()}${h.last}</div>`},
fun(h){const o=h.a.filter(t=>t.type==='out'),c=group(o,t=>t.cat).slice(0,4),m=group(o,t=>t.by);return`<header class="pt">${month()}</header><div class="wrap">${note()}${skinNote()}<section class="big">${h.bal}${h.b?ring(h.p,10):''}<button class="lnk" data-act="budget">${h.b?h.left:L('تعیین بودجه')}</button></section>${h.duo}${h.sms}${nearRem()}
 ${c.length?`<section class="card"><div class="head"><h2>${L('بیشترین خرج‌ها')}</h2><button data-act="tab" data-v="rep">${L('گزارش')}</button></div><div class="tops">${c.map(([n,v])=>{const x=catOf('out',n);return`<div style="--c:${x[2]};--act:${x[2]}">${ring(v/h.o*100,6,`<span class="ic">${ic(x[1])}</span>`)}<span>${esc(catName('out',n))}</span><b>${fa(v)}</b></div>`}).join('')}</div></section>`:''}
 ${m.length>1?`<section class="card"><div class="head"><h2>${L('چه کسی خرج کرده؟')}</h2></div>${m.map(([id,v],k)=>`<div class="who" style="--c:${['#7a58c1','#d9622b','#0f8494','#c2478f','#5a8f1f'][k%5]}"><p><span>${esc(who(id))}</span><b>${fa(v)}</b></p><div class="track"><i style="width:${v/h.o*100}%"></i></div></div>`).join('')}</section>`:''}${h.last}</div>`}};

/* ---------- نمودارها ---------- */
const sixData=()=>[5,4,3,2,1,0].map(d=>{const k=mkey(today())-d,x=inM(k);return[k,sum(x,'in'),sum(x,'out')]});
const mshort=k=>EN?MONE[k%12].slice(0,3):k%12===1?'اردی':MON[k%12];
const sixKey=()=>`<div class="key"><span style="--k:var(--in)">${L('درآمد')}</span><span style="--k:var(--out)">${L('هزینه')}</span></div>`;
const sixBtn=([k,i,o],h)=>`<button data-act="goto" data-v="${k}" class="${k===mk?'on':''}" aria-label="${L('{0}: درآمد {1}، هزینه {2}',mname(k),fa(i),fa(o))}">${h}${mshort(k)}</button>`;
// نمودار خطی سبک تیره؛ نقطه روی ماه انتخاب‌شده می‌ایستد
function area(six){const W=320,Hh=120,mx=Math.max(1,...six.flatMap(x=>[x[1],x[2]])),X=n=>{const x=W/12+n*W/6;return EN?x:W-x},Y=v=>Hh-8-v/mx*(Hh-20),s=six.findIndex(x=>x[0]===mk),
 path=c=>six.map((r,n)=>{const x=X(n),y=Y(r[c]);if(!n)return`M${x} ${y}`;const m=(x+X(n-1))/2;return`C${m} ${Y(six[n-1][c])} ${m} ${y} ${x} ${y}`}).join('');
 return`<div class="head"><h2>${L('شش ماه اخیر')}</h2>${sixKey()}</div><svg class="area" viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--in)" stop-opacity=".32"/><stop offset="1" stop-color="var(--in)" stop-opacity="0"/></linearGradient></defs><path d="${path(1)}L${X(5)} ${Hh}L${X(0)} ${Hh}Z" fill="url(#ag)"/>${s<0?'':`<path d="M${X(s)} 0V${Hh}" stroke="var(--line)" stroke-width="2"/>`}<path class="ln" pathLength="100" d="${path(2)}" stroke="var(--out)"/><path class="ln" pathLength="100" d="${path(1)}" stroke="var(--in)"/>${s<0?'':[[1,'in'],[2,'out']].map(([c,k])=>`<circle cx="${X(s)}" cy="${Y(six[s][c])}" r="5" fill="var(--${k})" stroke="var(--card)" stroke-width="3"/>`).join('')}</svg><div class="six">${six.map(r=>sixBtn(r,'')).join('')}</div>`}
const sixCard=()=>{const six=sixData();if(skin()==='night')return area(six);const mx=Math.max(1,...six.flatMap(x=>[x[1],x[2]]));return`<div class="head"><h2>${L('شش ماه اخیر')}</h2>${sixKey()}</div><div class="six">${six.map((r,n)=>sixBtn(r,`<div style="--n:${n}"><i style="height:${r[1]/mx*100}%;background:var(--in)"></i><i style="height:${r[2]/mx*100}%;background:var(--out)"></i></div>`)).join('')}</div>`};
// سهم دسته‌ها: حلقه، یا نوار در سبک تیره و شاد
function share_(c,so){if(!c.length)return'';if(skin()==='night'||skin()==='fun')return`<div class="stack" aria-hidden="true">${c.map(([n,v])=>`<i style="flex:${v/so};background:${catOf('out',n)[2]}"></i>`).join('')}</div>`;
 const w={pay:20,ios:17,google:13}[skin()],R=60-w/2,T=2*Math.PI*R,rnd=skin()==='google';let off=0;
 return`<div class="donut"><svg viewBox="0 0 120 120" aria-hidden="true">${c.map(([n,v])=>{const l=v/so*T,g=c.length>1?Math.min(rnd?w+2:1.6,l*.9):0,o=off;off+=l;return`<circle cx="60" cy="60" r="${R}" stroke="${catOf('out',n)[2]}" stroke-width="${w}"${rnd?' stroke-linecap="round"':''} stroke-dasharray="${l-g} ${T}" stroke-dashoffset="${-o-g/2}"/>`}).join('')}</svg><div><small>${L('هزینه ماه')}</small><b data-n="don">${fa(so)}</b><small>${L('تومان')}</small></div></div>`}

/* ---------- صفحه‌کلید عددی سبک پرداخت ---------- */
const keypad=()=>skin()!=='pay'?'':`<div class="kp" dir="ltr">${['1','2','3','4','5','6','7','8','9','000','0','<'].map(k=>`<button data-act="kp" data-v="${k}"${k==='<'?` aria-label="${L('پاک کردن رقم')}"`:''}>${k==='<'?ic('back'):k}</button>`).join('')}</div>`;

/* ---------- حرکت‌ها ---------- */
let lastN={},seenTx=null,prevTab='',goT;
// عدد از مقدار قبلی تا مقدار تازه می‌شمارد
function count(el){const k=el.dataset.n,node=[...el.childNodes].find(n=>n.nodeType===3&&/\d/.test(n.data));if(!node)return;const txt=node.data,to=+txt.replace(/\D/g,''),from=lastN[k]||0;lastN[k]=to;if(from===to||calm()||document.hidden)return;
 const t0=performance.now(),at=v=>txt.replace(/\d[\d,]*/,Math.round(v).toLocaleString('en-US')),step=t=>{if(!node.isConnected)return;const p=Math.max(0,Math.min(1,(t-t0)/800));node.data=p<1?at(from+(to-from)*(1-Math.pow(1-p,4))):txt;if(p<1)requestAnimationFrame(step)};node.data=at(from);requestAnimationFrame(step);setTimeout(()=>{node.data=txt},1000)}
function animate(){const v=$('#view'),fresh=prevTab!==tab+skin();prevTab=tab+skin();v.querySelectorAll('[data-n]').forEach(count);
 if(seenTx&&!fresh)v.querySelectorAll('.tx[data-act=edit]').forEach(x=>seenTx.has(x.dataset.id)||x.classList.add('new'));seenTx=new Set([...S.tx,...S.own].map(t=>t.id));
 if(!fresh||calm())return;for(const p of v.querySelectorAll('.wrap,.card,.qc'))[...p.children].forEach((x,k)=>x.style.setProperty('--n',Math.min(k,8)));
 v.classList.remove('go');void v.offsetWidth;v.classList.add('go');clearTimeout(goT);goT=setTimeout(()=>v.classList.remove('go'),1500)}
// برگه هنگام بستن پایین می‌رود: یک کپی بی‌اثر حرکت می‌کند تا کار برنامه منتظر نماند. کشیدن بالای برگه به پایین هم آن را می‌بندد
function sheetMotion(){let drag=0,y0=null;const shut=D.close.bind(D);
 D.close=()=>{if(D.open&&!calm()&&D.animate){const r=D.getBoundingClientRect(),g=D.cloneNode(true),y=D.querySelector('.sb')?.scrollTop||0,v=[...D.querySelectorAll('input,textarea')].map(x=>x.value);for(const x of[g,...g.querySelectorAll('[id]')])x.removeAttribute('id');g.removeAttribute('autofocus');g.querySelectorAll('input,textarea').forEach((x,i)=>{x.value=v[i];x.disabled=true});g.classList.add('ghost');g.inert=true;g.setAttribute('aria-hidden','true');g.style.height=r.height+'px';
   document.body.append(g);if(y)g.querySelector('.sb').scrollTop=y;const end=()=>g.remove();g.animate(desk()?[{opacity:1},{opacity:0,transform:'scale(.97)'}]:[{transform:`translateY(${drag}px)`},{transform:'translateY(105%)'}],{duration:260,easing:'cubic-bezier(.4,0,.9,.6)',fill:'forwards'}).onfinish=end;setTimeout(end,500)}
  drag=0;y0=null;D.style.transform='';shut()};
 D.addEventListener('pointerdown',e=>{if(!calm()&&!desk()&&e.target.closest('.sh')&&!e.target.closest('button')){y0=e.clientY;try{D.setPointerCapture(e.pointerId)}catch(x){}}});
 D.addEventListener('pointermove',e=>{if(y0!==null){drag=Math.max(0,e.clientY-y0);D.style.transform=drag?`translateY(${drag}px)`:''}});
 const up=()=>{if(y0===null)return;y0=null;if(drag>90)close();else{const d=drag;drag=0;D.style.transform='';if(d&&D.animate)D.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1.2,.36,1)'})}};D.addEventListener('pointerup',up);D.addEventListener('pointercancel',up);
 // دکمه‌های صفحه‌کلید عددی نباید مکان‌نما را از کادر مبلغ بگیرند
 D.addEventListener('mousedown',e=>{if(e.target.closest('.kp'))e.preventDefault()})}
