'use strict';
/* ---------- امکانات تکمیلی ----------
   سقف هر دسته، خلاصه‌ی ماه، تقویم خرج‌ها، هدف پس‌انداز، بدهی و طلب، خروجی اکسل، یادگیری دسته از پیامک و کشیدن برای حذف.
   پیش از app.js بار می‌شود و فقط تابع دارد. */
const lsJ=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};

/* ---------- سقف ماهانه‌ی هر دسته: خانه‌ی ششم دسته ---------- */
const limOf=n=>catOf('out',n)[5]||0,catSum=(n,k)=>S.tx.reduce((s,t)=>t.type==='out'&&t.cat===n&&mkey(t.date)===k?s+t.a:s,0);
const hueOf=p=>p>100?'--act:var(--out)':p>80?'--act:var(--warn)':'';
// پیام هشدار وقتی یک ثبت تازه از 80 یا 100 درصد سقف رد می‌کند
function limWarn(list){for(const n of new Set(list.filter(t=>t.type==='out').map(t=>t.cat))){const l=limOf(n),k=mkey(list.find(t=>t.type==='out'&&t.cat===n).date);if(!l)continue;const add=list.reduce((s,t)=>t.type==='out'&&t.cat===n&&mkey(t.date)===k?s+t.a:s,0),was=catSum(n,k),now=was+add;
  if(was<=l&&now>l)return L('سقف «{0}» رد شد',catName('out',n));if(was<=l*.8&&now>l*.8)return L('{0} از سقف «{1}» خرج شد',pct(now,l),catName('out',n))}return''}
const withWarn=(m,l)=>{const w=limWarn(l);return w?m+'. '+w:m};
const limCard=()=>{const l=cats('out').filter(c=>c[5]).map(c=>[c,catSum(c[0],mk)]).filter(([c,v])=>v>c[5]*.8).sort((a,b)=>b[1]/b[0][5]-a[1]/a[0][5]);return l.length?`<section class="card"><div class="head"><h2>${L('نزدیک سقف')}</h2><button data-act="tab" data-v="rep">${L('گزارش')}</button></div>${l.slice(0,4).map(([c,v])=>limBar(c,v)).join('')}</section>`:''};
const limBar=(c,v)=>`<div class="bar" style="--c:${c[2]}"><span class="ic">${ic(c[1])}</span><div style="${hueOf(v/c[5]*100)}"><p><span>${esc(catName('out',c[0]))}</span><span>${fa(v)}</span></p><div class="track"><i style="width:${Math.min(v/c[5]*100,100)}%;background:var(--act)"></i></div><small>${v>c[5]?L('{0} تومان بیشتر از سقف',fa(v-c[5])):L('{0} تومان تا سقف مانده',fa(c[5]-v))}</small></div></div>`;

/* ---------- خلاصه‌ی ماه ---------- */
const FIXED=['اجاره و مسکن','اقساط و وام']; // خرج‌های ثابت در میانگین روزانه‌ی پیش‌بینی حساب نمی‌شوند
function monthFacts(k){const now=k===mkey(today()),y=Math.floor(k/12),m=k%12+1,days=mlen(y,m),d=now?g2j(today())[2]:days,a=inM(k).filter(t=>t.type==='out'),so=sum(a,'out'),upto=a.filter(t=>g2j(t.date)[2]<=d),
  p=inM(k-1).filter(t=>t.type==='out'&&(!now||g2j(t.date)[2]<=d)),sp=sum(p,'out'),r={now,d,days,so,avg:sum(upto,'out')/d,sp};
 if(now&&d>=5&&d<days&&so){const end=j2g(y,m,days),flex=sum(upto.filter(t=>!FIXED.includes(t.cat)),'out')/d;r.fc=so+flex*(days-d)+S.rem.reduce((s,x)=>x.a&&x.date<=end?s+x.a:s,0)}
 const g=new Map(group(p,t=>t.cat));r.up=group(upto,t=>t.cat).map(([n,v])=>[n,v-(g.get(n)||0)]).filter(x=>sp&&x[1]>0).sort((x,z)=>z[1]-x[1])[0];return r}
