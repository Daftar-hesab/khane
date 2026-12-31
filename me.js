'use strict';
/* ---------- حساب شخصی ----------
   هر ثبت دو پرسش دارد: پول از کدام حساب بود (pk: 0 مشترک، 1 شخصی) و برای چه بود (fo: h خانه، p شخصی، a ماهیانه، t فقط انتقال).
   - ثبت خانه همیشه در S.tx است و همه می‌بینند. ثبت شخصی در S.own است ({k:'p'}) و فقط خود کاربر می‌بیند.
   - اگر حساب و کار یکی نباشند، بدهی یا طلب همان عضو در S.plan با شناسه‌ی «w-شناسه‌ی ثبت» خودکار ساخته و با ویرایش و حذف هماهنگ می‌شود.
     از خرج شخصی با پول خانه فقط مبلغ و تاریخ در حساب مشترک می‌آید، نه دسته و توضیح.
   - ماهیانه: هزینه‌ی خانه است و یک نشان {k:'a',to عضو} در S.plan دارد؛ درآمد شخصی آن عضو از همان خوانده می‌شود.
   موجودی شخصی ذخیره نمی‌شود و همیشه از همین‌ها حساب می‌شود تا کار بقیه‌ی اعضا (مثلاً تسویه) هم در آن بیاید. سند bal فقط اختلاف با موجودی واقعی است.
   پیش از app.js بار می‌شود و فقط تابع دارد. */
let acc='h';
const goodP=x=>x&&x.k==='p'&&/^[\w-]{1,60}$/.test(x.id)&&(x.type==='in'||x.type==='out')&&+x.a>0&&+x.a<1e12&&/^\d{4}-\d\d-\d\d$/.test(x.date)?{id:String(x.id),k:'p',type:x.type,a:Math.round(+x.a),cat:String(x.cat||OTHER).slice(0,40),date:x.date,desc:String(x.desc||'').slice(0,200),at:+x.at||0,...(x.h?{h:1}:{}),...(x.sms?{sms:String(x.sms).slice(0,100)}:{})}:null;
const goodBal=x=>x&&x.k==='c'&&x.id==='bal'&&Number.isFinite(+x.a)&&Math.abs(+x.a)<1e13?{id:'bal',k:'c',a:Math.round(+x.a)}:null;
const goodAl=x=>x&&x.k==='a'&&/^[\w-]{1,40}$/.test(x.id)&&/^[\w-]{1,60}$/.test(x.to||'')?{id:String(x.id),k:'a',to:String(x.to)}:null;
const mine_=()=>S.own.filter(x=>x.k==='p'),meOn=()=>!!mePs(),meView=()=>acc==='me'&&meOn();
const pid=(p,id)=>(p+id).slice(0,40),linkOf=id=>S.plan.find(x=>x.id===pid('w-',id)),alOf=id=>S.plan.find(x=>x.id===pid('a-',id));
const allows=()=>{const me=mePs(),s=new Set(S.plan.filter(x=>x.k==='a'&&x.to===me).map(x=>x.id));return s.size?S.tx.filter(t=>t.type==='out'&&s.has(pid('a-',t.id))):[]};
const bal_=()=>S.own.find(x=>x.k==='c');
function meCash(){let s=bal_()?.a||0;for(const x of mine_())s+=x.type==='in'?x.a:-x.a;for(const t of allows())s+=t.a;for(const x of saves(1))if(x.b)s-=Math.sign(x.a)*x.r;memFlow((d,a)=>s-=a,mePs());return s}
// مثبت: خانه به عضو بدهکار است
const memNow=m=>S.plan.reduce((s,x)=>x.m===m?s+(x.k==='o'?1:-1)*left_(x):s,0);

/* ---------- ثبت، ویرایش و حذف ---------- */
// بدهی خودکار یک ثبت. اگر قبلاً بیشتر از مبلغ تازه تسویه شده، اضافه‌اش بدهی طرف مقابل می‌شود تا نقد هیچ‌کس گم نشود
function linkSet(id,w,pre='w-'){const i=pid(pre,id),x=S.plan.find(p=>p.id===i),back=(o,a)=>{if(a>0)S.plan.push({id:pid('x-',newId()),k:o.k==='o'?'l':'o',t:'',a,date:'',p:[],m:o.m,b:1,c:today()})};
 if(!w||!x||x.k!==w.k||x.m!==w.m){if(x){S.plan=S.plan.filter(p=>p!==x);back(x,paid(x))}if(w)S.plan.push({id:i,k:w.k,t:w.t,a:w.a,date:'',p:[],m:w.m,b:1,c:w.c});return}
 const y={...x,a:w.a,c:w.c,t:w.t,p:x.p.map(p=>[...p])};let ex=paid(x)-w.a;back(x,ex);while(ex>0){const p=y.p[y.p.length-1],n=Math.min(ex,p[1]);p[1]-=n;ex-=n;if(!p[1])y.p.pop()}S.plan=S.plan.map(p=>p===x?y:p)}
