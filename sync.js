'use strict';
/* ---------- حساب مشترک خانه (Firebase) ----------
   نسخه‌ای از اطلاعات همیشه روی گوشی است (C). هر تراکنش یک سند جداست تا ثبت همزمان چیزی را پاک نکند.
   C.out = تغییراتی که هنوز سرور تأیید نکرده؛ C.cur = زمان آخرین تغییر دریافتی، تا هر بار فقط تغییرات تازه خوانده شود. */
const CFG=window.FIREBASE_CONFIG,APP_URL=location.origin+location.pathname.replace(/index\.html$/,'');
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let fbp=null,AU=null,FS=null,GEN=0,unsub=[],live=false,mem=[],fly=new Map,need=false,claimed=false;
const rid=n=>{const a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';let s='';while(s.length<n)for(const x of crypto.getRandomValues(new Uint8Array(n*2)))if(x<248&&s.length<n)s+=a[x%62];return s};
const fb=()=>fbp??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='firebase.js?v=7';s.onload=()=>{try{const x=FB.start(CFG);AU=x.auth;FS=x.fs;FB.emu?.(AU,FS);const u=FB.onAuthStateChanged(AU,()=>{u();ok()})}catch(e){no(e)}};s.onerror=()=>{fbp=null;no({code:'unavailable'})};document.head.append(s)});
const wait=(p,ms=25000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'timeout'}),ms))]);
const at=(...p)=>FB.doc(FS,'homes',...p);
const mine=()=>C&&S.members.find(m=>m.uid===C.uid);
const waiting=()=>C?Object.keys(C.out).length:0;
const ERR=e=>{const c=String(e?.code||'');console.error(e);
 return/email-already/.test(c)?'با این ایمیل قبلاً حساب ساخته شده. «ورود» را بزنید.':/invalid-email|missing-email/.test(c)?'ایمیل را درست وارد کنید.':/weak-password|missing-password/.test(c)?'رمز باید حداقل ۶ حرف باشد.':/wrong-password|user-not-found|invalid-credential|invalid-login/.test(c)?'ایمیل یا رمز درست نیست.':/too-many/.test(c)?'تلاش زیاد بود؛ چند دقیقه دیگر امتحان کنید.':/permission-denied/.test(c)?'اجازه‌ی این کار داده نشد.':/network|unavailable|timeout/.test(c)?'به اینترنت وصل نشد. اتصال را بررسی کنید و دوباره بزنید.':'انجام نشد. دوباره امتحان کنید.'};

/* ---------- ارسال ---------- */
const body=(t,d)=>{const o={type:t.type,a:t.a,cat:t.cat,date:t.date,desc:t.desc||'',by:String(t.by),at:t.at||0,d:!!d,e:Date.now()};if(t.sms)o.sms=t.sms;return o};
function push(ops){for(const o of ops){
  if(o.k==='tx')C.out[o.id]=body(o.new||o.old,!o.new);
  else if(FS){const p=o.k==='budget'?FB.setDoc(at(C.hid,'meta','budget'),{v:o.new}):o.new?FB.setDoc(at(C.hid,'people',o.id),{name:o.new.name,uid:o.new.uid||''}):FB.deleteDoc(at(C.hid,'people',o.id));p.catch(refused)}}
 save();if(FS&&AU.currentUser)ops.forEach(o=>o.k==='tx'&&send(o.id))}
function send(id){const b=C.out[id],g=GEN;if(!b||fly.get(id)===b.e)return;fly.set(id,b.e);
 FB.setDoc(at(C.hid,'tx',id),{...b,u:FB.serverTimestamp()}).then(()=>{if(fly.get(id)===b.e)fly.delete(id);if(g!==GEN||!C)return;if(C.out[id]?.e===b.e)delete C.out[id];save();soft()},
  e=>{if(fly.get(id)===b.e)fly.delete(id);if(g!==GEN||!C)return;if(e.code==='permission-denied'||e.code==='invalid-argument'){if(C.out[id]?.e===b.e)delete C.out[id];refused(e)}})}
