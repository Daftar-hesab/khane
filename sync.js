'use strict';
/* ---------- حساب مشترک خانه (Firebase) ----------
   نسخه‌ای از اطلاعات همیشه روی گوشی است (C). هر تراکنش یک سند جداست تا ثبت همزمان چیزی را پاک نکند.
   C.out = تغییراتی که هنوز سرور تأیید نکرده؛ C.cur = زمان آخرین تغییر دریافتی، تا هر بار فقط تغییرات تازه خوانده شود. */
const CFG=window.FIREBASE_CONFIG,APP_URL=location.origin+location.pathname.replace(/index\.html$/,'');
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let fbp=null,AU=null,FS=null,GEN=0,unsub=[],live=false,mem=[],fly=new Map,need=false,claimed=false;
const rid=n=>{const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';let s='';while(s.length<n)for(const x of crypto.getRandomValues(new Uint8Array(n*2)))if(x<248&&s.length<n)s+=a[x%62];return s};
const fb=()=>fbp=fbp||new Promise((ok,no)=>{const s=document.createElement('script');s.src='firebase.js?v=36';s.onload=()=>{try{const x=FB.start(CFG);AU=x.auth;FS=x.fs;FB.emu?.(AU,FS);const u=FB.onAuthStateChanged(AU,()=>{u();ok()})}catch(e){no(e)}};s.onerror=()=>{fbp=null;no({code:'unavailable'})};document.head.append(s)});
const wait=(p,ms=25000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'timeout'}),ms))]);
const at=(...p)=>FB.doc(FS,'homes',...p);
const mine=()=>C&&S.members.find(m=>m.uid===C.uid);
// همه‌ی صف‌ها: تراکنش، یادآور، هدف/بدهی/قلک مشترک و قلک شخصی
const waiting=()=>C?[C.out,C.rl,C.pl,C.ol].reduce((n,q)=>n+Object.keys(q||{}).length,0):0;
const ERR=e=>{const c=String(e?.code||'');console.error(e);
 return/email-already/.test(c)?L('با این ایمیل قبلاً حساب ساخته شده. «ورود» را بزنید.'):/invalid-email|missing-email/.test(c)?L('ایمیل را درست وارد کنید.'):/weak-password|missing-password/.test(c)?L('رمز باید حداقل ۶ حرف باشد.'):/wrong-password|user-not-found|invalid-credential|invalid-login/.test(c)?L('ایمیل یا رمز درست نیست.'):/too-many/.test(c)?L('تلاش زیاد بود؛ چند دقیقه دیگر امتحان کنید.'):/permission-denied/.test(c)?L('اجازه‌ی این کار داده نشد.'):/network|unavailable|timeout/.test(c)?L('به اینترنت وصل نشد. اتصال را بررسی کنید و دوباره بزنید.'):L('انجام نشد. دوباره امتحان کنید.')};

/* وقتی ورود به خطای شبکه می‌خورد، سه نشانی جدا آزمایش می‌شود تا معلوم شود اینترنت قطع است یا فقط سرور گوگل در این شبکه باز نمی‌شود */
const netErr=e=>/network|unavailable|timeout/.test(String(e?.code||''));
const reach=(u,o)=>{const t=Date.now(),a=new AbortController,x=setTimeout(()=>a.abort(),9000);return fetch(u,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:a.signal,...o}).then(()=>Date.now()-t,()=>-1).finally(()=>clearTimeout(x))};
async function netTest(e){const [s,a,f]=await Promise.all([reach(APP_URL+'icon.svg',{method:'HEAD'}),reach('https://identitytoolkit.googleapis.com/',{mode:'no-cors'}),reach('https://firestore.googleapis.com/',{mode:'no-cors'})]),v=x=>x<0?'✗':'✓ '+(x/1000).toFixed(1)+'s';
 return{msg:s<0&&a<0&&f<0?L('این گوشی الان به اینترنت وصل نیست.'):a<0||f<0?L('اینترنت وصل است، ولی سرور گوگل (محل حساب خانه) با این اتصال باز نمی‌شود. اگر فیلترشکن روشن است خاموشش کنید، و بین وای‌فای و اینترنت سیم‌کارت جابه‌جا شوید؛ بعد دوباره بزنید.'):L('اتصال برقرار است ولی پاسخ به‌موقع نرسید. دوباره بزنید.'),info:`${String(e?.code||'').replace(/^auth\//,'')} · site ${v(s)} · login ${v(a)} · data ${v(f)}`}}
// ورود یا ساخت حساب با یک بار تلاش دوباره. اگر بار اول حساب ساخته شده ولی پاسخش نرسیده، با همان رمز وارد می‌شود
async function signGo(n,mail,p){const go=f=>wait(f(AU,mail,p)),two=async f=>{try{return await go(f)}catch(e){if(!netErr(e))throw e;await new Promise(r=>setTimeout(r,1500));return go(f)}};
 if(!n)return{u:(await two(FB.signInWithEmailAndPassword)).user};
 try{return{u:(await two(FB.createUserWithEmailAndPassword)).user}}catch(e){if(!/email-already/.test(e?.code))throw e;try{return{u:(await go(FB.signInWithEmailAndPassword)).user,old:1}}catch(x){throw netErr(x)?x:e}}}