const txDrop=id=>{linkSet(id,null);S.plan=S.plan.filter(x=>x.id!==pid('a-',id));S.tx=S.tx.filter(x=>x.id!==id);S.own=S.own.filter(x=>x.id!==id)};
const AL=/ماهیانه|ماهانه|توجیبی/,alCat=()=>(cats('out').find(c=>AL.test(catName_(c)))||[OTHER])[0];
// داخل change صدا زده می‌شود
function txPut(f){const id=f.id||newId(),at=f.at||Date.now(),me=mePs(),p=f.fo==='p'&&me,al=f.fo==='a',type=al?'out':f.type,cat=al&&f.type==='in'?alCat():f.cat,pk=al?0:f.pk,desc=f.desc||'',z={id,at,type,a:f.a,cat,date:f.date,desc,...(f.sms?{sms:f.sms}:{})};
 S.tx=S.tx.filter(x=>x.id!==id);S.own=S.own.filter(x=>x.id!==id);S.plan=S.plan.filter(x=>x.id!==pid('a-',id));
 if(p){S.own.push(goodP({...z,k:'p',h:pk?0:1}));linkSet(id,pk?null:{m:me,k:type==='out'?'l':'o',a:f.a,c:f.date,t:''})}
 else{S.tx.push({...z,by:f.by});linkSet(id,pk?{m:f.by,k:type==='out'?'o':'l',a:f.a,c:f.date,t:desc.slice(0,40)}:null);if(al)S.plan.push({id:pid('a-',id),k:'a',to:f.by})}}
// پول بین عضو و خانه جابه‌جا شد. dir=1 از عضو به خانه. اول بدهی‌ها تسویه می‌شود و هرچه ماند بدهی تازه است
function pass(m,dir,a,date){const st=newId(),side=k=>S.plan.filter(x=>x.m===m&&x.k===k&&left_(x)).sort((x,y)=>x.c.localeCompare(y.c)||x.id.localeCompare(y.id)),tot=k=>side(k).reduce((s,x)=>s+left_(x),0),
  pay=(k,n)=>{for(const x of side(k)){if(n<=0)break;const v=Math.min(n,left_(x));n-=v;planPut(x.id,y=>y.p.push([date,v,1,st]))}return n},c=Math.min(tot('o'),tot('l'));
 pay('o',c);pay('l',c);const r=pay(dir>0?'l':'o',a);if(r>0)S.plan.push({id:pid('x-',st),k:dir>0?'o':'l',t:'',a:r,date:'',p:[],m,b:1,c:date})}
const passUndo=st=>{S.plan=S.plan.map(x=>x.p&&x.p.some(p=>p[3]===st)?{...x,p:x.p.filter(p=>p[3]!==st)}:x);linkSet(st,null,'x-')};

/* ---------- انتخاب حساب در فرم و پیامک ---------- */
const foDir=(type,pk)=>type==='out'?pk?1:-1:pk?-1:1; // جهت «فقط انتقال»
function acOpts(type,pk,who_=1){const o=[['h',L('خانه')]];if(who_)o.push(['p',L('شخصی خودم')]);if(type==='out'?!pk:pk)o.push(['a',L('ماهیانه')]);if(who_)o.push(['t',type==='out'?pk?L('انتقال به حساب مشترک'):L('انتقال به حساب شخصی من'):pk?L('از حساب مشترک آمد'):L('از حساب شخصی من آمد')]);return o}
function acHint(type,pk,fo,me,n){if(fo==='a')return me?L('هزینه‌ی خانه و درآمد شخصی شما حساب می‌شود؛ بدهی نمی‌سازد.'):L('هزینه‌ی خانه و درآمد شخصی {0} حساب می‌شود؛ بدهی نمی‌سازد.',n);
 if(fo==='t')return foDir(type,pk)>0?L('هزینه یا درآمد نیست. اول بدهی شما به خانه کم می‌شود و هرچه ماند، خانه به شما بدهکار می‌شود.'):L('هزینه یا درآمد نیست. اول طلب شما از خانه کم می‌شود و هرچه ماند، شما به خانه بدهکار می‌شوید.');
 if(fo==='p')return pk?L('فقط خودتان می‌بینید و به حساب خانه کاری ندارد.'):type==='out'?L('شما به خانه بدهکار می‌شوید. بقیه فقط مبلغ را می‌بینند، نه دسته و توضیح.'):L('خانه به شما بدهکار می‌شود. بقیه فقط مبلغ را می‌بینند، نه دسته و توضیح.');
 return!pk?'':type==='out'?me?L('خانه به شما بدهکار می‌شود.'):L('خانه به {0} بدهکار می‌شود.',n):me?L('شما به خانه بدهکار می‌شوید.'):L('{0} به خانه بدهکار می‌شود.',n)}