function refused(e){if(!C)return;console.error(e);toast('یک تغییر ذخیره نشد؛ اطلاعات دوباره از حساب خانه خوانده شد');C.cur=0;save();listen()}

/* ---------- دریافت ---------- */
const clean=(id,x)=>(x.type==='in'||x.type==='out')&&+x.a>0&&/^\d{4}-\d\d-\d\d$/.test(x.date)?{id,type:x.type,a:+x.a,cat:String(x.cat||'سایر'),date:x.date,desc:String(x.desc||''),by:String(x.by),at:+x.at||0,...(x.sms?{sms:String(x.sms)}:{})}:null;
const soft=()=>{if(document.activeElement?.id==='q')$('#rows').innerHTML=rows();else render()};
function stop(){GEN++;unsub.forEach(f=>f());unsub=[];live=false}
function listen(){stop();const g=GEN,h=C.hid,on=(r,f,o={})=>unsub.push(FB.onSnapshot(r,o,s=>{if(g===GEN&&C)f(s)},e=>{if(g!==GEN||!C)return;console.error(e);live=false;soft();setTimeout(()=>{if(g===GEN&&C)listen()},e.code==='permission-denied'?15000:4000)}));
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
  if(server){live=true;for(const d of s.docs){const u=d.metadata.hasPendingWrites?0:d.data().u?.toMillis?.()||0;if(u>C.cur)C.cur=u}
   const pend=new Set(s.docs.filter(d=>d.metadata.hasPendingWrites).map(d=>d.id));Object.keys(C.out).forEach(id=>pend.has(id)||send(id))}
  save();soft()},{includeMetadataChanges:true});
 on(FB.collection(FS,'homes',h,'people'),s=>{if(s.empty&&s.metadata.fromCache)return;S.members=s.docs.map(d=>({id:d.id,name:String(d.data().name),uid:d.data().uid||''}));if(!S.members.length)S.members=[{id:'0',name:'خانه'}];save();soft();if(!s.metadata.fromCache&&!mine()&&!claimed&&!D.open)claim()},{includeMetadataChanges:true});
 on(at(h,'meta','budget'),s=>{if(s.exists()){S.budget=+s.data().v||0;save();soft()}});
 on(FB.collection(FS,'homes',h,'members'),s=>{mem=s.docs.map(d=>d.id)})}
function leave(){stop();C=null;fly.clear();mem=[];claimed=false;LS.set(CK,null);S=loadLocal();mk=mkey(today());fu='';if(D.open)close();render()}
function gone(){leave();LS.set('hesab-khane-out',1);render();toast('دسترسی شما به حساب مشترک قطع شده است')}

/* ---------- ورود، ساختن و پیوستن ---------- */
async function connect(hid,owner,uid){C={hid,uid,owner,cur:0,out:{}};S={tx:[],members:[{id:'0',name:'خانه'}],budget:0,lastBy:''};LS.set('hesab-khane-out',null);need=false;save();tab='home';render();listen()}
async function upload(hid,uid,name){const L=loadLocal(),one=L.members.length===1,w=[];
 L.members.forEach(m=>w.push([['people',String(m.id)],{name:(m.name==='من'&&name||m.name).slice(0,30),uid:one||m.name==='من'?uid:''}]));
 w.push([['meta','budget'],{v:L.budget||0}]);L.tx.forEach(t=>w.push([['tx',String(t.id)],{...body(t),cat:String(t.cat).slice(0,40),desc:String(t.desc||'').slice(0,200),u:FB.serverTimestamp()}]));
 for(let i=0;i<w.length;i+=200){const b=FB.writeBatch(FS);w.slice(i,i+200).forEach(([p,v])=>b.set(at(hid,...p),v));await wait(b.commit(),40000)}
 LS.set('hesab-khane-up',null)}