/* ---------- ارسال ---------- */
const body=(t,d)=>{const o={type:t.type,a:t.a,cat:t.cat,date:t.date,desc:t.desc||'',by:String(t.by),at:t.at||0,d:!!d,e:Date.now()};if(t.sms)o.sms=t.sms;return o};
function push(ops){for(const o of ops){
  if(o.k==='tx')C.out[o.id]=body(o.new||o.old,!o.new);
  else if(o.k==='rem'){(C.rl=C.rl||{})[o.id]=o.new||0;remSend(o.id)}
  else if(BOX[o.k]){const q=BOX[o.k].q;(C[q]=C[q]||{})[o.id]=o.new||0;boxSend(o.k,o.id)}
  else if(o.k==='cats'){if(FS)FB.setDoc(at(C.hid,'meta','cats'),{v:JSON.stringify(o.new)}).catch(e=>{if(e.code==='permission-denied'){catsOff=true;S.cats=catsSrv;save();render();if(D.open&&E)catsHelp()}else refused(e)})}
  else if(FS){const p=o.k==='budget'?FB.setDoc(at(C.hid,'meta','budget'),{v:o.new}):o.new?FB.setDoc(at(C.hid,'people',o.id),{name:o.new.name,uid:o.new.uid||''}):FB.deleteDoc(at(C.hid,'people',o.id));p.catch(refused)}}
 save();if(FS&&AU.currentUser)sendAll(ops.filter(o=>o.k==='tx').map(o=>o.id))}
// تعداد زیاد (بازیابی پشتیبان یا برگشتن اینترنت) در بسته‌های 200تایی و پشت سر هم می‌رود؛ تک‌تک بسیار کند است
async function sendAll(ids){if(ids.length<20)return ids.forEach(send);const g=GEN;
 for(let i=0;i<ids.length;i+=200){if(g!==GEN||!C)return;const l=ids.slice(i,i+200).map(id=>[id,C.out[id]]).filter(([id,b])=>b&&fly.get(id)!==b.e);if(!l.length)continue;const w=FB.writeBatch(FS);for(const[id,b]of l){fly.set(id,b.e);w.set(at(C.hid,'tx',id),{...b,u:FB.serverTimestamp()})}
  const done=()=>l.forEach(([id,b])=>{if(fly.get(id)===b.e)fly.delete(id)});
  try{await w.commit();done();if(g!==GEN||!C)return;for(const[id,b]of l)if(C.out[id]?.e===b.e)delete C.out[id];calmSave()}
  catch(e){done();if(g!==GEN||!C)return;if(e.code==='permission-denied'||e.code==='invalid-argument'){for(const[id,b]of l)if(C.out[id]?.e===b.e)delete C.out[id];refused(e)}return}}}
function send(id){const b=C.out[id],g=GEN;if(!b||fly.get(id)===b.e)return;fly.set(id,b.e);
 FB.setDoc(at(C.hid,'tx',id),{...b,u:FB.serverTimestamp()}).then(()=>{if(fly.get(id)===b.e)fly.delete(id);if(g!==GEN||!C)return;if(C.out[id]?.e===b.e)delete C.out[id];calmSave()},
  e=>{if(fly.get(id)===b.e)fly.delete(id);if(g!==GEN||!C)return;if(e.code==='permission-denied'||e.code==='invalid-argument'){if(C.out[id]?.e===b.e)delete C.out[id];refused(e)}})}
function refused(e){if(!C)return;console.error(e);toast(L('یک تغییر ذخیره نشد؛ اطلاعات دوباره از حساب خانه خوانده شد'));C.cur=0;save();listen()}

/* ---------- دریافت ---------- */
const clean=(id,x)=>(x.type==='in'||x.type==='out')&&+x.a>0&&/^\d{4}-\d\d-\d\d$/.test(x.date)?{id,type:x.type,a:+x.a,cat:String(x.cat||'سایر'),date:x.date,desc:String(x.desc||''),by:String(x.by),at:+x.at||0,...(x.sms?{sms:String(x.sms)}:{})}:null;
const soft=()=>{if(!C||need)return;if(document.activeElement?.id==='q')$('#rows').innerHTML=rows();else render()};
// وقتی صدها ثبت با هم می‌رسد، ذخیره و نمایش هر 300 هزارم ثانیه یک بار انجام می‌شود
let calmT=0,calmAt=0;const calmSave=()=>{if(calmT)return;const go=()=>{calmT=0;calmAt=Date.now();if(C){save();soft()}},d=300-(Date.now()-calmAt);d>0?calmT=setTimeout(go,d):go()};
function stop(){GEN++;unsub.forEach(f=>f());unsub=[];setLive(false)}
/* وضعیت واقعی اتصال. گوشی وقتی برنامه مدتی کنار بوده یا شبکه عوض شده، اتصال قبلی را بی‌خبر از دست می‌دهد؛
   kick اتصال را از نو می‌سازد تا هم ثبت‌های بقیه بیاید و هم ثبت‌های مانده برود */