function sumCard(){const f=monthFacts(mk);if(!f.so)return'';const df=f.so-f.sp,li=(i,t,s,c)=>`<div class="fact"><span class="ic" style="--c:var(--act)">${ic(i)}</span><p><b class="${c||''}">${t}</b><small>${s}</small></p></div>`;
 return`<section class="card"><div class="head"><h2>${L('خلاصه‌ی ماه')}</h2></div>${li('cal',L('روزی {0} تومان',fa(f.avg)),f.now?L('میانگین {0} روز اول ماه',fd(f.d)):L('میانگین روزانه'))}
 ${f.fc?li('target',L('تا آخر ماه حدود {0} تومان',fa(Math.round(f.fc/1000)*1000)),S.budget?f.fc>S.budget?L('با این روند {0} تومان بیشتر از بودجه می‌شود',fa(f.fc-S.budget)):L('با این روند در بودجه می‌مانید'):L('پیش‌بینی با روند فعلی و یادآورهای مبلغ‌دار'),S.budget&&f.fc>S.budget?'out':''):''}
 ${f.sp?li(df>0?'up':'dn',df===0?L('مثل ماه قبل'):df>f.sp*2?L('{0} تومان بیشتر از ماه قبل',fa(df)):df>0?L('{0} بیشتر از ماه قبل',pct(df,f.sp)):L('{0} کمتر از ماه قبل',pct(-df,f.sp)),f.now?L('در مقایسه با همین {0} روز',fd(f.d)):L('ماه قبل: {0} تومان',fa(f.sp)),df>0?'out':'in'):''}
 ${f.up?li(catOf('out',f.up[0])[1],L('بیشترین افزایش: {0}',esc(catName('out',f.up[0]))),L('{0} تومان بیشتر از ماه قبل',fa(f.up[1]))):''}</section>`}

/* ---------- تقویم خرج‌ها ---------- */
function heat(){const y=Math.floor(mk/12),m=mk%12+1,n=mlen(y,m),off=wday(j2g(y,m,1)),by=new Map(group(inM(mk).filter(t=>t.type==='out'),t=>t.date)),v=[...by.values()].sort((a,b)=>a-b),q=x=>x?1+Math.min(3,Math.floor(v.filter(z=>z<x).length/v.length*4)):0;
 return`<section class="card cal"><div class="head"><h2>${L('تقویم خرج‌ها')}</h2></div><div class="grid heat">${(EN?['Sa','Su','Mo','Tu','We','Th','Fr']:['ش','ی','د','س','چ','پ','ج']).map((x,i)=>`<span class="${i===6?'fri':''}" aria-label="${(EN?WDE:WD)[i]}">${x}</span>`).join('')}${Array.from({length:n},(_,i)=>{const s=j2g(y,m,i+1),x=by.get(s)||0;return`<button data-act="dayV" data-v="${s}" data-h="${q(x)}"${i?'':` style="grid-column-start:${off+1}"`} class="${s===today()?'today':''}" aria-label="${dfull(s)}${CM()}${x?L('{0} تومان',fa(x)):L('بدون خرج')}">${fd(i+1)}</button>`}).join('')}</div><div class="hk"><small>${L('کم')}</small>${[1,2,3,4].map(h=>`<i data-h="${h}"></i>`).join('')}<small>${L('زیاد')}</small></div></section>`}

/* ---------- هدف پس‌انداز (g) و بدهی و طلب (o بدهکارم، l طلبکارم) ----------
   هر مورد یک سند است. p: فهرست پرداخت‌ها [تاریخ، مبلغ] */
