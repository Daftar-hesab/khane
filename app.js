{
const CATS={out:['خوراک و خواربار','اجاره و مسکن','قبوض','حمل‌ونقل','بچه‌ها و مدرسه','سلامت و دارو','لباس و خرید','مهمانی و تفریح','تعمیرات خانه','اقساط و وام','سایر'],in:['حقوق','کار آزاد','اجاره دریافتی','هدیه','یارانه','سایر']};
const $=i=>document.getElementById(i);
const fa=n=>Math.round(n).toLocaleString('fa-IR');
const toEn=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g,'');
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const jm=new Intl.DateTimeFormat('en-u-ca-persian',{year:'numeric',month:'numeric'});
const mkey=s=>{const p=jm.formatToParts(parse(s));return p.find(x=>x.type==='year').value+'-'+pad(p.find(x=>x.type==='month').value)};
const mn={};
const mname=k=>{if(mn[k])return mn[k];const d=new Date();for(let i=0;i<800;i++){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i*15);if(mkey(iso(t))===k)return mn[k]=t.toLocaleDateString('fa-IR-u-ca-persian',{year:'numeric',month:'long'})}return k};
const fd=s=>parse(s).toLocaleDateString('fa-IR-u-ca-persian',{year:'numeric',month:'long',day:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

const K='hesab-khane-v1';
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!Array.isArray(S.tx))S={tx:[],members:[{id:1,name:'من'}],budget:0,lastBy:1};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('ذخیره نشد! حافظه‌ی مرورگر در دسترس نیست')}};
let sel=null,last=null,tt;
const curM=()=>mkey(iso(new Date()));
const who=id=>S.members.find(m=>m.id===id)?.name||'عضو حذف‌شده';
const toast=(m,u)=>{$('tm').textContent=m;last=u||null;$('undo').style.display=u?'':'none';$('toast').style.display='flex';clearTimeout(tt);tt=setTimeout(()=>$('toast').style.display='none',6000)};
const snap=()=>JSON.stringify(S);
const change=fn=>{const prev=snap();fn();save();render();return()=>{S=JSON.parse(prev);save();render()}};

const fillCats=()=>{const t=document.querySelector('[name=type]:checked').value;$('cat').innerHTML=CATS[t].map(c=>`<option>${c}</option>`).join('')};
const bars=(arr,el,empty)=>{const mx=arr[0]?.[1]||1;$(el).innerHTML=arr.length?arr.map(([c,v])=>`<div class="cat"><span>${esc(c)}</span><div class="bar" style="width:${v/mx*100}%"></div><span>${fa(v)}</span></div>`).join(''):`<p class="empty">${empty}</p>`};