const acFix=f=>{const o=acOpts(f.type,f.pk,f.by===undefined||f.by===mePs());if(!o.some(x=>x[0]===f.fo))f.fo=f.pk&&o.some(x=>x[0]==='p')?'p':'h'};
function acForm(){if(!meOn())return'';const me=F.by===mePs(),n=esc(who(F.by)),o=acOpts(F.type,F.pk,me).filter(x=>x[0]!=='t'||!F.id),h=acHint(F.type,F.pk,F.fo||'h',me,n);
 return`<div class="acf"><span class="lb">${F.type==='out'?L('از کدام پول؟'):L('به کدام حساب آمد؟')}</span><div class="seg">${[[0,'home',L('حساب مشترک')],[1,'me',me?L('حساب شخصی من'):L('پول شخصی {0}',n)]].map(([v,i,l])=>`<button data-act="acP" data-v="${v}" class="${+!!F.pk===v?'on':''}" aria-pressed="${+!!F.pk===v}">${ic(i)}${l}</button>`).join('')}</div>
 <span class="lb">${F.type==='out'?L('برای چه؟'):L('این پول مال چیست؟')}</span><div class="chips wrapc">${o.map(([v,l])=>`<button class="chip${(F.fo||'h')===v?' on':''}" data-act="acF" data-v="${v}" aria-pressed="${(F.fo||'h')===v}">${l}</button>`).join('')}</div>${h?`<small class="ach">${h}</small>`:''}</div>`}
// حساب هر بانک یک بار انتخاب شود کافی است (فقط روی همین گوشی)
const BNK='hesab-khane-banks',PSK='hesab-khane-passed',acDef=b=>{const pk=b&&meOn()&&(lsJ(BNK)||{})[b]?1:0;return{bank:b||'',pk,fo:pk?'p':'h'}};
const smsKnown=k=>S.tx.some(t=>t.sms===k)||S.own.some(t=>t.sms===k)||(lsJ(PSK)||[]).includes(k);
const acSms=(s,i)=>!meOn()?'':`<div class="acs2"><div class="seg">${[[0,L('حساب مشترک')],[1,L('حساب شخصی من')]].map(([v,l])=>`<button data-act="acS" data-i="${i}" data-v="${v}" class="${s.pk===v?'on':''}" aria-pressed="${s.pk===v}">${l}</button>`).join('')}</div><div class="chips">${acOpts(s.type,s.pk).map(([v,l])=>`<button class="chip${s.fo===v?' on':''}" data-act="acT" data-i="${i}" data-v="${v}" aria-pressed="${s.fo===v}">${v==='h'?L('برای خانه'):l}</button>`).join('')}</div>${acHint(s.type,s.pk,s.fo,1,'')?`<small>${acHint(s.type,s.pk,s.fo,1,'')}</small>`:''}</div>`;