const goodPlan=l=>[...(Array.isArray(l)?l:[]).map(goodSave).filter(Boolean),...goodGoals(l)];
const goodGoals=l=>(Array.isArray(l)?l:[]).filter(x=>x&&/^[\w-]{1,40}$/.test(x.id)&&['g','o','l'].includes(x.k)&&String(x.t||'').trim()&&+x.a>0).map(x=>({id:String(x.id),k:x.k,t:String(x.t).slice(0,40),a:Math.min(+x.a,999999999999),date:/^\d{4}-\d\d-\d\d$/.test(x.date)?x.date:'',p:(Array.isArray(x.p)?x.p:[]).filter(p=>Array.isArray(p)&&/^\d{4}-\d\d-\d\d$/.test(p[0])&&Number.isFinite(+p[1])&&+p[1]).map(p=>[p[0],+p[1]]).slice(-150)}));
let planOff=false; // قوانین Firebase هنوز این بخش را نمی‌پذیرد؛ تا آن موقع فقط روی همین گوشی می‌ماند
const paid=x=>x.p.reduce((s,p)=>s+p[1],0),left_=x=>Math.max(0,x.a-paid(x)),plans=g=>S.plan.filter(x=>x.k!=='s'&&(x.k==='g')===g).sort((a,b)=>!left_(a)-!left_(b)||(a.date||'9').localeCompare(b.date||'9')||a.id.localeCompare(b.id));
const planSub=x=>{const l=left_(x);if(!l)return x.k==='g'?L('به هدف رسید'):L('تسویه شد');const m=x.date?Math.max(1,mkey(x.date)-mkey(today())):0;return[x.k==='g'?L('{0} تومان مانده',fa(l)):x.k==='o'?L('{0} تومان بدهکارید',fa(l)):L('{0} تومان طلبکارید',fa(l)),x.date?x.k==='g'&&daysTo(x.date)>0?L('ماهی {0} تومان',fa(Math.ceil(l/m/1000)*1000)):dueT(x.date):''].filter(Boolean).join(CM())};
const planRow=x=>`<button class="tx plan" data-act="planV" data-id="${esc(x.id)}">${ring(paid(x)/x.a*100,9)}<span class="t"><b>${esc(digits(x.t))}</b><small class="${left_(x)&&x.date&&daysTo(x.date)<=0?'out':''}">${planSub(x)}</small></span>${ic('left')}</button>`;
const goalCard=()=>{const l=plans(true).filter(left_);return l.length?`<section class="card"><div class="head"><h2>${L('هدف‌های پس‌انداز')}</h2><button data-act="goals">${L('همه')}</button></div>${l.slice(0,2).map(planRow).join('')}</section>`:''};
const debtCard=()=>{const l=plans(false).filter(x=>left_(x)&&x.date&&daysTo(x.date)<=7);return l.length?`<section class="card"><div class="head"><h2>${L('موعد بدهی و طلب')}</h2><button data-act="debts">${L('همه')}</button></div>${l.slice(0,3).map(planRow).join('')}</section>`:''};
const homeExtra=()=>pigCard(0)+(C?pigCard(1):'')+limCard()+debtCard()+goalCard();
function planList(g){F=null;const l=plans(g);if(C&&planOff)window.planRetry?.();const tot=k=>l.filter(x=>x.k===k).reduce((s,x)=>s+left_(x),0);
 open(top_(g?L('هدف‌های پس‌انداز'):L('بدهی و طلب'))+`<div class="sb">${!g&&l.length?`<div class="two"><p><small>${L('بدهکارید')}</small><b class="out">${fa(tot('o'))}</b></p><p><small>${L('طلبکارید')}</small><b class="in">${fa(tot('l'))}</b></p></div>`:''}${l.length?`<section class="card">${l.map(planRow).join('')}</section>`:empty(g?'piggy':'coins',g?L('برای سفر، خرید یا هر چیز دیگر هدف بگذارید و ببینید چقدر جمع شده است.'):L('پولی که قرض گرفته‌اید یا داده‌اید را این‌جا بنویسید تا مانده‌اش معلوم باشد.'))}${C&&planOff&&l.length?`<small>${L('این‌ها فعلاً فقط روی همین گوشی است. بعد از به‌روز شدن Rules در Firebase برای همه‌ی اعضا دیده می‌شود.')}</small>`:''}</div><div class="sf">${g?`<button class="btn" data-act="planE" data-k="g">${L('افزودن هدف')}</button>`:`<button class="btn" data-act="planE" data-k="o">${L('افزودن بدهی یا طلب')}</button>`}</div>`,1)}
function planForm(){const g=F.k==='g';open(top_(F.id?L('ویرایش'):g?L('هدف جدید'):L('بدهی یا طلب جدید'),F.id?'planB':g?'goals':'debts')+`<div class="sb">${g?'':`<div class="seg">${[['o',L('بدهکارم')],['l',L('طلبکارم')]].map(([v,l])=>`<button data-act="planK" data-v="${v}" class="${F.k===v?'on':''}" aria-pressed="${F.k===v}">${l}</button>`).join('')}</div>`}
 <label class="fld">${ic(g?'piggy':'user')}<input id="desc" maxlength="40" placeholder="${g?L('برای چه؟ مثلاً سفر'):L('با چه کسی؟')}" aria-label="${L('عنوان')}" autocomplete="off" value="${esc(F.desc)}"></label><p id="rM" class="out" role="alert"></p>
 <div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}" value="${F.a?fa(F.a):''}"><small>${g?L('تومان، کل مبلغی که لازم دارید'):L('تومان، کل مبلغ')}</small></div>
 <div><span class="lb">${L('موعد (اختیاری)')}</span><button class="fld" data-act="date">${ic('cal')}<span>${F.date?dfull(F.date):L('بدون موعد')}</span>${ic('left')}</button>${F.date?`<button class="lnk" data-act="planN">${L('برداشتن موعد')}</button>`:''}</div></div>
 <div class="sf">${F.id?`<button class="btn del" data-act="planD" aria-label="${L('حذف')}">${ic('trash')}</button>`:''}<button class="btn" data-act="save">${L('ذخیره')}</button></div>`,1)}