async function finish(mode,name,code){const u=AU.currentUser,uid=u.uid,ud=FB.doc(FS,'users',uid),h=(await wait(FB.getDoc(ud))).data()?.home;
 if(h&&(await wait(FB.getDoc(at(h,'members',uid)))).exists()){const own=(await wait(FB.getDoc(at(h)))).data()?.owner===uid;
  if(mode==='join'&&code&&code.slice(0,20)!==h)throw{msg:'این حساب از قبل عضو یک خانه‌ی دیگر است.'};
  const up=LS.get('hesab-khane-up');if(own&&up===h)await upload(h,uid,name);close();await connect(h,own,uid);toast('به حساب خانه وصل شدید');return}
 if(mode==='create'){const hid=rid(20),now=Date.now();
  await wait(FB.setDoc(at(hid),{owner:uid,created:now}));await wait(FB.setDoc(at(hid,'members',uid),{email:u.email||'',created:now}));LS.set('hesab-khane-up',hid);await wait(FB.setDoc(ud,{home:hid}));
  await upload(hid,uid,name);close();await connect(hid,true,uid);toast('حساب مشترک خانه ساخته شد');return}
 if(mode==='join'){const hid=code.slice(0,20);
  try{await wait(FB.setDoc(at(hid,'members',uid),{email:u.email||'',created:Date.now(),code:code.slice(20)}))}catch(e){throw e.code==='permission-denied'?{msg:'این کد دعوت درست نیست یا مهلتش تمام شده. از مدیر خانه کد تازه بگیرید.'}:e}
  await wait(FB.setDoc(ud,{home:hid}));close();await connect(hid,false,uid);toast('به حساب خانه پیوستید');return}
 throw{msg:'این حساب هنوز عضو هیچ خانه‌ای نیست. برگردید و حساب مشترک بسازید یا کد دعوت را وارد کنید.'}}
const fld=(i,id,ph,x='')=>`<label class="fld">${ic(i)}<input id="${id}" placeholder="${ph}" ${x}></label>`;
let G=null;
function intro(){open(top_('حساب مشترک خانه')+`<div class="sb"><p>هر عضو خانه روی گوشی خودش درآمد و هزینه ثبت می‌کند و همه همان حساب را می‌بینند. بدون اینترنت هم کار می‌کند و بعداً هماهنگ می‌شود.</p>
 <section class="card"><button class="set" data-act="go" data-v="create">${ic('home')}<span>ساختن حساب مشترک<small>برای یک نفر از خانه؛ اطلاعات این گوشی منتقل می‌شود</small></span>${ic('left')}</button><button class="set" data-act="go" data-v="join">${ic('users')}<span>کد دعوت دارم<small>به حساب خانه‌ای که ساخته شده بپیوندید</small></span>${ic('left')}</button><button class="set" data-act="go" data-v="login">${ic('key')}<span>قبلاً عضو شده‌ام<small>ورود روی گوشی جدید</small></span>${ic('left')}</button></section></div>`)}
function auth(){const s=G.sign,j=G.mode==='join',signed=AU?.currentUser;
 open(top_({create:'ساختن حساب مشترک',join:'پیوستن به خانه',login:'ورود'}[G.mode],'share0')+`<div class="sb">${j?`<label class="lb" for="gC" style="margin:0">کد دعوت</label><textarea id="gC" style="min-height:84px" placeholder="پیام دعوت یا خود کد را این‌جا بچسبانید">${esc(G.code)}</textarea>`:''}
 ${signed?`<p>با <bdi>${esc(signed.email)}</bdi> وارد شده‌اید.</p>`:`${G.mode==='login'?'':`<div class="seg"><button data-act="gs" data-v="1" class="${s?'on':''}">حساب جدید</button><button data-act="gs" data-v="" class="${s?'':'on'}">حساب دارم</button></div>`}
 ${s?fld('users','gN','نام شما',`maxlength="30" autocomplete="name" value="${esc(G.name)}"`):''}${fld('sms','gE','ایمیل',`type="email" dir="ltr" style="text-align:right" autocomplete="username" autocapitalize="none" value="${esc(G.email)}"`)}${fld('key','gP',s?'رمز (حداقل ۶ حرف)':'رمز',`type="password" dir="ltr" style="text-align:right" autocomplete="${s?'new-password':'current-password'}"`)}
 ${s?'':'<button data-act="reset" style="color:var(--act);font-weight:600;min-height:44px;justify-self:start">رمز را فراموش کرده‌ام</button>'}`}<p id="gM" class="out" role="alert"></p></div><div class="sf"><button class="btn" id="gB" data-act="gGo">${{create:'ساختن حساب خانه',join:'پیوستن',login:'ورود'}[G.mode]}</button></div>`,1)}