let downAt=Date.now(),pendAt=0,pendN=0,kickAt=0,awayAt=0;
function setLive(v){if(v){live=true;downAt=0;if(C)C.ok=Date.now()}else if(live||!downAt){live=false;downAt=Date.now();setTimeout(soft,10500)}}
const lost=()=>!!C&&!live&&downAt>0&&Date.now()-downAt>10000,stuck=()=>!!C&&waiting()>0&&pendAt>0&&Date.now()-pendAt>15000;
async function kick(){if(!C||need||!FS||!AU.currentUser||Date.now()-kickAt<8000)return;kickAt=Date.now();try{await wait(FB.disableNetwork(FS),4000)}catch(e){}try{await wait(FB.enableNetwork(FS),4000)}catch(e){}if(C&&!need&&!unsub.length&&AU.currentUser?.uid===C.uid)listen()}
function netTick(){if(!C||need||document.hidden)return;const p=waiting();if(!p)pendAt=0;else if(!pendAt||p<pendN)pendAt=Date.now();pendN=p;/* تا وقتی صف دارد کم می‌شود کاری نکن */if(lost()||stuck()){soft();if(navigator.onLine)kick()}}
if(CFG){setInterval(netTick,20000);document.addEventListener('visibilitychange',()=>{if(document.hidden){awayAt=Date.now();return}const t=awayAt;awayAt=0;if(t&&Date.now()-t>10000)kick()});addEventListener('pageshow',e=>{if(e.persisted)kick()})}
function listen(){stop();const g=GEN,h=C.hid,on=(r,f,o={})=>unsub.push(FB.onSnapshot(r,o,s=>{if(g===GEN&&C)f(s)},e=>{if(g!==GEN||!C)return;console.error(e);setLive(false);soft();setTimeout(()=>{if(g===GEN&&C)listen()},e.code==='permission-denied'?15000:4000)}));
 let full=!C.cur;const col=FB.collection(FS,'homes',h,'tx');
 on(at(h,'members',C.uid),s=>{if(!s.exists()&&!s.metadata.fromCache)gone()},{includeMetadataChanges:true});
 on(full?col:FB.query(col,FB.where('u','>',FB.Timestamp.fromMillis(C.cur-600000))),s=>{
  const server=!s.metadata.fromCache;if(full&&server){S.tx=S.tx.filter(t=>C.out[t.id])}
  const map=new Map(S.tx.map(t=>[t.id,t])),src=full&&server?s.docs:s.docChanges({includeMetadataChanges:true}).filter(c=>c.type!=='removed').map(c=>c.doc);
  if(server)full=false;
  for(const d of src){const x=d.data(),o=C.out[d.id];if(o&&!d.metadata.hasPendingWrites){if((x.e||0)>=o.e)delete C.out[d.id];else continue}
   if(o&&d.metadata.hasPendingWrites&&(x.e||0)<o.e)continue;
   const t=x.d?null:clean(d.id,x);t?map.set(d.id,t):map.delete(d.id)}
  S.tx=[...map.values()];
  if(!server)setLive(false);if(server){setLive(true);for(const d of s.docs){const u=d.metadata.hasPendingWrites?0:d.data().u?.toMillis?.()||0;if(u>C.cur)C.cur=u}
   const pend=new Set(s.docs.filter(d=>d.metadata.hasPendingWrites).map(d=>d.id));sendAll(Object.keys(C.out).filter(id=>!pend.has(id)))}
  calmSave()},{includeMetadataChanges:true});
 on(FB.collection(FS,'homes',h,'people'),s=>{if(s.empty&&s.metadata.fromCache)return;S.members=s.docs.map(d=>({id:d.id,name:String(d.data().name),uid:d.data().uid||''}));if(!S.members.length)S.members=[{id:'0',name:L('خانه')}];save();soft();if(!s.metadata.fromCache&&!mine()&&!claimed&&!D.open)claim()},{includeMetadataChanges:true});
 catsOn(h,g);remOn(h,g);boxOn('plan',g);boxOn('own',g);
 on(at(h,'meta','budget'),s=>{if(s.exists()){S.budget=+s.data().v||0;save();soft()}});
 on(FB.collection(FS,'homes',h,'members'),s=>{mem=s.docs.map(d=>d.id)})}
// شنونده‌ی دسته‌ها جداست تا اگر قوانین Firebase هنوز به‌روز نشده، بقیه‌ی برنامه عادی کار کند
let catsSrv=null;
function catsOn(h,g){catsSrv=S.cats||null;return new Promise(ok=>{unsub.push(FB.onSnapshot(at(h,'meta','cats'),s=>{if(g!==GEN||!C)return ok();if(!s.exists()){if(!s.metadata.fromCache){catsOff=false;ok()}return}
  try{const v=goodCats(JSON.parse(s.data().v));if(v){S.cats=v;if(!s.metadata.hasPendingWrites)catsSrv=v;save();soft()}}catch(e){}if(!s.metadata.fromCache){catsOff=false;ok()}},e=>{if(g===GEN)catsOff=e.code==='permission-denied';ok()}))})}