function planView(id){const x=S.plan.find(p=>p.id===id);if(!x)return planList(true);const g=x.k==='g',l=left_(x);F={pp:id,a:0,rec:g?0:1};
 open(top_(esc(digits(x.t)),g?'goals':'debts')+`<div class="sb"><div class="pv">${ring(paid(x)/x.a*100,9)}<p><b>${fa(paid(x))}</b> <small>${L('از {0} تومان',fa(x.a))}</small><br><small>${planSub(x)}${x.date?CM()+dfull(x.date):''}</small></p></div>
 ${l||g?`<div class="amt"><input id="amt" inputmode="numeric" autocomplete="off" placeholder="${L('۰')}" aria-label="${L('مبلغ به تومان')}"><small>${L('تومان')}</small></div>`:''}${g?`<small>${L('این مبلغ فقط در هدف حساب می‌شود و موجودی را عوض نمی‌کند.')}</small>`:l?`<div class="chips"><button class="chip on" data-act="planT" aria-pressed="true">${ic('check')}${x.k==='o'?L('در هزینه‌ها هم ثبت شود'):L('در درآمدها هم ثبت شود')}</button><button class="chip" data-act="planA">${L('همه‌ی مانده: {0}',fa(l))}</button></div>`:''}
 ${x.p.length?`<section class="card"><div class="head"><h2>${L('سابقه')}</h2></div>${x.p.map((p,i)=>[p,i]).reverse().slice(0,30).map(([p,i])=>`<div class="hist"><span>${dname(p[0])}</span><b class="${p[1]<0?'out':'in'}">${sg(p[1]<0?'−':'+',p[1])}</b><button data-act="planX" data-i="${i}" aria-label="${L('حذف')}">${ic('trash')}</button></div>`).join('')}</section>`:''}<button class="btn soft" data-act="planE" data-id="${esc(id)}">${ic('pencil')}${L('ویرایش')}</button></div>
 ${g?`<div class="sf"><button class="btn soft" data-act="planM">${L('برداشتم')}</button><button class="btn" data-act="save">${L('کنار گذاشتم')}</button></div>`:l?`<div class="sf"><button class="btn" data-act="save">${x.k==='o'?L('پرداخت کردم'):L('پس گرفتم')}</button></div>`:''}`,1)}
const planPut=(id,f)=>{S.plan=S.plan.map(x=>{if(x.id!==id)return x;const y={...x,p:x.p.map(p=>[...p])};f(y);
  // سابقه‌ی خیلی بلند: قدیمی‌ها در یک ردیف جمع می‌شوند
  if(y.p.length>120){const o=y.p.splice(0,61);y.p.unshift([o[60][0],o.reduce((s,p)=>s+p[1],0)]);y.p=y.p.filter(p=>p[1])}return y})};