/* ---------- حساب یک عضو با خانه ---------- */
const memT=(n,m)=>!n?L('بی‌حساب'):m===mePs()?n>0?L('خانه {0} تومان به شما بدهکار است',fa(n)):L('شما {0} تومان به خانه بدهکارید',fa(-n)):n>0?L('{0} تومان از حساب مشترک طلبکار',fa(n)):L('{0} تومان به حساب مشترک بدهکار',fa(-n));
const memRow=m=>{const n=memNow(m);return`<button class="tx" data-act="memA" data-id="${esc(m)}"><span class="av">${esc([...who(m)][0])}</span><span class="t"><b>${esc(who(m))}</b><small class="${n<0?'out':n>0?'in':''}">${memT(n,m)}</small></span>${ic('left')}</button>`};
const memsOf=()=>[...new Set(S.plan.filter(x=>x.m).map(x=>x.m))];
const entRow=x=>`<${x.act?'button':'div'} class="tx"${x.act?` data-act="${x.act}" data-id="${esc(x.id)}"`:''}><span class="ic" style="--c:${x.c}">${ic(x.i)}</span><span class="t"><b>${esc(x.t)}</b><small>${x.s.filter(Boolean).map(s=>esc(digits(s))).join(CM())}</small></span><span class="m ${x.k||'mv'}">${x.v?sg(x.v>0?'+':'−',x.v):''}</span></${x.act?'button':'div'}>`;
function memPage(m,y=0){const n=memNow(m),me=m===mePs(),l=[];F={mp:m,a:0};
 for(const x of S.plan){if(x.m!==m||isPass(x))continue;const lk=x.id.startsWith('w-'),id=x.id.slice(2),t=lk&&S.tx.find(t=>pid('w-',t.id)===x.id),p=lk&&!t&&me&&S.own.find(t=>pid('w-',t.id)===x.id),z=t||p,o=x.k==='o',f=left_(x),c=z&&catOf(z.type,z.cat);
  l.push({date:x.c,at:z?z.at:atOf(x.id),h:entRow({act:z?'edit':lk?'':'planV',id:z?z.id:x.id,i:c?c[1]:'coins',c:c?c[2]:'#7a58c1',v:o?x.a:-x.a,t:t?catName(t.type,t.cat):p?catName(p.type,p.cat):lk?o?L('درآمد شخصی'):L('خرج شخصی'):x.t?digits(x.t):o?L('به خانه پول داده'):L('از خانه پول گرفته'),s:[dname(x.c),t?t.type==='out'?L('برای خانه، از پول شخصی'):L('درآمد خانه در حساب شخصی'):lk?o?L('درآمد شخصی در حساب مشترک'):L('شخصی، از حساب مشترک'):'',f===x.a?'':f?L('{0} تومان مانده',fa(f)):L('تسویه شد')]})})}
 for(const x of passes(m))l.push({date:x.date,at:x.at,h:`<div class="rem">${entRow({i:'restore',c:'#0f8494',v:x.a,t:x.a>0?L('به خانه پول داد'):x.a<0?L('از خانه پول گرفت'):L('بدهی و طلب با هم صاف شد'),s:[dname(x.date)]})}<button class="pgd" data-act="memX" data-id="${esc(x.st)}" aria-label="${L('حذف')}">${ic('trash')}</button></div>`});
 open(top_(me?L('حساب من با خانه'):L('حساب {0} با خانه',esc(who(m))),'debts')+`<div class="sb mem"><p class="mnet ${n<0?'out':n>0?'in':''}">${memT(n,m)}</p>
 <div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}"><small>${L('تومان')}</small></div>${n?`<div class="chips wrapc"><button class="chip" data-act="memF">${L('تسویه‌ی کامل: {0}',fa(Math.abs(n)))}</button></div>`:''}
 <div class="two2"><button class="btn${n>0?' soft':''}" data-act="memG" data-v="1">${me?L('به خانه دادم'):L('به خانه داد')}</button><button class="btn${n>0?'':' soft'}" data-act="memG" data-v="-1">${me?L('از خانه گرفتم'):L('از خانه گرفت')}</button></div><small>${L('فقط جابه‌جایی پول است؛ هزینه یا درآمد حساب نمی‌شود. اول بدهی قبلی کم می‌شود.')}</small>
 ${l.length?`<section class="card"><div class="head"><h2>${L('ریز حساب')}</h2></div>${order(l).slice(0,200).map(x=>x.h).join('')}</section>`:''}</div>`,1);D.querySelector('.sb').scrollTop=y}
// تسویه‌ها و انتقال‌ها: همه‌ی تکه‌های یک بار جابه‌جایی یک ردیف می‌شود. a مثبت یعنی پول به خانه رسید
const isPass=x=>x.id.startsWith('x-'),passKey=x=>x.id.slice(2);
function passes(m){const g=new Map,add=(st,x,date,a)=>{const k=st+'|'+x.m,o=g.get(k)||{st,m:x.m,date,at:+String(st).split('-')[0]||0,a:0};o.a+=a;g.set(k,o)};for(const x of S.plan){if(!x.m||m&&x.m!==m)continue;const s=x.k==='o'?1:-1;if(isPass(x))add(passKey(x),x,x.c,s*x.a);for(const p of x.p)if(p[3])add(p[3],x,p[0],-s*p[1])}return[...g.values()]}