// یادآورها: هر کدام یک سند. C.rl = تغییراتی که سرور هنوز نپذیرفته (مثلاً چون قوانین Firebase قدیمی است)
function remSend(id){const v=C.rl?.[id],me=C;if(v===undefined||!FS||!AU.currentUser)return;const r=at(C.hid,'rem',id);let d=0;if(v){const{id:_,...b}=v;d=b}
 (d?FB.setDoc(r,d):FB.deleteDoc(r)).then(()=>{if(C===me&&C.rl[id]===v){delete C.rl[id];calmSave()}},e=>{if(C!==me)return;if(e.code==='permission-denied')remOff=true;else console.error(e)})}
function remOn(h,g){let first=true;unsub.push(FB.onSnapshot(FB.collection(FS,'homes',h,'rem'),{includeMetadataChanges:true},s=>{if(g!==GEN||!C)return;if(s.empty&&s.metadata.fromCache)return;const m=new Map(goodRem(s.docs.map(d=>({...d.data(),id:d.id}))).map(r=>[r.id,r])),rl=C.rl||{};
  for(const id in rl)rl[id]?m.set(id,rl[id]):m.delete(id);S.rem=[...m.values()];if(!s.metadata.fromCache){remOff=false;if(first){first=false;Object.keys(rl).forEach(remSend)}}save();soft()},e=>{if(g===GEN)remOff=e.code==='permission-denied'}))}
// هدف‌ها، بدهی‌ها و قلک: هر کدام یک سند با یک متن؛ مثل یادآورها تا پذیرفته شدن در صف می‌مانند.
// plan برای همه‌ی اعضا زیر خانه است و own (قلک شخصی) زیر users خود کاربر که هیچ عضو دیگری به آن دسترسی ندارد
const BOX={plan:{q:'pl',path:()=>['homes',C.hid,'plan'],good:goodPlan,off:v=>planOff=v},own:{q:'ol',path:()=>['users',C.uid,'own'],good:goodOwn,off:v=>ownOff=v}};
function boxSend(k,id){const b=BOX[k],v=C[b.q]?.[id],me=C;if(v===undefined||!FS||!AU.currentUser)return;const r=FB.doc(FS,...b.path(),id);let d=null;if(v){const{id:_,o:_o,...x}=v;d={v:JSON.stringify(x)}}
 (d?FB.setDoc(r,d):FB.deleteDoc(r)).then(()=>{if(C===me&&C[b.q][id]===v){delete C[b.q][id];calmSave()}},e=>{if(C!==me)return;if(e.code==='permission-denied')b.off(true);else console.error(e)})}
function boxOn(k,g){const b=BOX[k];let first=true;unsub.push(FB.onSnapshot(FB.collection(FS,...b.path()),{includeMetadataChanges:true},s=>{if(g!==GEN||!C)return;if(s.empty&&s.metadata.fromCache)return;if(k==='plan'){const d=s.docs.find(d=>d.id==='rates');let x=null;try{x=d&&JSON.parse(d.data().v)}catch(e){}if(ratesIn(x)&&first&&!s.metadata.fromCache)ratesSend()}
  const m=new Map(b.good(s.docs.map(d=>{try{return{...JSON.parse(d.data().v),id:d.id}}catch(e){return null}})).map(r=>[r.id,r])),q=C[b.q]||{};
  for(const id in q)q[id]?m.set(id,q[id]):m.delete(id);S[k]=[...m.values()];if(!s.metadata.fromCache){b.off(false);if(first){first=false;Object.keys(q).forEach(id=>boxSend(k,id))}}save();soft()},e=>{if(g===GEN)b.off(e.code==='permission-denied')}))}
// قیمت‌های قلک؛ در همان جای برنامه‌ریزی خانه و با شناسه‌ی rates
window.ratesSend=()=>{if(!C||!FS||!AU.currentUser)return;const r=rates();if(!r.at&&!r.t)return;let v=JSON.stringify(r);if(v.length>5900)v=JSON.stringify({...r,h:{}});FB.setDoc(FB.doc(FS,'homes',C.hid,'plan','rates'),{v}).catch(()=>{})};
const boxT={},boxRetry=k=>{if(FS&&AU.currentUser&&Date.now()-(boxT[k]||0)>5000){boxT[k]=Date.now();boxOn(k,GEN)}};window.planRetry=()=>boxRetry('plan');window.ownRetry=()=>boxRetry('own');
let remT0=0;window.remRetry=()=>{if(FS&&AU.currentUser&&Date.now()-remT0>5000){remT0=Date.now();remOn(C.hid,GEN)}};
function catsHelp(){open(top_(L('دسته‌ها'))+`<div class="sb"><p style="font-weight:600">${L('یک کار یک‌باره مانده است.')}</p><p>${C.owner?L('برای ذخیره‌ی دسته‌ها باید متن تازه‌ی Rules در Firebase گذاشته شود. بعد از آن «دوباره امتحان کن» را بزنید.'):L('برای تغییر دسته‌ها، سازنده‌ی حساب خانه باید تنظیمات Firebase را به‌روز کند.')}</p><p class="out" id="cH" role="alert"></p></div><div class="sf"><button class="btn" data-act="catsTry">${L('دوباره امتحان کن')}</button></div>`)}
A.catsTry=async(d,b)=>{b.disabled=true;await Promise.race([catsOn(C.hid,GEN),new Promise(r=>setTimeout(r,12000))]);if(!C||!D.open)return;if(catsOff){b.disabled=false;$('#cH').textContent=L('هنوز فعال نشده. اگر همین الان Rules را عوض کرده‌اید، یک دقیقه‌ی دیگر امتحان کنید.')}else A.cats({})};
function leave(){catsOff=remOff=planOff=ownOff=false;pigO=0;acc='h';stop();C=null;fly.clear();mem=[];claimed=false;LS.set(CK,null);LS.set(LK,null);lockClear();S=loadLocal();mk=mkey(today());fu='';if(D.open)close()}
function gone(){leave();gate('home',L('دسترسی شما به آن خانه قطع شده است.'))}