function render(){
 const TX=S.tx,cur=curM();if(!sel)sel=cur;
 const months=[...new Set([cur,...TX.map(t=>mkey(t.date))])].sort().reverse();
 if(sel!=='all'&&!months.includes(sel))sel=cur;
 $('fm').innerHTML='<option value="all">همه ماه‌ها</option>'+months.map(m=>`<option value="${m}">${mname(m)}</option>`).join('');$('fm').value=sel;
 const opts=S.members.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('');
 const fu=$('fu').value;$('fu').innerHTML='<option value="">همه اعضا</option>'+opts;$('fu').value=fu;
 $('by').innerHTML=opts;$('by').value=S.members.some(m=>m.id===S.lastBy)?S.lastBy:S.members[0].id;
 const bal=TX.reduce((s,t)=>s+(t.type==='in'?t.a:-t.a),0);
 const cm=TX.filter(t=>mkey(t.date)===cur),outs=cm.filter(t=>t.type==='out');
 const mi=cm.filter(t=>t.type==='in').reduce((s,t)=>s+t.a,0),mo=outs.reduce((s,t)=>s+t.a,0);
 $('bal').textContent=fa(bal)+' تومان';$('bal').style.color=bal<0?'var(--red)':'';
 $('mIn').textContent=fa(mi);$('mOut').textContent=fa(mo);
 $('sub').textContent=mname(cur)+' · '+(mi-mo>=0?'پس‌انداز این ماه: '+fa(mi-mo)+' تومان':'این ماه '+fa(mo-mi)+' تومان بیشتر از درآمد خرج شده');
 const b=S.budget||0;if(document.activeElement!==$('budget'))$('budget').value=b?fa(b):'';
 const p=b?mo/b*100:0;$('mt').style.width=Math.min(p,100)+'%';$('mt').style.background=p>100?'var(--red)':p>80?'var(--amber)':'var(--green)';
 $('budTxt').textContent=b?(p>100?'از بودجه '+fa(mo-b)+' تومان فراتر رفته‌اید':fa(b-mo)+' تومان از بودجه باقی مانده ('+fa(p)+'٪ مصرف شده)'):'یک سقف ماهانه برای خانه تعیین کنید.';
 const g=k=>{const o={};outs.forEach(t=>o[k(t)]=(o[k(t)]||0)+t.a);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 bars(g(t=>t.cat),'cats','هنوز هزینه‌ای در این ماه ثبت نشده.');
 bars(g(t=>who(t.by)),'mem','هنوز هزینه‌ای ثبت نشده.');
 const q=$('q').value.trim(),ft=$('ft').value,u=+$('fu').value;
 const L=TX.filter(t=>(sel==='all'||mkey(t.date)===sel)&&(!ft||t.type===ft)&&(!u||t.by===u)&&(!q||((t.desc||'')+' '+t.cat).includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 $('list').innerHTML=L.length?L.map(t=>`<li><div>${esc(t.desc||t.cat)}<small>${esc(t.cat)} · ${fd(t.date)} · ${esc(who(t.by))}</small></div><span class="a ${t.type}">${t.type==='in'?'+':'−'}${fa(t.a)}</span><button data-id="${t.id}" aria-label="حذف">×</button></li>`).join(''):'<li class="empty" style="display:block">تراکنشی پیدا نشد.</li>';
 $('ul').innerHTML=S.members.map(m=>`<li><div>${esc(m.name)}</div><button class="ed" data-e="${m.id}" aria-label="تغییر نام" style="width:auto;font-size:14px">تغییر نام</button>${S.members.length>1?`<button data-u="${m.id}" aria-label="حذف">×</button>`:'<span></span>'}</li>`).join('');
}

document.querySelectorAll('[name=type]').forEach(r=>r.addEventListener('change',fillCats));
const numIn=e=>{const v=toEn(e.target.value);e.target.value=v?fa(+v):''};
$('amt').addEventListener('input',numIn);
$('budget').addEventListener('input',e=>{numIn(e);S.budget=+toEn(e.target.value)||0;save();render()});
$('f').addEventListener('submit',e=>{e.preventDefault();const a=+toEn($('amt').value);if(!a){$('amt').focus();return}
 const t={id:Date.now(),type:document.querySelector('[name=type]:checked').value,a,cat:$('cat').value,date:$('date').value,desc:$('desc').value.trim(),by:+$('by').value};
 const u=change(()=>{S.tx.push(t);S.lastBy=t.by});sel=mkey(t.date);render();toast('تراکنش ثبت شد',u);$('amt').value='';$('desc').value=''});
$('list').addEventListener('click',e=>{const id=+e.target.dataset.id;if(!id)return;toast('تراکنش حذف شد',change(()=>S.tx=S.tx.filter(t=>t.id!==id)))});
$('uf').addEventListener('submit',e=>{e.preventDefault();const n=$('uName').value.trim().slice(0,30);if(!n)return;
 change(()=>S.members.push({id:Date.now(),name:n}));$('uName').value='';toast('عضو اضافه شد')});
$('ul').addEventListener('click',e=>{
 const ed=+e.target.dataset.e;if(ed){const li=e.target.closest('li'),m=S.members.find(x=>x.id===ed);
  li.firstElementChild.innerHTML=`<input value="${esc(m.name)}" aria-label="نام">`;const inp=li.querySelector('input');inp.focus();
  const done=()=>{const n=inp.value.trim().slice(0,30);if(n&&n!==m.name)change(()=>S.members.find(x=>x.id===ed).name=n);else render()};
  inp.addEventListener('blur',done);inp.addEventListener('keydown',k=>k.key==='Enter'&&inp.blur());return}
 const id=+e.target.dataset.u;if(!id)return;
 if(e.target.dataset.sure!=='1'){e.target.dataset.sure='1';e.target.textContent='حذف؟';e.target.style.width='auto';return}
 toast('عضو حذف شد (تراکنش‌هایش می‌ماند)',change(()=>S.members=S.members.filter(m=>m.id!==id)))});
$('undo').addEventListener('click',()=>{last?.();last=null;$('toast').style.display='none'});
$('q').addEventListener('input',render);$('ft').addEventListener('change',render);$('fu').addEventListener('change',render);
$('fm').addEventListener('change',e=>{sel=e.target.value;render()});
$('cp').addEventListener('click',async()=>{const txt=snap();try{await navigator.clipboard.writeText(txt);toast('پشتیبان کپی شد؛ آن را جایی بفرستید')}catch(e){$('imt').style.display='block';$('imt').value=txt;$('imt').select();toast('متن را از کادر کپی کنید')}});
$('im').addEventListener('click',()=>{const t=$('imt');if(t.style.display!=='block'){t.style.display='block';t.value='';t.focus();return}
 try{const d=JSON.parse(t.value);if(!Array.isArray(d.tx)||!Array.isArray(d.members)||!d.members.length)throw 0;const u=change(()=>S=d);t.style.display='none';toast('بازیابی انجام شد',u)}catch(e){toast('متن پشتیبان معتبر نیست')}});
// ---------- پیامک بانک ----------
const j2g=(jy,jm,jd)=>{jy+=1595;let days=-355668+365*jy+Math.floor(jy/33)*8+Math.floor((jy%33+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);
 let gy=400*Math.floor(days/146097);days%=146097;if(days>36524){gy+=100*Math.floor(--days/36524);days%=36524;if(days>=365)days++}
 gy+=4*Math.floor(days/1461);days%=1461;if(days>365){gy+=Math.floor((days-1)/365);days=(days-1)%365}
 let gd=days+1;const ml=[0,31,(gy%4===0&&gy%100!==0)||gy%400===0?29:28,31,30,31,30,31,31,30,31,30,31];let gm=1;while(gm<13&&gd>ml[gm]){gd-=ml[gm];gm++}
 return gy+'-'+pad(gm)+'-'+pad(gd)};
const digits=s=>s.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬،]/g,',');
function parseSms(raw){
 const txt=digits(raw),out=[],re=/(1[34]\d\d)[\/.\-](\d{1,2})[\/.\-](\d{1,2})/g;let m,from=0;
 const chunks=[];while(m=re.exec(txt)){chunks.push({body:txt.slice(from,m.index),y:+m[1],mo:+m[2],d:+m[3]});from=re.lastIndex}
 for(const c of chunks){
  const b=c.body,type=/برداشت|پرید|کسر|خرید|انتقال از/.test(b)?'out':/واریز|نشست|افزایش|انتقال به حساب شما/.test(b)?'in':null;if(!type)continue;
  const lines=b.split(/\n/).filter(l=>!/موجودی|مانده|رند شد/.test(l)).join('\n');
  const am=/(\d[\d,]{2,})\s*ریال/.exec(lines)||/(?:مبلغ|مبلغ:)\s*(\d[\d,]{2,})/.exec(lines);if(!am)continue;
  const rial=+am[1].replace(/,/g,'');if(!rial)continue;
  const tm=[...b.matchAll(/(\d{1,2}):(\d{2})/g)].pop(),time=tm?pad(tm[1])+':'+tm[2]:'';
  const bank=(b.trim().split('\n')[0]||'').trim().slice(0,20),title=(b.match(/(برداشت[^\n]*|واریز[^\n]*|خرید[^\n]*)/)||[''])[0].trim().slice(0,40);
  const date=j2g(c.y,c.mo,c.d),key=date+'|'+time+'|'+rial+'|'+type;
  out.push({type,a:Math.round(rial/10),date,time,key,desc:[bank,title,time].filter(Boolean).join(' · '),dup:S.tx.some(t=>t.sms===key)});
 }
 return out}
let SMS=[];
const smsRender=()=>{const opts=t=>CATS[t].map(c=>`<option${c==='سایر'?' selected':''}>${c}</option>`).join('');
 $('smsL').innerHTML=SMS.length?SMS.map((s,i)=>`<div class="sr${s.dup?' dup':''}"><b class="${s.type}">${s.type==='in'?'+':'−'}${fa(s.a)} تومان</b>${s.dup?'<span>قبلاً ثبت شده</span>':`<select data-i="${i}" aria-label="دسته">${opts(s.type)}</select>`}<small>${fd(s.date)} · ${esc(s.desc)}</small></div>`).join(''):($('smsT').value.trim()?'<p class="empty">پیامک برداشت یا واریزی پیدا نشد.</p>':'');
 $('smsOk').hidden=!SMS.some(s=>!s.dup)};
$('smsB').addEventListener('click',async()=>{$('smsP').hidden=false;$('smsT').focus();try{const c=await navigator.clipboard.readText();if(c&&/ریال/.test(c)){$('smsT').value=c;SMS=parseSms(c);smsRender()}}catch(e){}});
$('smsT').addEventListener('input',()=>{SMS=parseSms($('smsT').value);smsRender()});
$('smsL').addEventListener('change',e=>{const i=e.target.dataset.i;if(i!=null)SMS[i].cat=e.target.value});
$('smsX').addEventListener('click',()=>{$('smsP').hidden=true;$('smsT').value='';SMS=[];smsRender()});
$('smsOk').addEventListener('click',()=>{const by=+$('by').value,add=SMS.filter(s=>!s.dup);let id=Date.now();
 const u=change(()=>add.forEach(s=>S.tx.push({id:id++,type:s.type,a:s.a,cat:s.cat||'سایر',date:s.date,desc:s.desc,by,sms:s.key})));
 sel=mkey(add[0].date);render();toast(fa(add.length)+' تراکنش از پیامک ثبت شد',u);$('smsX').click()});

$('date').value=iso(new Date());fillCats();render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