/* ---------- صفحه‌ی حساب شخصی ---------- */
const accSeg=()=>meOn()?`<div class="seg acc" role="group" aria-label="${L('کدام حساب؟')}">${[['h','home',L('حساب مشترک')],['me','me',L('حساب شخصی')]].map(([v,i,l])=>`<button data-act="acc" data-v="${v}" class="${acc===v?'on':''}" aria-pressed="${acc===v}">${ic(i)}${l}</button>`).join('')}</div>`:'';
function meRows(){const me=mePs(),l=[],W=new Map(S.plan.filter(x=>x.m===me&&x.id.startsWith('w-')).map(x=>[x.id,x]));
 for(const x of mine_()){const c=catOf(x.type,x.cat);l.push({date:x.date,at:x.at,act:'edit',id:x.id,i:c[1],c:c[2],k:x.type,v:x.type==='in'?x.a:-x.a,t:catName(x.type,x.cat),s:[x.h?x.type==='out'?L('از حساب مشترک'):L('در حساب مشترک'):'',x.desc]})}
 for(const t of allows())l.push({date:t.date,at:t.at,act:'edit',id:t.id,i:'coins',c:'#0f8a5f',k:'in',v:t.a,t:L('ماهیانه از خانه'),s:[t.desc]});
 for(const t of S.tx){const x=W.get(pid('w-',t.id));if(!x)continue;const c=catOf(t.type,t.cat);l.push({date:t.date,at:t.at,act:'edit',id:t.id,i:c[1],c:c[2],v:t.type==='in'?t.a:-t.a,t:catName(t.type,t.cat),s:[t.type==='out'?L('برای خانه'):L('درآمد خانه'),t.desc]})}
 for(const x of moves())if(x.k==='mem'&&x.by===me&&!x.hid&&!x.own&&x.a)l.push({date:x.date,at:x.at,act:x.act,id:x.id,i:x.i,c:x.c,v:-x.a,t:x.a>0?L('به خانه دادم'):L('از خانه گرفتم'),s:x.s});
 for(const x of saves(1))if(x.b)l.push({date:x.date,at:atOf(x.id),act:'pgE',id:x.id,i:'piggy',c:UNITS[x.u][3],v:-Math.sign(x.a)*x.r,t:x.a>0?L('گذاشتن در قلک'):L('برداشتن از قلک'),s:[x.t]});return l}