/* ---------- ورود، ساختن و پیوستن ---------- */
async function connect(hid,owner,uid){C={hid,uid,owner,cur:0,out:{}};S={tx:[],members:[{id:'0',name:L('خانه')}],budget:0,lastBy:'',rem:[],plan:[],own:[]};need=false;save();tab='home';render();listen()}
async function upload(hid,uid,name){const L=LS.get('hesab-khane-moved')?{tx:[],members:[{id:rid(12),name:'من'}],budget:0}:loadLocal(),one=L.members.length===1,w=[];
 L.members.forEach(m=>w.push([['people',String(m.id)],{name:(m.name==='من'&&name||m.name).slice(0,30),uid:one||m.name==='من'?uid:''}]));
 w.push([['meta','budget'],{v:L.budget||0}]);L.tx.forEach(t=>w.push([['tx',String(t.id)],{...body(t),cat:String(t.cat).slice(0,40),desc:String(t.desc||'').slice(0,200),u:FB.serverTimestamp()}]));
 for(let i=0;i<w.length;i+=200){const b=FB.writeBatch(FS);w.slice(i,i+200).forEach(([p,v])=>b.set(at(hid,...p),v));await wait(b.commit(),40000)}
 LS.set('hesab-khane-moved',1);LS.set('hesab-khane-up',null)}
async function home(){const uid=AU.currentUser.uid,h=(await wait(FB.getDoc(FB.doc(FS,'users',uid)))).data()?.home;
 if(!h||!(await wait(FB.getDoc(at(h,'members',uid)))).exists())return false;
 if(C&&C.uid===uid&&C.hid===h){need=false;render();listen();return true}
 const own=(await wait(FB.getDoc(at(h)))).data()?.owner===uid;if(own&&LS.get('hesab-khane-up')===h)await upload(h,uid,G?.name||'من');
 await connect(h,own,uid);return true}
async function make(name){const u=AU.currentUser,uid=u.uid,hid=rid(20),now=Date.now();
 await wait(FB.setDoc(at(hid),{owner:uid,created:now}));await wait(FB.setDoc(at(hid,'members',uid),{email:u.email||'',created:now}));LS.set('hesab-khane-up',hid);await wait(FB.setDoc(FB.doc(FS,'users',uid),{home:hid}));
 await upload(hid,uid,name);await connect(hid,true,uid);toast(L('حساب خانه ساخته شد'))}
async function join(code){const u=AU.currentUser,uid=u.uid,hid=code.slice(0,20);
 try{await wait(FB.setDoc(at(hid,'members',uid),{email:u.email||'',created:Date.now(),code:code.slice(20)}))}catch(e){throw e.code==='permission-denied'?{msg:L('این کد دعوت درست نیست یا مهلتش تمام شده. از سازنده‌ی حساب خانه کد تازه بگیرید.')}:e}
 await wait(FB.setDoc(FB.doc(FS,'users',uid),{home:hid}));await connect(hid,false,uid);toast(L('به حساب خانه پیوستید'))}