function needAmt(f='#amt'){const x=D.querySelector('.amt');x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad');$(f).focus()}

/* ---------- یادگیری دسته از پیامک (فقط روی همین گوشی) ---------- */
const LR='hesab-khane-learn',PLAIN=/^(برداشت|واریز|خرید|انتقال|پرداخت|مبلغ|حواله|پایا|ساتنا|کارت|حساب|ساعت)( (پول|پل|رُند|رند|وجه|با کارت|اینترنتی|آنی|از|به|کارت|حساب))*$/;
const smsShop=s=>{const m=/(?:پذیرنده|فروشگاه)\s*[:：]\s*([^\d\n:*]{2,40})/.exec(s)||/خرید\s+از\s+(?!کارت|حساب|درگاه|اینترنت|پایانه|طریق)([^\d\n:*]{2,40})/.exec(s);return m?m[1].replace(/\s*(مبلغ|به مبلغ|ریال|تومان|مانده|در تاریخ|تاریخ).*$/,'').trim().slice(0,30):''};
const smsPeer=(t,s)=>{const m=(t==='out'?/(?:^|\s)به\s*(?:حساب|کارت|شبا|سپرده)?\s*:?\s*((?:IR)?[\d*.\-]{4,34})/:/(?:^|\s)از\s*(?:حساب|کارت|شبا|سپرده)\s*:?\s*((?:IR)?[\d*.\-]{4,34})/).exec(s),n=m&&m[1].replace(/\D/g,'');return n&&n.length>=4?n.slice(-4):''};
const lKeys=(type,a,title,peer)=>[title&&!PLAIN.test(title)?'t:'+type+':'+title:'',peer?'c:'+type+':'+peer:'','a:'+type+':'+a].filter(Boolean);
// مبلغ تنها وقتی ملاک است که دو بار با همان دسته ثبت شده باشد
function learnt(type,keys){const m=lsJ(LR)||{};for(const k of keys){const v=m[k];if(v&&(k[0]!=='a'||v[1]>1)&&cats(type).some(c=>c[0]===v[0]))return v[0]}return''}
function learn(list){const m=lsJ(LR)||{};for(const{cat,keys}of list)for(const k of keys||[]){const v=m[k];delete m[k];if(cat!==OTHER)m[k]=[cat,v&&v[0]===cat?Math.min(v[1]+1,9):1]}
 lsJ(LR,Object.fromEntries(Object.entries(m).slice(-600)))}
const txKeys=t=>t.sms?lKeys(t.type,t.a,String(t.desc||'').split('، ')[0].trim(),''):[];

/* ---------- خروجی اکسل: فایل xlsx بدون کتابخانه (zip بدون فشرده‌سازی) ---------- */
function zip(files){const enc=new TextEncoder,T=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?n>>>1^0xedb88320:n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^c>>>8;return~c>>>0},parts=[],dir=[];let at=0;
 const rec=(sig,f,b,c,extra)=>{const n=enc.encode(f),v=new DataView(new ArrayBuffer(extra?46:30));let p=0;const w2=x=>{v.setUint16(p,x,true);p+=2},w4=x=>{v.setUint32(p,x,true);p+=4};w4(sig);if(extra)w2(20);w2(20);w2(0x800);w2(0);w2(0);w2(33);w4(c);w4(b.length);w4(b.length);w2(n.length);w2(0);if(extra){w2(0);w2(0);w2(0);w4(0);w4(extra.at)}return[new Uint8Array(v.buffer),n]};
 for(const[f,s]of files){const b=enc.encode(s),c=crc(b),h=rec(0x04034b50,f,b,c);dir.push(...rec(0x02014b50,f,b,c,{at}));parts.push(...h,b);at+=h[0].length+h[1].length+b.length}
 const ds=dir.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,ds,true);e.setUint32(16,at,true);const all=[...parts,...dir,new Uint8Array(e.buffer)],o=new Uint8Array(all.reduce((s,x)=>s+x.length,0));let p=0;for(const x of all){o.set(x,p);p+=x.length}return o}