const keep=()=>{for(const[k,i]of[['code','gC'],['name','gN'],['email','gE']])if($('#'+i))G[k]=$('#'+i).value};
function claim(){claimed=true;const free=S.members.filter(m=>!m.uid&&m.id!=='0');G={...G};
 open(top_('شما کدام عضو هستید؟')+`<div class="sb"><p>تراکنش‌هایی که ثبت می‌کنید به این نام می‌آید.</p>${free.length?`<section class="card">${free.map(m=>`<button class="set" data-act="claim" data-id="${esc(m.id)}"><span class="av">${esc([...m.name][0])}</span><span>${esc(m.name)}</span>${ic('left')}</button>`).join('')}</section><span class="lb" style="margin:0">یا نام تازه</span>`:''}${fld('users','cN','نام شما',`maxlength="30" autocomplete="off" value="${esc(G.name||'')}"`)}</div><div class="sf"><button class="btn" data-act="claimN">ثبت نام من</button></div>`)}

Object.assign(A,{
 share0(){C?status():intro()},
 go(d){G={mode:d.v,sign:d.v!=='login',name:'',email:'',code:''};auth();fb().then(()=>{if(G&&$('#gB')&&AU.currentUser){keep();auth()}}).catch(()=>{})},
 gs(d){keep();G.sign=!!d.v;auth()},
 async reset(){const e=$('#gE').value.trim(),m=$('#gM');try{await fb();await wait(FB.sendPasswordResetEmail(AU,e));m.className='in';m.textContent='ایمیل تغییر رمز فرستاده شد. پوشه‌ی Spam را هم ببینید.'}catch(x){m.className='out';m.textContent=ERR(x)}},
 async gGo(){keep();const b=$('#gB'),m=$('#gM'),pass=$('#gP')?.value,x={...G};m.textContent='';m.className='out';
  if(x.mode==='join'){x.code=(x.code.match(/(?<![A-Za-z0-9])[A-Za-z0-9]{44}(?![A-Za-z0-9])/)||[])[0];if(!x.code){m.textContent='کد دعوت کامل نیست.';return}}
  if($('#gN')&&!x.name.trim()){m.textContent='نام خودتان را بنویسید.';return}
  b.disabled=true;const old=b.textContent;b.textContent='چند لحظه صبر کنید…';
  try{await wait(fb());if(!AU.currentUser)await wait((x.sign?FB.createUserWithEmailAndPassword:FB.signInWithEmailAndPassword)(AU,x.email.trim(),pass));await finish(x.mode,x.name.trim(),x.code)}
  catch(e){const t=e.msg||ERR(e);if($('#gM')){if($('#gP')&&AU?.currentUser)auth();$('#gM').textContent=t;$('#gB').disabled=false;$('#gB').textContent=old}else toast(t)}},
 claim(d){const m=S.members.find(x=>x.id===d.id);close();change('نام شما ثبت شد',()=>{m&&(S.members.find(x=>x.id===d.id).uid=C.uid)},1)},
 claimN(){const n=$('#cN').value.trim();if(!n)return $('#cN').focus();close();change('نام شما ثبت شد',()=>{S.members=S.members.filter(m=>m.id!=='0');S.members.push({id:rid(12),name:n,uid:C.uid})},1)},
 async invite(d,b){b.disabled=true;try{await wait(fb());const code=rid(24);await wait(FB.setDoc(at(C.hid,'invites',code),{expires:FB.Timestamp.fromMillis(Date.now()+7*864e5)}));
   open(top_('دعوت عضو','share0')+`<div class="sb"><p>این پیام را برای عضو خانه بفرستید. کد تا ۷ روز کار می‌کند؛ آن را به غیر از اعضای خانه ندهید.</p><textarea id="bk" readonly style="min-height:250px"></textarea></div><div class="sf">${navigator.share?`<button class="btn" data-act="share">${ic('share')}ارسال</button>`:''}<button class="btn soft" data-act="copyI">کپی</button></div>`);
   $('#bk').value=`دعوت به «حساب خانه»\n\n۱. این آدرس را در سافاری (آیفون) یا کروم (اندروید) باز کنید و به صفحه‌ی اصلی گوشی اضافه کنید:\n${APP_URL}\n\n۲. برنامه را از صفحه‌ی اصلی باز کنید. در تنظیمات، «حساب مشترک خانه» و بعد «کد دعوت دارم» را بزنید و این پیام را بچسبانید.\n\nکد دعوت:\n${C.hid+code}`}
  catch(e){b.disabled=false;toast(ERR(e));$('#stM')&&($('#stM').textContent=ERR(e))}},
 async copyI(){try{await navigator.clipboard.writeText($('#bk').value);close();toast('پیام دعوت کپی شد')}catch(e){$('#bk').select()}},
 async kick(){const id=$('#mn').dataset.id,p=S.members.find(m=>m.id===id);if(!p?.uid)return;if(!A.kick.sure){A.kick.sure=1;$('#kick').textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>A.kick.sure=0,5000);return}A.kick.sure=0;
  try{await wait(fb());const inv=await wait(FB.getDocs(FB.collection(FS,'homes',C.hid,'invites')));await wait(Promise.all(inv.docs.map(x=>FB.deleteDoc(x.ref))));await wait(FB.deleteDoc(at(C.hid,'members',p.uid)));await wait(FB.setDoc(at(C.hid,'people',id),{name:p.name,uid:''}));close();toast('دسترسی این عضو قطع شد')}catch(e){$('#mE').textContent=ERR(e)}},
 async logout(d,b){if(waiting()&&!b.dataset.sure){b.dataset.sure=1;$('#stM').textContent=`${fd(waiting())} تغییر هنوز فرستاده نشده و با خروج از بین می‌رود. برای خروج دوباره بزنید.`;return}
  try{await fb();stop();await FB.signOut(AU)}catch(e){}leave();LS.set('hesab-khane-out',1);render();toast('از حساب مشترک خارج شدید')}});
function status(){const w=waiting();open(top_('حساب مشترک خانه')+`<div class="sb"><p class="${live&&!w?'in':''}" style="font-weight:600">${need?'برای هماهنگ شدن باید دوباره وارد شوید.':live&&!w?'وصل و هماهنگ است.':w?fd(w)+' تغییر در انتظار اینترنت است.':'در حال وصل شدن…'}</p>
 ${need?`<button class="btn" data-act="go" data-v="login">ورود</button>`:C.owner?`<button class="btn" data-act="invite">${ic('user')}دعوت عضو</button>`:'<small>برای دعوت عضو تازه، از سازنده‌ی حساب خانه بخواهید.</small>'}<p id="stM" class="out" role="alert"></p><button class="btn soft" data-act="logout">خروج از حساب مشترک</button></div>`)}

if(CFG&&C)fb().then(async()=>{if(!C)return;if(AU.currentUser?.uid!==C.uid){need=true;render();return}listen()}).catch(e=>console.error(e));
if(CFG){render();addEventListener('online',()=>{if(C&&!fbp)fb().then(()=>AU.currentUser?.uid===C?.uid&&listen()).catch(()=>{});else soft()});addEventListener('offline',soft)}