/* ---------- صفحه‌ی شروع: ورود، ساخت حساب خانه، یا پیوستن با کد دعوت؛ هر کدام یک مرحله ---------- */
const fld=(i,id,ph,x='')=>`<label class="fld">${ic(i)}<input id="${id}" placeholder="${ph}" aria-label="${ph}" ${x}></label>`;
let G={scr:'wait',name:'',email:'',code:''};
const gated=()=>CFG&&(!C||need);
function gate(scr,msg=''){G.scr=scr;const j=scr==='join',n=j||scr==='signup',mail=AU?.currentUser?.email||'';$('#nav').hidden=true;H.classList.remove('dk');top0();
 const m=`<p id="gM" class="out" role="alert">${esc(msg)}</p>`,ltr='dir="ltr" class="ltr" autocapitalize="none"';
 $('#view').innerHTML=`<header class="hero gate">${LOGO(76)}<h1>${L('حساب خانه')}</h1><p>${L('درآمد و هزینه‌ی خانه، با هم')}</p></header><div class="wrap">`+
 (scr==='wait'?`<section class="card gf"><p style="text-align:center">${msg?'':L('چند لحظه صبر کنید…')}</p>${msg?m+`<button class="btn" data-act="gRetry">${L('دوباره امتحان کن')}</button>`:''}</section>`
 :scr==='home'?`<form class="card gf" onsubmit="return false"><h2>${L('خانه‌ی شما')}</h2>${m}${fld('users','gN',L('نام شما'),`maxlength="30" autocomplete="name" value="${esc(G.name)}"`)}<button class="btn" data-act="gMake">${L('ساختن حساب خانه')}</button><small>${L('فقط یک نفر از خانه این را بزند و بقیه را دعوت کند.')}</small></form>
  <form class="card gf" onsubmit="return false"><h2>${L('کد دعوت دارم')}</h2><textarea id="gC" style="min-height:84px;background:var(--fill)" aria-label="${L('کد دعوت')}" placeholder="${L('پیام دعوت یا خود کد را این‌جا بچسبانید')}">${esc(G.code)}</textarea><button class="btn soft" data-act="gJoin">${L('پیوستن به خانه')}</button></form>
  <p style="text-align:center"><small><bdi>${esc(mail)}</bdi></small><br><button class="lnk" data-act="logout">${L('خروج از حساب')}</button></p>`
 :`<form class="card gf" onsubmit="return false"><h2>${j?L('پیوستن با کد دعوت'):n?L('ساخت حساب خانه'):L('ورود')}</h2>${need?`<p>${waiting()?L('{0} تغییر روی این گوشی منتظر فرستادن است.',fd(waiting()))+' ':''}${L('با همان حساب قبلی وارد شوید.')}</p>`:''}
  ${j?`<textarea id="gC" style="min-height:84px;background:var(--fill)" aria-label="${L('کد دعوت')}" placeholder="${L('پیام دعوت یا خود کد را این‌جا بچسبانید')}">${esc(G.code)}</textarea>`:''}${n?fld('users','gN',L('نام شما'),`maxlength="30" autocomplete="name" value="${esc(G.name)}"`):''}${fld('sms','gE',L('ایمیل'),`type="email" inputmode="email" ${ltr} autocomplete="username" value="${esc(G.email)}"`)}${fld('key','gP',n?L('رمز (حداقل ۶ حرف)'):L('رمز'),`type="password" ${ltr} autocomplete="${n?'new-password':'current-password'}"`)}${n?fld('key','gR',L('تکرار رمز'),`type="password" ${ltr} autocomplete="new-password"`):''}
  ${m}<button class="btn" data-act="gGo">${j?L('پیوستن به خانه'):n?L('ساخت حساب خانه'):L('ورود')}</button>${n?`<button class="lnk" data-act="gs" data-v="login">${L('حساب دارم؛ ورود')}</button>`:`<button class="lnk" data-act="reset">${L('رمز را فراموش کرده‌ام')}</button>`}${n?`<small>${j?'':L('فقط یک نفر از خانه حساب می‌سازد و بقیه را دعوت می‌کند.')} ${L('ایمیل واقعی بدهید؛ اگر رمز را فراموش کنید، لینک تغییر رمز به همان می‌آید. رمز ایمیل‌تان را این‌جا نزنید.')}</small>`:''}</form>${n||need?'':`<section class="card gf"><p style="font-weight:600">${L('اولین بار است؟')}</p><button class="btn soft" data-act="gs" data-v="signup">${L('ساخت حساب خانه')}</button><button class="btn soft" data-act="gs" data-v="join">${L('کد دعوت دارم')}</button></section>`}`)+`<div class="card">${langSeg()}</div></div>`}
const keep=()=>{for(const[k,i]of[['code','gC'],['name','gN'],['email','gE']])if($('#'+i))G[k]=$('#'+i).value.trim()};
const err=async e=>{const m=$('#gM');m.className='out';m.textContent=e.msg||ERR(e);m.scrollIntoView({block:'nearest'});if(e.msg||!netErr(e))return;
 const r=await netTest(e);if(!m.isConnected)return;m.textContent=r.msg;const i=document.createElement('small');i.dir='ltr';i.style.cssText='display:block;margin-top:6px';i.textContent=r.info;m.append(i);m.scrollIntoView({block:'nearest'})};
const codeOf=()=>{const c=(G.code.match(/[A-Za-z0-9]+/g)||[]).find(x=>x.length===44);if(!c)throw{msg:L('کد دعوت کامل نیست.')};return c};
let busy=false;
async function run(b,f){if(busy)return;busy=true;keep();document.activeElement?.blur();$('#gM').textContent='';const old=b.textContent;b.disabled=true;b.textContent=L('چند لحظه صبر کنید…');try{await f()}catch(e){if(gated()&&$('#gM'))await err(e);else toast(e.msg||ERR(e))}finally{busy=false;b.disabled=false;b.textContent=old}}
async function begin(){gate('wait');try{await wait(fb());if(!AU.currentUser)return gate('login');if(!await home())gate('home')}catch(e){gate('wait',ERR(e))}}
function claim(){claimed=true;const free=S.members.filter(m=>!m.uid&&m.id!=='0'),same=free.find(m=>m.name===G.name);
 if(same)return A.claim({id:same.id});if(!free.length&&G.name)return addMe(G.name);
 open(top_(L('شما کدام عضو هستید؟'))+`<div class="sb"><p>${L('تراکنش‌هایی که ثبت می‌کنید به این نام می‌آید.')}</p>${free.length?`<section class="card">${free.map(m=>`<button class="set" data-act="claim" data-id="${esc(m.id)}"><span class="av">${esc([...m.name][0])}</span><span>${esc(m.name)}</span>${ic('left')}</button>`).join('')}</section><span class="lb" style="margin:0">${L('یا نام تازه')}</span>`:''}${fld('users','cN',L('نام شما'),`maxlength="30" autocomplete="off" value="${esc(G.name||'')}"`)}</div><div class="sf"><button class="btn" data-act="claimN">${L('ثبت نام من')}</button></div>`)}