function mePage(){const me=mePs(),P=mine_().filter(x=>mkey(x.date)===mk),i=sum(P,'in')+allows().reduce((s,t)=>mkey(t.date)===mk?s+t.a:s,0),out=P.filter(x=>x.type==='out'),o=sum(out,'out'),n=memNow(me),on=!!bal_(),pig=piggy(1),c=meCash(),l=order(meRows().filter(x=>mkey(x.date)===mk)),g=new Map,cs=group(out,t=>t.cat);
 l.forEach(x=>g.set(x.date,[...(g.get(x.date)||[]),x]));const pl=(act,i,t)=>`<button class="pgl" data-act="${act}" data-v="1" data-id="${esc(me)}">${ic(i)}<span>${t}</span>${ic('left')}</button>`;
 return`<header class="pt">${accSeg()}${month()}</header><div class="wrap mep">${note()}${saCard()}${on?`<section class="card big"><div class="bal"><span>${L('موجودی شخصی')}</span><b data-n="me">${signed(c+pig+n)}<i>${L('تومان')}</i></b><div class="pgls">${pl('meB','coins',L('نقد {0}',signed(c)))}${saves(1).length?pl('piggy','piggy',L('قلک شخصی')+' '+sg('+',pig)):''}${n?pl('memA','home',(n>0?L('طلب من از خانه'):L('بدهی من به خانه'))+' '+sg(n>0?'+':'−',n)):''}</div></div></section>`
 :`<section class="card"><h2>${L('شروع حساب شخصی')}</h2><p>${L('الان چقدر پول در کارت و حساب شخصی خودتان دارید؟ از این به بعد خرج و درآمد شخصی، ماهیانه و حساب شما با خانه از همین عدد کم و زیاد می‌شود.')}</p><button class="btn" data-act="meB">${L('نوشتن موجودی')}</button></section>`}
 <div class="duo">${[['in','dn',L('درآمد شخصی ماه'),i,L('ثبت درآمد')],['out','up',L('خرج شخصی ماه'),o,L('ثبت هزینه')]].map(([t,x,l,v,n])=>`<button class="${t}" data-act="new" data-v="${t}">${ic(x)}<span>${l}</span><b data-n="me${t}">${fa(v)}</b><small>+ ${n}</small></button>`).join('')}</div>
 <button class="btn soft smsb" data-act="sms">${ic('sms')}${L('از پیامک')}</button>
 <section class="card"><div class="head"><h2>${L('حساب من با خانه')}</h2><button data-act="memA" data-id="${esc(me)}">${n?L('تسویه'):L('باز کردن')}</button></div><p class="${n<0?'out':n>0?'in':''}" style="font-weight:700">${memT(n,me)}</p><small>${L('اگر از پول خودتان برای خانه خرج کنید یا با پول خانه خرج شخصی کنید، این‌جا خودش حساب می‌شود.')}</small></section>
 ${saves(1).length?pigCard(1):`<section class="card"><button class="set" data-act="piggy" data-v="1">${ic('piggy')}<span>${L('قلک شخصی')}<small>${L('پول، دلار، طلا و سکه‌ی کنارگذاشته')}</small></span>${ic('left')}</button></section>`}
 ${cs.length?`<section class="card"><div class="head"><h2>${L('خرج شخصی به تفکیک دسته')}</h2></div>${cs.slice(0,6).map(([n,v])=>{const x=catOf('out',n);return`<div class="bar" style="--c:${x[2]}"><span class="ic">${ic(x[1])}</span><div><p><span>${esc(catName('out',n))}</span><span>${fa(v)}</span></p><div class="track"><i style="width:${v/cs[0][1]*100}%"></i></div></div></div>`}).join('')}</section>`:''}
 <section class="card"><div class="head"><h2>${L('ثبت‌های این ماه')}</h2></div>${[...g].map(([d,x])=>`<div class="day"><span>${dfull(d)}</span></div>${x.map(entRow).join('')}`).join('')||empty('bills',L('در این ماه چیزی ثبت نشده است.'))}</section>
 <p style="padding:0 8px"><small>${L('خرج و درآمد شخصی و قلک شخصی را فقط خودتان می‌بینید. حساب شما با خانه را همه‌ی اعضا می‌بینند.')}</small></p></div>`}

const ME={
 acc(d){acc=d.v;render();top0()},
 acP(d){F.pk=+d.v;F.fo=F.pk&&F.by===mePs()?'p':'h';redraw()},
 acF(d){F.fo=d.v;if(d.v==='a'&&F.type==='out'&&alCat()!==OTHER)F.cat=alCat();redraw()},
 acS(d){const s=SMS[d.i];s.pk=+d.v;s.fo=s.pk?'p':'h';smsList()},
 acT(d){SMS[d.i].fo=d.v;smsList()},
 meB(){const c=meCash();ask(bal_()?L('اصلاح موجودی شخصی'):L('شروع حساب شخصی'),`<p>${L('الان در کارت و حساب شخصی خودتان، بدون قلک، چقدر پول هست؟')}</p><div class="amt"><input id="bud" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}" value="${bal_()&&c>0?fa(c):''}"><small>${L('تومان')}</small></div><small>${L('این عدد را فقط خودتان می‌بینید و هر وقت با واقعیت فرق داشت، می‌توانید دوباره درستش کنید.')}</small>`,L('ذخیره'),'meS');$('#bud').focus()},
 meS(){const v=num($('#bud').value);close();change(L('موجودی شخصی ذخیره شد'),()=>{const a=v-meCash()+(bal_()?.a||0);S.own=S.own.filter(x=>x.k!=='c');S.own.push({id:'bal',k:'c',a})})},
 memA(d){memPage(d.id)},
 memF(){F.a=Math.abs(memNow(F.mp));$('#amt').value=fa(F.a)},
 memG(d){const{mp:m,a}=F;if(!a)return needAmt();change(L('ثبت شد'),()=>pass(m,+d.v,a,today()));memPage(m)},
 memX(d){const m=F.mp,y=D.querySelector('.sb').scrollTop;change(L('حذف شد'),()=>passUndo(d.id));memPage(m,y)}};