function xlsx(sheets){const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',M='http://schemas.openxmlformats.org/',W=M+'spreadsheetml/2006/main',R=M+'officeDocument/2006/relationships',col=n=>{let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
 return zip([['[Content_Types].xml',H+`<Types xmlns="${M}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
 ['_rels/.rels',H+`<Relationships xmlns="${M}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
 ['xl/workbook.xml',H+`<workbook xmlns="${W}" xmlns:r="${R}"><sheets>${sheets.map((s,i)=>`<sheet name="${X(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',H+`<Relationships xmlns="${M}package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
 ['xl/styles.xml',H+`<styleSheet xmlns="${W}"><fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><name val="Tahoma"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8ECF8"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="3" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
 ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,H+`<worksheet xmlns="${W}"><sheetViews><sheetView${EN?'':' rightToLeft="1"'} workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.w.map((w,k)=>`<col min="${k+1}" max="${k+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r,y)=>`<row r="${y+1}">${r.map((v,x)=>typeof v==='number'?`<c r="${col(x)+(y+1)}" s="${Number.isInteger(v)?2:0}"><v>${v}</v></c>`:`<c r="${col(x)+(y+1)}" t="inlineStr"${y?'':' s="1"'}><is><t xml:space="preserve">${X(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`])])}
const jdate=s=>{const j=g2j(s);return j[0]+'/'+pad(j[1])+'/'+pad(j[2])};
function xlsData(all){const tx=order(all?S.tx:inM(mk)),ks=[...new Set(tx.map(t=>mkey(t.date)))].sort((a,b)=>b-a),cs=group(tx.filter(t=>t.type==='out'),t=>t.cat);
 return[{name:L('تراکنش‌ها'),w:[13,13,10,22,18,16,40],rows:[[L('تاریخ'),L('روز'),L('نوع'),L('دسته'),L('مبلغ (تومان)'),L('چه کسی'),L('توضیح')],...tx.map(t=>[jdate(t.date),(EN?WDE:WD)[wday(t.date)],t.type==='in'?L('درآمد'):L('هزینه'),catName(t.type,t.cat),t.a,who(t.by),digits(t.desc||'')])]},
 {name:L('خلاصه‌ی ماه‌ها'),w:[18,18,18,18,...cs.map(()=>18)],rows:[[L('ماه'),L('درآمد'),L('هزینه'),L('مانده'),...cs.map(c=>catName('out',c[0]))],...ks.map(k=>{const a=tx.filter(t=>mkey(t.date)===k),i=sum(a,'in'),o=sum(a,'out');return[mname(k),i,o,i-o,...cs.map(c=>a.reduce((s,t)=>t.type==='out'&&t.cat===c[0]?s+t.a:s,0))]})]},...(all&&saves(0).length?[{name:L('قلک'),w:[13,18,14,20,18,16,30],rows:[[L('تاریخ'),L('نوع'),L('مقدار'),L('معادل آن روز (تومان)'),L('از موجودی'),L('چه کسی'),L('توضیح')],...saves(0).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>[jdate(x.date),L(UNITS[x.u][0]),x.a,x.r,x.b?L('بله'):L('خیر'),x.by?who(x.by):'',digits(x.t)])]}]:[])]}
async function sendFile(bytes,name){const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',B=window.AndroidBridge;
 if(B){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));B.file(btoa(s));return}
 const f=new File([bytes],name,{type:mime});if(/iPhone|iPad|Android/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent))try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast(L('فایل اکسل آماده شد'))}