const addMe=n=>change(L('نام شما ثبت شد'),()=>{S.members=S.members.filter(m=>m.id!=='0');S.members.push({id:rid(12),name:n.slice(0,30),uid:C.uid})},1);
Object.assign(A,{
 share0(){status()},
 gs(d){keep();gate(d.v)},
 async relink(d,b){const m=$('#stM');b.disabled=true;m.className='';m.textContent=L('در حال وصل شدن…');kickAt=0;await kick();for(let i=0;i<20&&C&&!(live&&!waiting());i++)await new Promise(r=>setTimeout(r,500));if(!C||!m.isConnected)return;if(live&&!waiting())return status();const r=await netTest({code:'timeout'});if(m.isConnected){m.className='out';m.textContent=r.msg;b.disabled=false}},
 gRetry(){begin()},
 async reset(d,b){keep();run(b,async()=>{await wait(fb());await wait(FB.sendPasswordResetEmail(AU,G.email));const m=$('#gM');m.className='in';m.textContent=L('اگر با این ایمیل حساب داشته باشید، لینک تغییر رمز فرستاده شد. پوشه‌ی Spam را هم ببینید.')})},
 gGo(d,b){b=b||$('[data-act=gGo]');run(b,async()=>{const j=G.scr==='join',n=j||G.scr==='signup',p=$('#gP').value,code=j&&codeOf();if(n&&!G.name){$('#gN').focus();throw{msg:L('نام خودتان را بنویسید.')}}if(n&&p!==$('#gR').value)throw{msg:L('رمز و تکرار آن یکی نیستند.')};
   await wait(fb());const{u,old}=await signGo(n,G.email,p);
   if(C&&C.uid!==u.uid){if(waiting()){await FB.signOut(AU);throw{msg:L('این گوشی تغییر فرستاده‌نشده از حساب دیگری دارد. اول با همان حساب وارد شوید.')}}leave();need=false}
   if(n){try{if(old&&await home())return;await(j?join(code):make(G.name))}catch(e){gate('home',e.msg||ERR(e))}return}
   try{if(!await home()){if(C){leave();need=false}gate('home')}}catch(e){gate('wait',ERR(e))}})},
 gMake(d,b){run(b,async()=>{if(!G.name){$('#gN').focus();throw{msg:L('نام خودتان را بنویسید.')}}if(!await home())await make(G.name)})},
 gJoin(d,b){run(b,async()=>{if(!G.name){$('#gN').focus();throw{msg:L('اول نام خودتان را بنویسید.')}}const c=codeOf();if(!await home())await join(c)})},
 claim(d){const m=S.members.find(x=>x.id===d.id);if(D.open)close();change(L('نام شما ثبت شد'),()=>{m&&(S.members.find(x=>x.id===d.id).uid=C.uid)},1)},
 claimN(){const n=$('#cN').value.trim();if(!n)return $('#cN').focus();close();addMe(n)},
 async invite(d,b){b.disabled=true;try{await wait(fb());const code=rid(24);await wait(FB.setDoc(at(C.hid,'invites',code),{expires:FB.Timestamp.fromMillis(Date.now()+7*864e5)}));
   open(top_(L('دعوت عضو'),'share0')+`<div class="sb"><p>${L('این پیام را برای عضو خانه بفرستید. کد تا ۷ روز کار می‌کند؛ آن را به غیر از اعضای خانه ندهید.')}</p><textarea id="bk" readonly style="min-height:250px"></textarea></div><div class="sf">${navigator.share?`<button class="btn" data-act="share">${ic('share')}${L('ارسال')}</button>`:''}<button class="btn soft" data-act="copyI">${L('کپی')}</button></div>`);
   $('#bk').value=L('دعوت به «حساب خانه»\n\n۱. این آدرس را در سافاری (آیفون) یا کروم (اندروید) باز کنید و به صفحه‌ی اصلی گوشی اضافه کنید:\n{0}\n\n۲. برنامه را از صفحه‌ی اصلی باز کنید و «کد دعوت دارم» را بزنید.\n\n۳. کل این پیام را بچسبانید، نام و ایمیل و یک رمز تازه بنویسید و «پیوستن به خانه» را بزنید.\n\nکد دعوت:\n{1}',APP_URL,C.hid+code)}
  catch(e){b.disabled=false;toast(ERR(e));$('#stM')&&($('#stM').textContent=ERR(e))}},
 async copyI(){try{await navigator.clipboard.writeText($('#bk').value);close();toast(L('پیام دعوت کپی شد'))}catch(e){$('#bk').select()}},
 async kick(){const id=$('#mn').dataset.id,p=S.members.find(m=>m.id===id);if(!p?.uid)return;if(!A.kick.sure){A.kick.sure=1;$('#kick').textContent=L('مطمئنید؟ دوباره بزنید');setTimeout(()=>A.kick.sure=0,5000);return}A.kick.sure=0;
  try{await wait(fb());const inv=await wait(FB.getDocs(FB.collection(FS,'homes',C.hid,'invites')));await wait(Promise.all(inv.docs.map(x=>FB.deleteDoc(x.ref))));await wait(FB.deleteDoc(at(C.hid,'members',p.uid)));await wait(FB.setDoc(at(C.hid,'people',id),{name:p.name,uid:''}));close();toast(L('دسترسی این عضو قطع شد'))}catch(e){$('#mE').textContent=ERR(e)}},
 outQ(){ask(L('خروج از حساب'),`<p>${L('از حساب خودتان در این گوشی خارج می‌شوید. اطلاعات خانه پاک نمی‌شود و با ایمیل و رمز دوباره می‌توانید وارد شوید.')}</p><p id="stM" class="out" role="alert"></p>`,L('خروج'),'logout')},
 // رمز تازه پس از تأیید رمز فعلی؛ گوشی‌های دیگر همین حساب باید دوباره وارد شوند
 pwF(){open(top_(L('تغییر رمز'))+`<div class="sb">${[['pwO',L('رمز فعلی'),'current-password'],['pwN',L('رمز تازه (حداقل ۶ حرف)'),'new-password'],['pwR',L('تکرار رمز تازه'),'new-password']].map(([i,l,a])=>fld('key',i,l,`type="password" autocomplete="${a}" dir="auto"`)).join('')}<p id="pwM" class="out" role="alert"></p><button class="lnk" data-act="pwMail">${L('رمز فعلی را یادم نیست')}</button></div><div class="sf"><button class="btn" data-act="pwGo">${L('تغییر رمز')}</button></div>`)},
 async pwGo(d,b){b=b||$('[data-act=pwGo]');const m=$('#pwM'),o=$('#pwO').value,n=$('#pwN').value,no=(id,t)=>{m.className='out';m.textContent=t;$(id).focus()};if(b.disabled)return;if(!o)return no('#pwO',L('رمز فعلی را بنویسید.'));if(n.length<6)return no('#pwN',L('رمز باید حداقل ۶ حرف باشد.'));if(n!==$('#pwR').value)return no('#pwR',L('رمز و تکرار آن یکی نیستند.'));if(n===o)return no('#pwN',L('رمز تازه با رمز فعلی یکی است.'));
  m.textContent='';b.disabled=true;b.textContent=L('چند لحظه صبر کنید…');const here=()=>m.isConnected;
  try{await wait(fb());const u=AU.currentUser;if(!u)throw{code:'unavailable'};await wait(FB.reauthenticateWithCredential(u,FB.EmailAuthProvider.credential(u.email,o)));await wait(FB.updatePassword(u,n));if(here())close();toast(L('رمز عوض شد'))}
  catch(e){const t=/wrong-password|invalid-credential|invalid-login/.test(e?.code)?L('رمز فعلی درست نیست.'):ERR(e);if(here()){m.className='out';m.textContent=t}else toast(t)}finally{b.disabled=false;b.textContent=L('تغییر رمز')}},
 async pwMail(d,b){const m=$('#pwM');b.disabled=true;try{await wait(fb());const e=AU.currentUser?.email;if(!e)throw{code:'unavailable'};await wait(FB.sendPasswordResetEmail(AU,e));m.className='in';m.textContent=L('لینک تغییر رمز به ایمیل شما فرستاده شد. پوشه‌ی Spam را هم ببینید.')}catch(e){m.className='out';m.textContent=ERR(e)}b.disabled=false},
 async logout(d,b){if(waiting()&&!b.dataset.sure){b.dataset.sure=1;$('#stM').textContent=L('{0} تغییر هنوز فرستاده نشده و با خروج از بین می‌رود. برای خروج دوباره بزنید.',fd(waiting()));return}
  try{await wait(fb());stop();await FB.signOut(AU)}catch(e){toast(ERR(e));if(C)listen();return}leave();G={scr:'login',name:'',email:'',code:''};gate('login')}});