/* ---------- کشیدن تراکنش به کنار برای حذف ---------- */
function swipeDel(){let el=null,x0=0,y0=0,dx=0,on=false,eat=0;const v=$('#view'),W=()=>el.offsetWidth;
 const end=ok=>{if(!el)return;const e=el,go=ok&&on&&Math.abs(dx)>Math.min(W()*.35,150),box=e.parentNode;if(on)eat=Date.now();el=null;
  if(!on)return;const back=()=>{e.style.transform='';e.classList.remove('sw');box.classList?.remove('swb')};
  if(!go){const d=dx;back();if(e.animate&&!calm())e.animate([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.22,1.2,.36,1)'});return}
  const id=e.dataset.id,del=()=>{back();if(S.tx.some(t=>t.id===id))change(L('تراکنش حذف شد'),()=>S.tx=S.tx.filter(t=>t.id!==id))};
  if(e.animate&&!calm()){e.animate([{transform:`translateX(${dx}px)`},{transform:`translateX(${Math.sign(dx)*110}%)`}],{duration:160,easing:'ease-in',fill:'forwards'});setTimeout(del,170)}else del()};
 v.addEventListener('touchstart',e=>{const t=e.target.closest?.('.tx[data-act=edit]');if(el)end(false);if(!t||e.touches.length>1)return;el=t;on=false;dx=0;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 v.addEventListener('touchmove',e=>{if(!el)return;if(e.touches.length>1||!el.isConnected)return end(false);const X=e.touches[0].clientX-x0,Y=e.touches[0].clientY-y0;if(!on){if(Math.abs(Y)>10&&Math.abs(Y)>=Math.abs(X)){el=null;return}if(Math.abs(X)<12||Math.abs(X)<Math.abs(Y)*1.3)return;on=true;el.classList.add('sw');
   let b=el.parentNode;b.classList.add('swb');b.style.setProperty('--y',el.offsetTop+'px');b.style.setProperty('--h',el.offsetHeight+'px')}
  if(e.cancelable)e.preventDefault();dx=X;el.style.transform=`translateX(${dx}px)`;el.classList.toggle('far',Math.abs(dx)>Math.min(W()*.35,150))},{passive:false});
 v.addEventListener('touchend',()=>end(true));v.addEventListener('touchcancel',()=>end(false));
 v.addEventListener('click',e=>{if(Date.now()-eat<350){e.preventDefault();e.stopPropagation()}},true)}

const EXTRA={
 dayV(d){const l=order(S.tx.filter(t=>t.date===d.v)),o=sum(l,'out');open(top_(dfull(d.v))+`<div class="sb">${o?`<p><small>${L('هزینه‌ی این روز')}</small> <b>${fa(o)}</b> <small>${L('تومان')}</small></p>`:''}${l.length?`<section class="card">${l.map(t=>row(t)).join('')}</section>`:empty('cal',L('در این روز چیزی ثبت نشده است.'))}</div>`)},
 goals(){planList(true)},debts(){planList(false)},planV(d){planView(d.id)},
 planE(d){const x=d.id&&S.plan.find(p=>p.id===d.id);F=x?{plan:1,id:x.id,k:x.k,a:x.a,desc:x.t,date:x.date}:{plan:1,k:d.k,a:0,desc:'',date:''};planForm();if(!x)$('#desc').focus()},
 planB(){planView(F.id)},planK(d){F.k=d.v;planForm()},planN(){F.date='';planForm()},
 planS(){const t=F.desc.trim();if(!t){$('#rM').textContent=L('عنوان را بنویسید.');$('#desc').focus();return}if(!F.a)return needAmt();
  const f=F,old=S.plan.find(x=>x.id===f.id),x=goodPlan([{id:f.id||newId(),k:f.k,t:digits(t),a:f.a,date:f.date,p:old?old.p:[]}])[0];change(L('ذخیره شد'),()=>{S.plan=S.plan.filter(p=>p.id!==x.id);S.plan.push(x)});planView(x.id)},
 planD(){const{id,k}=F;change(L('حذف شد'),()=>S.plan=S.plan.filter(x=>x.id!==id));planList(k==='g')},
 planT(d,b){F.rec=F.rec?0:1;b.classList.toggle('on',!!F.rec);b.setAttribute('aria-pressed',!!F.rec)},
 planA(){const x=S.plan.find(p=>p.id===F.pp);F.a=left_(x);$('#amt').value=fa(F.a)},
 planM(){A.planAdd(-1)},
 planAdd(s=1){if(!F.a)return needAmt();const{pp:id,a,rec}=F,x=S.plan.find(p=>p.id===id);if(!x)return close();const v=s<0?-Math.min(a,Math.max(0,paid(x))):a;if(!v)return needAmt();
  change(x.k==='g'?s<0?L('از هدف برداشته شد'):L('به هدف اضافه شد'):L('پرداخت ثبت شد'),()=>{planPut(id,y=>y.p.push([today(),v]));if(rec&&x.k!=='g'){const t=x.k==='o'?'out':'in',c='اقساط و وام';S.tx.push({id:newId(),at:Date.now(),type:t,a,cat:t==='out'&&cats('out').some(z=>z[0]===c)?c:OTHER,date:today(),desc:x.t,by:defBy()})}});planView(id)},
 planX(d){const id=F.pp;change(L('حذف شد'),()=>planPut(id,y=>y.p.splice(+d.i,1)));planView(id)},
 xls(){if(window.AndroidBridge&&!window.AndroidBridge.file)return ask(L('خروجی اکسل'),`<p>${L('برای این امکان باید نسخه‌ی جدید فایل اندروید (APK) را نصب کنید.')}</p>`,L('باشه'),'close');
  if(!S.tx.length)return toast(L('هنوز چیزی ثبت نشده است'));open(top_(L('خروجی اکسل'))+`<div class="sb"><p>${L('فایلی با دو برگه: فهرست تراکنش‌ها و خلاصه‌ی هر ماه.')}</p><button class="btn" data-act="xlsGo" data-v="1">${L('همه‌ی تراکنش‌ها')}</button><button class="btn soft" data-act="xlsGo" data-v="">${L('فقط {0}',mname(mk))}</button></div>`)},
 async xlsGo(d){if(!d.v&&!inM(mk).length)return toast(L('در این ماه چیزی ثبت نشده است.'));const b=xlsx(xlsData(!!d.v));close();await sendFile(b,'hesab-khane.xlsx')}};