function status(){const w=waiting();open(top_(L('حساب مشترک خانه'))+`<div class="sb"><p class="${live&&!w?'in':''}" style="font-weight:600">${live&&!w?L('وصل و هماهنگ است.'):w?L('{0} تغییر در انتظار اینترنت است.',fd(w)):L('در حال وصل شدن…')}</p>
 ${C.owner?`<button class="btn" data-act="invite">${ic('user')}${L('دعوت عضو')}</button>`:`<small>${L('برای دعوت عضو تازه، از سازنده‌ی حساب خانه بخواهید.')}</small>`}<p id="stM" class="out" role="alert"></p>${live&&!w?'':`<button class="btn soft" data-act="relink">${ic('restore')}${L('وصل شدن دوباره')}</button>`}<button class="btn soft" data-act="logout">${L('خروج از حساب')}</button></div>`)}

if(CFG){if(C){render();fb().then(()=>{if(!C)return;if(AU.currentUser?.uid===C.uid)return listen();need=true;lockClear();if(D.open)close();gate('login')}).catch(e=>console.error(e))}else begin();
 addEventListener('online',()=>{if(!C&&G.scr==='wait')begin();else if(C&&!need)fb().then(()=>{if(AU.currentUser?.uid!==C?.uid)return;if(unsub.length)kick();else listen()}).catch(()=>{})});addEventListener('offline',soft)}
